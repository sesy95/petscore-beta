import { useEffect, useMemo } from 'react';
import { useApp } from '../AppContext.jsx';
import { go, back, productPath } from '../lib/router.js';
import { evaluate, findAlternative, VERDICTS } from '../lib/engine.js';
import { storeLinks, affiliateActive } from '../lib/stores.js';
import { track } from '../lib/analytics.js';
import { PageHeader, Packshot, Icon, TONES, ALERT_TONE } from '../components/ui.jsx';
import { ProductRow } from '../components/ProductRow.jsx';
import { QuickFeedback } from '../components/QuickFeedback.jsx';
import { Reviews } from '../components/Reviews.jsx';

const pct = v => (v === null || v === undefined ? 'Non indicato' : `${String(v).replace('.', ',')}%`);
const SOURCES = {
  catalog: 'Dati presi da una scheda online: la ricetta può essere cambiata, confrontali con la confezione.',
  opff: 'Dati di Open Pet Food Facts, inseriti da volontari: confrontali con la confezione.',
  community: 'Dati inseriti da un tester: confrontali con la confezione.',
};
const QUALITY = { complete: 'Dati completi', partial: 'Dati parziali', insufficient: 'Dati insufficienti' };

const Fold = ({ title, children }) => (
  <details className="card group">
    <summary className="p-5 font-bold text-base flex justify-between items-center list-none [&::-webkit-details-marker]:hidden">{title}<Icon name="back" size={18} className="-rotate-90 group-open:rotate-90 transition" /></summary>
    <div className="px-5 pb-5">{children}</div>
  </details>
);

export default function Product({ id, zoom }) {
  const { products, pet, pets, setActiveId, remember } = useApp();
  const product = products.find(p => p.id === id);
  const evaluation = useMemo(() => (product ? evaluate(product, pet) : null), [product, pet]);
  const alternative = useMemo(() => (product ? findAlternative(product, evaluation, products, pet) : null), [product, evaluation, products, pet]);

  useEffect(() => {
    if (!product) return;
    remember(product);
    if (!zoom) track('product_view', { source: product.source, verdict: evaluation.verdict, data: evaluation.quality.level });
  }, [product?.id]);

  if (!product) return <><PageHeader title="Prodotto non trovato" /><p className="hint mb-4">Potrebbe non essere più nell’archivio. Scansionalo di nuovo.</p><button type="button" className="btn-primary w-full" onClick={() => go('scan', { replace: true })}>Scansiona</button></>;

  if (zoom) return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      <button type="button" className="btn-soft m-4 self-end" onClick={() => back(productPath(id))}>Chiudi</button>
      <div className="flex-1 overflow-auto p-4 flex items-center justify-center"><img src={product.imageUrlHD || product.imageUrl} alt={`Confezione di ${product.name}`} className="max-w-full max-h-full object-contain" /></div>
    </div>
  );

  const v = VERDICTS[evaluation.verdict];
  const tone = TONES[v.tone];
  const { score, alerts, quality, dryMatter: dm, dose, base } = evaluation;
  const editable = product.source !== 'catalog' && quality.level !== 'complete';

  return (
    <div className="space-y-4">
      <PageHeader title={product.brand} />
      {pets.length > 1 && <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5" role="radiogroup" aria-label="Valuta per">{pets.map(p => <button key={p.id} type="button" role="radio" aria-checked={p.id === pet.id} onClick={() => setActiveId(p.id)} className={`min-h-11 px-4 rounded-full text-sm font-bold shrink-0 border ${p.id === pet.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}`}>Per {p.name}</button>)}</div>}

      <section className={`rounded-3xl border p-5 ${tone.bg} ${tone.border}`}>
        <div className="flex gap-4 items-start">
          {product.imageUrl ? <button type="button" aria-label="Ingrandisci la foto" onClick={() => go(`${productPath(id)}/foto`)}><Packshot product={product} /></button> : <Packshot product={product} />}
          <div className="min-w-0"><h2 className="text-lg font-bold leading-snug break-words">{product.name}</h2>{product.packSize && <p className="text-sm text-slate-700 mt-1">{product.packSize}</p>}</div>
        </div>
        <div className={`flex items-center gap-4 mt-5 ${tone.text}`}>
          {score === null ? <Icon name={tone.icon} size={52} /> : <span className="text-6xl font-extrabold tracking-tight leading-none">{score}</span>}
          <div><p className="text-xl font-extrabold leading-tight">{v.label}</p><p className="text-sm font-medium">{score === null ? `Nessun voto per ${pet.name}` : `su 100, per ${pet.name}`}</p></div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="h2 mb-3">Perché</h2>
        <ul className="space-y-3.5">
          {alerts.map(a => { const t = TONES[ALERT_TONE[a.type]]; return (
            <li key={a.title} className="flex gap-3"><Icon name={a.type === 'info' ? 'info' : t.icon} className={`mt-0.5 ${t.text}`} /><div className="min-w-0"><p className="font-bold leading-snug">{a.title}</p><p className="text-sm text-slate-700 leading-relaxed mt-0.5">{a.desc}</p></div></li>
          ); })}
        </ul>
        <div className="mt-4 pt-4 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
          <p><strong>{QUALITY[quality.level]}.</strong> {SOURCES[product.source]}{product.sourceUrl && <> <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline font-bold text-slate-900">Vedi la fonte</a></>}</p>
          {editable && <button type="button" className="btn-soft w-full mt-3" onClick={() => go(`nuovo?da=${encodeURIComponent(product.id)}`)}>Completa i dati dalla confezione</button>}
        </div>
      </section>

      <QuickFeedback key={`${product.id}-${pet.id}`} product={product} evaluation={evaluation} />

      {alternative && <section className="space-y-2"><h2 className="h2 px-1">Uno che va meglio per {pet.name}</h2><ProductRow {...alternative} /></section>}

      {dose && <section className="card p-5"><h2 className="h2">Quanto dargliene</h2><p className="text-2xl font-extrabold mt-1">{dose.min}–{dose.max} g al giorno</p><p className="hint mt-1">Stima se mangia solo questo, per circa {dose.kcal} kcal. La tabella sulla confezione ha la precedenza: segui il suo peso nel tempo.</p></section>}

      <Fold title="Ingredienti e valori">
        <h3 className="label">Ingredienti{!product.ingredientsExact && ' (riassunti)'}</h3>
        <p className="text-base text-slate-800 leading-relaxed break-words">{product.ingredientsText || 'Non indicati.'}</p>
        <h3 className="label mt-5">Valori nutrizionali</h3>
        <table className="w-full text-base">
          <thead><tr className="text-sm text-slate-600 text-left"><th className="font-medium py-1"><span className="sr-only">Nutriente</span></th><th className="font-medium text-right">In etichetta</th><th className="font-medium text-right pl-2">Senza acqua</th></tr></thead>
          <tbody>
            {[['Proteine', product.analytical.protein, dm?.protein], ['Grassi', product.analytical.fat, dm?.fat], ['Fibra', product.analytical.fiber, dm?.fiber], ['Ceneri (minerali)', product.analytical.ash, dm?.ash], ['Fosforo', product.analytical.phosphorus, dm?.phosphorus]].map(([l, a, b]) => (
              <tr key={l} className="border-t border-slate-100"><th scope="row" className="font-medium text-left py-2">{l}</th><td className={`text-right ${a === null ? 'text-sm text-slate-600' : ''}`}>{pct(a)}</td><td className="text-right font-bold pl-2">{b == null ? '–' : pct(b)}</td></tr>))}
            <tr className="border-t border-slate-100"><th scope="row" className="font-medium text-left py-2">Carboidrati</th><td className="text-right text-sm text-slate-600">Calcolati</td><td className="text-right font-bold">{dm?.carbs == null ? '–' : pct(dm.carbs)}</td></tr>
          </tbody>
        </table>
        <p className="hint mt-2">“Senza acqua” serve a confrontare secco e umido alla pari.{dm?.moistureEstimated && ' L’umidità non è indicata: per il secco usiamo il 10%.'}</p>
        {base.parts.length > 0 && <><h3 className="label mt-5">Da dove nasce il voto di partenza</h3><ul className="space-y-1">{base.parts.map(p => <li key={p.label} className="flex justify-between"><span>{p.label}</span><span className="font-bold">{p.value} su {p.max}</span></li>)}</ul><p className="hint mt-2">Poi il voto cambia in base al profilo di {pet.name}.</p></>}
        {product.barcodes.length > 0 && <><h3 className="label mt-5">{product.barcodes.length > 1 ? 'Codici a barre riconosciuti' : 'Codice a barre'}</h3><ul className="space-y-1">{product.barcodes.map(b => <li key={b.ean} className="flex justify-between gap-3"><span>{b.ean}</span><span className="text-slate-600">{b.size}</span></li>)}</ul></>}
      </Fold>

      <Fold title="Recensioni dei tester"><Reviews product={product} /></Fold>

      {(evaluation.verdict === 'good' || evaluation.verdict === 'caution') && (
        <section className="card p-5"><h2 className="h2">Cercalo online</h2><p className="hint mb-3">Apre la ricerca del negozio: controlla che sia lo stesso prodotto.</p>
          <div className="grid grid-cols-2 gap-2">{storeLinks(product).map(s => <a key={s.store} href={s.url} target="_blank" rel={affiliateActive ? 'noopener noreferrer sponsored' : 'noopener noreferrer'} className="btn-soft text-sm">{s.store}<Icon name="out" size={16} /></a>)}</div>
          {affiliateActive && <p className="hint mt-3">Alcuni sono link affiliati: se compri, PetScore può ricevere una commissione. Il voto non ne tiene conto.</p>}
        </section>
      )}
      <button type="button" className="w-full min-h-12 font-bold text-slate-800 underline" onClick={() => go(`feedback?tipo=dato&prodotto=${encodeURIComponent(product.id)}`)}>Segnala un dato sbagliato</button>
    </div>
  );
}
