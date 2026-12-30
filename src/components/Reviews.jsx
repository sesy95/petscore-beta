import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { cloudConfigured, fetchReviews, send } from '../lib/cloud.js';
import { load, save } from '../lib/storage.js';
import { track } from '../lib/analytics.js';
import { petSummary } from './PetCard.jsx';

export function Reviews({ product }) {
  const { pet, showToast } = useApp();
  const [state, setState] = useState({ status: cloudConfigured ? 'loading' : 'off', items: [] });
  const [name, setName] = useState(() => load('author', ''));
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!cloudConfigured) return undefined;
    let live = true;
    fetchReviews(product.id).then(items => live && setState({ status: 'ok', items })).catch(() => live && setState({ status: 'error', items: [] }));
    return () => { live = false; };
  }, [product.id]);

  const submit = async e => {
    e.preventDefault();
    if (!rating || !comment.trim()) { showToast('Scegli le stelle e scrivi due righe'); return; }
    setBusy(true);
    const userName = name.trim() || 'Anonimo';
    save('author', name.trim());
    const petInfo = petSummary(pet);
    const result = await send('reviews', { product_id: product.id, product_name: product.name, user_name: userName, pet_info: petInfo, rating, comment: comment.trim(), verified_scan: false });
    setBusy(false);
    if (result === 'failed') { showToast('Non siamo riusciti a salvarla: riprova'); return; }
    track('review_sent', { rating });
    if (result === 'sent') setState(s => ({ status: 'ok', items: [{ id: `new-${Date.now()}`, userName, petInfo, rating, comment: comment.trim() }, ...s.items] }));
    setRating(0); setComment('');
    showToast(result === 'sent' ? 'Recensione pubblicata' : 'Salvata sul telefono: la pubblicheremo appena possibile');
  };

  return (
    <div className="space-y-3">
      {state.status === 'loading' && <p className="hint">Carico le recensioni…</p>}
      {state.status === 'error' && <p className="hint">Le recensioni non si caricano: riprova più tardi.</p>}
      {(state.status === 'ok' || state.status === 'off') && !state.items.length && <p className="hint">Ancora nessuna. Vuoi essere il primo?</p>}
      {state.items.map(r => (
        <div key={r.id} className="p-4 rounded-2xl bg-slate-50">
          <div className="flex justify-between gap-2"><span className="font-bold break-words min-w-0">{r.userName}</span><span className="text-amber-700 shrink-0" role="img" aria-label={`${r.rating} stelle su 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span></div>
          <p className="text-sm text-slate-600">{r.petInfo}</p><p className="mt-1 break-words">{r.comment}</p>
        </div>
      ))}
      <form onSubmit={submit} className="space-y-3 pt-2 border-t border-slate-100">
        <p className="font-bold">L’hai provato con {pet.name}?</p>
        <div role="radiogroup" aria-label="Voto" className="flex">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} ${n === 1 ? 'stella' : 'stelle'}`} onClick={() => setRating(n)} className={`w-12 h-12 text-3xl leading-none ${n <= rating ? 'text-amber-600' : 'text-slate-400'}`}>{n <= rating ? '★' : '☆'}</button>)}</div>
        <div><label className="label" htmlFor="rname">Il tuo nome</label><input id="rname" className="field" maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Facoltativo" /></div>
        <div><label className="label" htmlFor="rtext">Com’è andata?</label><textarea id="rtext" rows={3} maxLength={1000} className="field" value={comment} onChange={e => setComment(e.target.value)} /></div>
        <p className="text-sm text-slate-600">Gli altri vedranno nome, recensione, razza, età e peso del pet.</p>
        <button type="submit" className="btn-dark w-full" disabled={busy}>{busy ? 'Invio…' : 'Pubblica'}</button>
      </form>
    </div>
  );
}
