import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { back } from '../lib/router.js';
import { evaluate } from '../lib/engine.js';
import { sendFeedback, resultMessage } from '../lib/feedback.js';
import { load, save } from '../lib/storage.js';
import { track } from '../lib/analytics.js';
import { PageHeader, Choice } from '../components/ui.jsx';

export default function Feedback({ productId, kind }) {
  const { products, pet, showToast } = useApp();
  const product = products.find(p => p.id === productId);
  const wrongData = kind === 'dato' && product;
  const [type, setType] = useState(wrongData ? 'Dato sbagliato' : 'Suggerimento');
  const [name, setName] = useState(() => load('author', ''));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (!message.trim()) { setError('Scrivi il messaggio prima di inviarlo.'); return; }
    setBusy(true);
    save('author', name.trim());
    const result = await sendFeedback({ type, message, name, product, pet, evaluation: product && pet ? evaluate(product, pet) : null });
    setBusy(false);
    if (result === 'failed') { setError(resultMessage(result)); return; }
    track('feedback_sent', { type });
    showToast(resultMessage(result));
    back();
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title={wrongData ? 'Segnala un dato sbagliato' : 'Il tuo consiglio'} />
      <div className="card p-5 space-y-5">
        {wrongData ? <p className="p-4 rounded-2xl bg-slate-50"><span className="block text-sm text-slate-600">{product.brand}</span><span className="font-bold">{product.name}</span></p>
          : <div><span className="label">Di cosa si tratta?</span><Choice label="Tipo di messaggio" value={type} onChange={setType} options={[{ value: 'Suggerimento', label: 'Un’idea' }, { value: 'Problema', label: 'Un problema' }]} /></div>}
        <div><label className="label" htmlFor="msg">{wrongData ? 'Cosa c’è scritto sulla confezione?' : 'Raccontaci'}</label><textarea id="msg" rows={5} maxLength={2000} className="field" value={message} onChange={e => { setMessage(e.target.value); setError(''); }} /></div>
        <div><label className="label" htmlFor="fname">Il tuo nome</label><input id="fname" className="field" maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Facoltativo" /></div>
        {product && <p className="hint">Alleghiamo il prodotto, il voto e il profilo del pet, senza il suo nome.</p>}
        {error && <p role="alert" className="text-sm font-bold text-rose-800 bg-rose-50 rounded-2xl p-3">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? 'Invio…' : 'Invia'}</button>
      </div>
    </form>
  );
}
