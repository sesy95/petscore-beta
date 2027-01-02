import { useMemo, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { go } from '../lib/router.js';
import { evaluate } from '../lib/engine.js';
import { normalizeText } from '../lib/text.js';
import { normalizeEan } from '../lib/product.js';
import { searchOnline } from '../lib/opff.js';
import { track } from '../lib/analytics.js';
import { PetCard } from '../components/PetCard.jsx';
import { ProductRow } from '../components/ProductRow.jsx';
import { Icon, Choice } from '../components/ui.jsx';

export default function Home() {
  const { pets, pet, setActiveId, products, results, setResults, search, setSearch } = useApp();
  const [format, setFormat] = useState('all');
  const query = search.submitted;

  const submit = async e => {
    e.preventDefault();
    const text = search.text.trim();
    if (!text) { setSearch({ text: '', submitted: '', status: 'idle' }); setResults([]); return; }
    if (normalizeEan(text)) { go(`scan?ean=${normalizeEan(text)}`); return; }
    if (text.length < 3) { setSearch(s => ({ ...s, status: 'short' })); return; }
    document.activeElement?.blur();
    setSearch({ text, submitted: text, status: 'loading' });
    try {
      const found = await searchOnline(text);
      setResults(found);
      setSearch(s => (s.submitted === text ? { ...s, status: 'done' } : s));
      track('search', { results: found.length });
    } catch (err) {
      setSearch(s => (s.submitted === text ? { ...s, status: err.message === 'limit' ? 'limit' : 'error' } : s));
    }
  };
  const clear = () => { setSearch({ text: '', submitted: '', status: 'idle' }); setResults([]); };

  const list = useMemo(() => {
    const onlineIds = new Set(results.map(p => p.id));
    const words = normalizeText(query).split(' ').filter(Boolean);
    return products
      .filter(p => {
        if (format !== 'all' && p.format !== format) return false;
        if (!words.length) return !p.species || p.species === 'both' || p.species === pet.species;
        const text = normalizeText(`${p.brand} ${p.name} ${p.ingredientsText}`);
        return onlineIds.has(p.id) || words.every(w => text.includes(w));
      })
      .map(product => ({ product, evaluation: evaluate(product, pet) }))
      .sort((a, b) => (b.evaluation.score ?? -1) - (a.evaluation.score ?? -1));
  }, [products, results, query, format, pet]);

  const messages = {
    short: 'Scrivi almeno 3 lettere.',
    limit: 'Hai fatto molte ricerche di fila: aspetta un minuto e riprova.',
    error: 'La ricerca online non risponde. Qui sotto vedi solo i prodotti già nell’app.',
  };

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        {pets.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5" role="radiogroup" aria-label="Pet attivo">
            {pets.map(p => <button key={p.id} type="button" role="radio" aria-checked={p.id === pet.id} onClick={() => setActiveId(p.id)} className={`min-h-11 px-4 rounded-full text-sm font-bold shrink-0 border ${p.id === pet.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}`}>{p.name}</button>)}
          </div>
        )}
        <PetCard key={pet.id} greet pet={pet} action="Modifica" onClick={() => go(`pet/${pet.id}`)} />
      </section>

      <button type="button" onClick={() => go('scan')} className="w-full rounded-3xl bg-emerald-700 text-white p-5 flex items-center gap-4 text-left hover:bg-emerald-800">
        <Icon name="scan" size={36} /><span><span className="block text-lg font-extrabold">Scansiona un alimento</span><span className="block text-sm text-emerald-50">Prova con quello che hai in casa</span></span>
      </button>

      <section className="space-y-3">
        <h2 className="h2">Oppure cerca</h2>
        <form onSubmit={submit} role="search" className="flex gap-2">
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">Marca, nome o codice a barre</label>
            <input id="q" type="text" enterKeyHint="search" autoComplete="off" value={search.text} onChange={e => setSearch(s => ({ ...s, text: e.target.value, status: s.status === 'loading' ? s.status : 'idle' }))} placeholder="Marca, nome o codice" className="field bg-white border-slate-200 pr-11" />
            {(search.text || query) && <button type="button" onClick={clear} aria-label="Cancella la ricerca" className="absolute right-0 top-0 w-11 h-12 text-slate-600 text-lg">✕</button>}
          </div>
          <button type="submit" className="btn-dark" disabled={search.status === 'loading'}>{search.status === 'loading' ? 'Cerco…' : 'Cerca'}</button>
        </form>
        {messages[search.status] && <p role="alert" className="text-sm font-bold text-amber-900 bg-amber-50 rounded-2xl p-3">{messages[search.status]}</p>}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="h2">{query ? `Risultati per “${query}”` : `Alimenti per ${pet.species === 'dog' ? 'cani' : 'gatti'}`}</h2>
          <p className="hint">Il voto, da 0 a 100, è calcolato per {pet.name}.</p>
        </div>
        <Choice label="Tipo di alimento" value={format} onChange={setFormat} options={[{ value: 'all', label: 'Tutti' }, { value: 'dry', label: 'Secco' }, { value: 'wet', label: 'Umido' }]} />
        {list.length ? <div className="space-y-2.5">{list.map(x => <ProductRow key={x.product.id} {...x} />)}</div>
          : search.status !== 'loading' && (
            <div className="card p-5 text-center"><p className="font-bold">Nessun prodotto trovato</p><p className="hint mt-1 mb-4">Se hai la confezione, puoi aggiungerlo tu copiando l’etichetta.</p><button type="button" className="btn-dark w-full" onClick={() => go('nuovo')}>Aggiungi un prodotto</button></div>
          )}
      </section>

      <button type="button" onClick={() => go('feedback')} className="btn-soft bg-white border border-slate-200 w-full"><Icon name="chat" />Lascia un consiglio su PetScore</button>
    </div>
  );
}
