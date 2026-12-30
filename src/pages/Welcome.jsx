import { go } from '../lib/router.js';
import { PetAvatar } from '../components/PetAvatar.jsx';

export default function Welcome() {
  return (
    <div className="card p-6 mt-2">
      <div className="flex justify-center -space-x-3 mb-5" aria-hidden="true">
        <PetAvatar style="retriever" theme="butter" size={84} /><PetAvatar style="cat_tabby" theme="lavender" size={84} />
      </div>
      <h1 className="h1 text-center">Capisci cosa c’è nella ciotola</h1>
      <p className="hint text-base text-center mt-2">Inquadra il codice a barre di un alimento e scopri se va bene per il tuo cane o gatto.</p>
      <ol className="mt-6 space-y-3 text-base text-slate-800">
        {['Crea il profilo del tuo pet, in un minuto', 'Scansiona gli alimenti che hai in casa', 'Leggi il voto e dicci se ti convince'].map((t, i) => (
          <li key={t} className="flex items-center gap-3"><span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-800 font-extrabold text-sm flex items-center justify-center shrink-0">{i + 1}</span>{t}</li>
        ))}
      </ol>
      <button type="button" className="btn-primary w-full mt-7" onClick={() => go('pet/nuovo')}>Crea il profilo del tuo pet</button>
      <p className="text-sm text-slate-600 text-center mt-4 leading-relaxed">È una versione di prova e non sostituisce il veterinario. <button type="button" className="underline font-bold text-slate-800" onClick={() => go('info')}>Come funziona e privacy</button></p>
    </div>
  );
}
