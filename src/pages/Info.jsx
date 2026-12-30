import { useEffect, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { APP_VERSION, CONTACT_EMAIL } from '../config.js';
import { cloudConfigured, flushOutbox, getLastError, pendingCount } from '../lib/cloud.js';
import { statsEnabled, setStatsEnabled } from '../lib/analytics.js';
import { save } from '../lib/storage.js';
import { go } from '../lib/router.js';
import { PageHeader, CheckRow } from '../components/ui.jsx';

export default function Info() {
  const { showToast, wipe } = useApp();
  const [stats, setStats] = useState(statsEnabled);
  const [pending, setPending] = useState(pendingCount);
  const [confirm, setConfirm] = useState(false);
  const retry = async () => { await flushOutbox(); setPending(pendingCount()); };
  useEffect(() => { if (pending) retry(); }, []);

  return (
    <div className="space-y-4">
      <PageHeader title="Come funziona" />
      <section className="card p-5 space-y-3">
        <h2 className="h2">Il voto</h2>
        <p>Partiamo dall’etichetta: ingredienti, valori nutrizionali, zuccheri e additivi. Poi adattiamo il voto a specie, età, peso, allergie e attenzioni del tuo pet.</p>
        <ul className="space-y-2">
          <li><strong className="text-emerald-800">75–100, Adatto.</strong> Nessun problema rilevante.</li>
          <li><strong className="text-amber-900">50–74, Con riserva.</strong> C’è qualcosa da sapere, o manca un dato.</li>
          <li><strong className="text-rose-800">0–49, Sconsigliato.</strong> Contiene un allergene o non è adatto a lui.</li>
          <li><strong>Dati insufficienti.</strong> Senza ingredienti leggibili non diamo un voto.</li>
        </ul>
        <p>I criteri sono nostri e ancora in prova: nessun veterinario li ha ancora approvati.</p>
      </section>
      <section className="rounded-3xl p-5 bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
        <h2 className="h2">Non sostituisce il veterinario</h2>
        <p>Con allergie, malattie o cuccioli decidi sempre insieme a lui. Controlla comunque l’etichetta: le ricette cambiano e i nostri dati possono avere errori.</p>
      </section>
      <section className="card p-5 space-y-3">
        <h2 className="h2">Privacy</h2>
        <p><strong>Sul telefono:</strong> i profili dei pet e i prodotti aperti.</p>
        <p><strong>Inviati a noi solo se premi Invia, Pubblica o Salva:</strong> feedback, recensioni e prodotti aggiunti. Recensioni e prodotti sono visibili a chi usa l’app. Non scrivere dati personali o informazioni su altre persone.</p>
        <p><strong>Statistiche anonime:</strong> schermate usate, voti dati e codici cercati, senza nomi.</p>
        <p><strong>Servizi esterni:</strong> i dati inviati sono conservati su Supabase. Ricerche e codici a barre passano da Open Pet Food Facts, che riceve anche l’indirizzo IP come ogni sito.</p>
        {CONTACT_EMAIL ? <p>Per vedere o cancellare ciò che hai inviato: <a className="underline font-bold" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p> : <p>Per vedere o cancellare ciò che hai inviato, scrivi a chi ti ha mandato il link.</p>}
        <CheckRow checked={stats} onChange={() => { setStatsEnabled(!stats); setStats(!stats); }} title="Invia statistiche anonime" desc="Ci dicono dove l’app si inceppa" />
        {confirm ? <div><p className="font-bold mb-2">Cancellare pet e prodotti da questo telefono?</p><div className="flex gap-2"><button type="button" className="btn-soft flex-1" onClick={() => setConfirm(false)}>Annulla</button><button type="button" className="btn bg-rose-700 text-white flex-1" onClick={() => { wipe(); save('outbox', []); showToast('Dati cancellati'); go('', { replace: true }); }}>Cancella</button></div></div>
          : <button type="button" className="btn-soft w-full" onClick={() => setConfirm(true)}>Cancella i dati dal telefono</button>}
      </section>
      <section className="card p-5 space-y-2 text-sm text-slate-700">
        <p>Versione {APP_VERSION}. Archivio: {!cloudConfigured ? 'non collegato' : getLastError() ? 'collegato, ma l’ultimo invio non è riuscito' : 'collegato'}.</p>
        {pending > 0 && <><p className="font-bold">{pending === 1 ? '1 invio in attesa' : `${pending} invii in attesa`}{getLastError() ? `: ${getLastError()}` : '.'}</p>{cloudConfigured && <button type="button" className="btn-soft w-full" onClick={retry}>Riprova ora</button>}</>}
        <p>Dati degli alimenti: <a className="underline" href="https://world.openpetfoodfacts.org" target="_blank" rel="noopener noreferrer">Open Pet Food Facts</a>, con licenza <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a>. Le foto sono dei suoi contributori, con licenza <a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/deed.it" target="_blank" rel="noopener noreferrer">CC BY-SA</a>.</p>
      </section>
    </div>
  );
}
