import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { go, productPath } from '../lib/router.js';
import { normalizeEan, parseNumber, sanitizeProduct, isAntiparasitic } from '../lib/product.js';
import { cloudConfigured, send } from '../lib/cloud.js';
import { newId } from '../lib/storage.js';
import { track } from '../lib/analytics.js';
import { PageHeader, Choice } from '../components/ui.jsx';

const NUTRIENTS = [['protein', 'Proteina grezza'], ['fat', 'Grassi grezzi'], ['fiber', 'Fibra grezza'], ['ash', 'Ceneri grezze'], ['moisture', 'Umidità'], ['phosphorus', 'Fosforo']];
const comma = v => (v === null || v === undefined ? '' : String(v).replace('.', ','));

export default function NewProduct({ ean, from }) {
  const { products, pet, remember, showToast } = useApp();
  const base = products.find(p => p.id === from);
  const [f, setF] = useState(() => ({
    ean: ean || base?.ean || '', brand: base && base.brand !== 'Marca non indicata' ? base.brand : '', name: base?.name || '',
    species: base?.species || pet.species, format: base?.format || null, lifeStage: base?.lifeStage || null, feedType: base?.feedType || null,
    ingredientsText: base?.ingredientsText || '', ...Object.fromEntries(NUTRIENTS.map(([k]) => [k, comma(base?.analytical[k])])),
  }));
  const [error, setError] = useState('');
  const set = patch => { setF(prev => ({ ...prev, ...patch })); setError(''); };

  const submit = async e => {
    e.preventDefault();
    const code = f.ean.trim() ? normalizeEan(f.ean) : null;
    if (f.ean.trim() && !code) return setError('Il codice a barre non torna: controlla le cifre o lascialo vuoto.');
    if (f.name.trim().length < 2 || !f.brand.trim()) return setError('Scrivi marca e nome del prodotto.');
    if (!f.format || !f.lifeStage || !f.feedType) return setError('Scegli secco o umido, l’età e se è completo.');
    if (f.ingredientsText.trim().length < 5) return setError('Copia gli ingredienti: senza, non possiamo dare un voto.');
    const analytical = {};
    for (const [key, label] of NUTRIENTS) {
      const v = f[key].trim();
      const num = parseNumber(v);
      if (v && (num === null || num < 0 || num > 100)) return setError(`Controlla “${label}”: serve un numero tra 0 e 100.`);
      analytical[key] = num;
    }
    if (['protein', 'fat', 'fiber', 'ash', 'moisture'].reduce((s, k) => s + (analytical[k] || 0), 0) > 101) return setError('I valori sommati superano il 100%: ricontrollali.');
    const product = sanitizeProduct({ ...f, id: code ? `comm-${code}` : `local-${newId()}`, ean: code, source: 'community', packSize: base?.packSize, analytical });
    if (isAntiparasitic(product)) return setError('Sembra un antiparassitario. PetScore valuta solo alimenti: per questi prodotti chiedi al veterinario, soprattutto con un gatto in casa.');
    remember(product);
    track('product_added', { shared: !!code });
    go(productPath(product.id), { replace: true });
    // Senza EAN resta sul telefono: gli altri non potrebbero ritrovarlo.
    if (code) {
      const result = await send('products', { id: product.id, ean: code, product_data: product });
      showToast(result === 'sent' ? 'Prodotto salvato e condiviso con gli altri tester' : cloudConfigured ? 'Salvato sul telefono, lo condivideremo appena possibile' : 'Salvato sul telefono');
    } else showToast('Salvato sul telefono');
    return undefined;
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title={base ? 'Completa i dati' : 'Aggiungi un alimento'} />
      <div className="card p-5 space-y-5">
        <p className="hint">Copia quello che leggi sulla confezione. Se un valore non c’è, lascialo vuoto.</p>
        <div><label className="label" htmlFor="ean">Codice a barre</label><input id="ean" className="field" inputMode="numeric" value={f.ean} onChange={e => set({ ean: e.target.value })} placeholder="Serve per condividerlo con gli altri" /></div>
        <div><label className="label" htmlFor="brand">Marca</label><input id="brand" className="field" maxLength={80} value={f.brand} onChange={e => set({ brand: e.target.value })} /></div>
        <div><label className="label" htmlFor="pname">Nome del prodotto</label><input id="pname" className="field" maxLength={200} value={f.name} onChange={e => set({ name: e.target.value })} /></div>
        <div><span className="label">Per chi è?</span><Choice label="Specie" value={f.species} onChange={species => set({ species })} options={[{ value: 'dog', label: 'Cani' }, { value: 'cat', label: 'Gatti' }, { value: 'both', label: 'Entrambi' }]} /></div>
        <div><span className="label">Che tipo è?</span><Choice label="Tipo" value={f.format} onChange={format => set({ format })} options={[{ value: 'dry', label: 'Secco' }, { value: 'wet', label: 'Umido' }]} /></div>
        <div><span className="label">Per che età?</span><Choice columns={2} label="Età" value={f.lifeStage} onChange={lifeStage => set({ lifeStage })} options={[{ value: 'puppy', label: 'Cuccioli' }, { value: 'adult', label: 'Adulti' }, { value: 'senior', label: 'Anziani' }, { value: 'all', label: 'Tutte le età' }]} /></div>
        <div><span className="label">In etichetta c’è scritto…</span><Choice label="Completo o complementare" value={f.feedType} onChange={feedType => set({ feedType })} options={[{ value: 'complete', label: 'Alimento completo' }, { value: 'complementary', label: 'Complementare' }]} /></div>
        <div><label className="label" htmlFor="ing">Ingredienti (o “Composizione”)</label><textarea id="ing" rows={5} maxLength={4000} className="field" value={f.ingredientsText} onChange={e => set({ ingredientsText: e.target.value })} placeholder="Copiali nello stesso ordine, con le percentuali" /></div>
        <fieldset>
          <legend className="label">Componenti analitici, in %</legend>
          <div className="grid grid-cols-2 gap-3">{NUTRIENTS.map(([k, label]) => <div key={k}><label className="block text-sm text-slate-700 mb-1" htmlFor={k}>{label}</label><input id={k} className="field" inputMode="decimal" autoComplete="off" value={f[k]} onChange={e => set({ [k]: e.target.value })} /></div>)}</div>
        </fieldset>
        {error && <p role="alert" className="text-sm font-bold text-rose-800 bg-rose-50 rounded-2xl p-3">{error}</p>}
        <button type="submit" className="btn-primary w-full">Salva e calcola il voto</button>
      </div>
    </form>
  );
}
