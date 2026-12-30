import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { sendFeedback, resultMessage } from '../lib/feedback.js';
import { load } from '../lib/storage.js';
import { track } from '../lib/analytics.js';

export function QuickFeedback({ product, evaluation }) {
  const { pet, showToast } = useApp();
  const [answer, setAnswer] = useState(null);
  const [text, setText] = useState('');
  const [state, setState] = useState('open'); // open | busy | done
  const submit = async e => {
    e.preventDefault();
    setState('busy');
    const result = await sendFeedback({ type: answer === 'yes' ? 'Voto convincente' : 'Voto non convincente', message: text, name: load('author', ''), product, pet, evaluation });
    showToast(resultMessage(result));
    if (result !== 'failed') track('verdict_feedback', { answer });
    setState(result === 'failed' ? 'open' : 'done');
  };
  if (state === 'done') return <section className="card p-5 text-center"><p className="font-bold">Grazie, ci aiuti a migliorare i voti.</p></section>;
  return (
    <section className="card p-5">
      <h2 className="h2 mb-3">{evaluation.score === null ? 'Il risultato ti sembra giusto?' : 'Questo voto ti convince?'}</h2>
      <div className="grid grid-cols-2 gap-2">
        {[['yes', 'Sì'], ['no', 'No']].map(([v, l]) => <button key={v} type="button" aria-pressed={answer === v} onClick={() => setAnswer(v)} className={answer === v ? 'btn-dark' : 'btn-soft'}>{l}</button>)}
      </div>
      {answer && <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="label" htmlFor="why">{answer === 'yes' ? 'Vuoi aggiungere qualcosa?' : 'Cosa non ti torna?'} <span className="font-normal text-slate-600">(facoltativo)</span></label>
        <textarea id="why" rows={2} maxLength={2000} className="field" value={text} onChange={e => setText(e.target.value)} />
        <button type="submit" className="btn-primary w-full" disabled={state === 'busy'}>{state === 'busy' ? 'Invio…' : 'Invia'}</button>
      </form>}
    </section>
  );
}
