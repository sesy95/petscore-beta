import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { go, back } from '../lib/router.js';
import { newId } from '../lib/storage.js';
import { parseNumber } from '../lib/product.js';
import { track } from '../lib/analytics.js';
import { ALLERGY_OPTIONS } from '../lib/allergens.js';
import { NEED_OPTIONS } from '../lib/engine.js';
import { PetAvatar, PASTEL_THEMES, AVATAR_STYLES } from '../components/PetAvatar.jsx';
import { PageHeader, Choice, CheckRow } from '../components/ui.jsx';

const TITLES = ['Chi è?', 'Età, peso e forma', 'Allergie e attenzioni'];

export default function PetEditor({ id }) {
  const { pets, savePet, removePet, showToast } = useApp();
  const existing = pets.find(p => p.id === id);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [f, setF] = useState(() => existing
    ? { ...existing, ageUnit: existing.ageMonths < 24 && existing.ageMonths % 12 ? 'months' : 'years',
        age: String(existing.ageMonths < 24 && existing.ageMonths % 12 ? existing.ageMonths : Math.round((existing.ageMonths / 12) * 10) / 10).replace('.', ','),
        weight: String(existing.weightKg).replace('.', ',') }
    : { name: '', species: 'dog', breed: '', avatarStyle: 'retriever', theme: 'sage', age: '', ageUnit: 'years', weight: '', sterilized: null, bodyCondition: 'ideal', allergies: [], needs: [] });
  const set = patch => { setF(prev => ({ ...prev, ...patch })); setError(''); };
  const toggle = (key, value) => set({ [key]: f[key].includes(value) ? f[key].filter(x => x !== value) : [...f[key], value] });

  const validate = () => {
    if (step === 0 && !f.name.trim()) return 'Scrivi il nome del tuo pet.';
    if (step === 1) {
      const age = parseNumber(f.age);
      const months = age * (f.ageUnit === 'years' ? 12 : 1);
      if (!age || months < 1 || months > 360) return 'Controlla l’età: per i cuccioli scegli “mesi”.';
      const kg = parseNumber(f.weight);
      const max = f.species === 'cat' ? 20 : 110;
      if (!kg || kg < 0.2 || kg > max) return `Controlla il peso in chili (massimo ${max}).`;
      if (f.sterilized === null) return 'Indica se è sterilizzato: cambia il suo fabbisogno.';
    }
    return '';
  };
  const next = e => {
    e.preventDefault();
    const problem = validate();
    if (problem) { setError(problem); return; }
    if (step < 2) { setStep(step + 1); track('pet_step_done', { step: step + 1 }); window.scrollTo(0, 0); return; }
    savePet({
      id: existing?.id || newId(), name: f.name.trim(), species: f.species, breed: f.breed.trim(), avatarStyle: f.avatarStyle, theme: f.theme,
      ageMonths: Math.max(1, Math.round(parseNumber(f.age) * (f.ageUnit === 'years' ? 12 : 1))), weightKg: parseNumber(f.weight),
      sterilized: f.sterilized, bodyCondition: f.bodyCondition, allergies: f.allergies, needs: f.needs,
    });
    track(existing ? 'pet_updated' : 'pet_created', { species: f.species });
    showToast(existing ? 'Profilo aggiornato' : `Benvenuto ${f.name.trim()}!`);
    if (existing) back('pet'); else go('', { replace: true });
  };

  if (!existing && id !== 'nuovo') return <><PageHeader title="Profilo non trovato" fallback="pet" /><button type="button" className="btn-dark w-full" onClick={() => go('pet/nuovo', { replace: true })}>Crea un profilo</button></>;

  return (
    <form onSubmit={next} noValidate>
      <PageHeader title={existing ? `Modifica ${existing.name}` : 'Nuovo pet'} fallback="pet" />
      <div className="flex gap-1.5 mb-4" role="progressbar" aria-label="Avanzamento" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
        {TITLES.map((t, i) => <span key={t} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-emerald-700' : 'bg-slate-300'}`} />)}
      </div>
      <div className="card p-5 space-y-5">
        <h2 className="h2">{TITLES[step]}</h2>

        {step === 0 && <>
          <div className="flex items-center gap-4">
            <PetAvatar style={f.avatarStyle} theme={f.theme} size={72} />
            <div className="flex-1"><Choice label="Specie" value={f.species} options={[{ value: 'dog', label: 'Cane' }, { value: 'cat', label: 'Gatto' }]}
              onChange={species => set({ species, avatarStyle: species === 'dog' ? 'retriever' : 'cat_tabby' })} /></div>
          </div>
          <div><label className="label" htmlFor="name">Come si chiama?</label><input id="name" className="field" maxLength={30} autoComplete="off" value={f.name} onChange={e => set({ name: e.target.value })} /></div>
          <div><label className="label" htmlFor="breed">Razza <span className="font-normal text-slate-600">(facoltativa)</span></label><input id="breed" className="field" maxLength={40} autoComplete="off" value={f.breed} onChange={e => set({ breed: e.target.value })} placeholder="Es. meticcio" /></div>
          <div>
            <span className="label">A chi somiglia?</span>
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 py-1">
              {AVATAR_STYLES.filter(a => a.species === f.species).map(a => (
                <button key={a.id} type="button" aria-pressed={f.avatarStyle === a.id} onClick={() => set({ avatarStyle: a.id })}
                  className={`p-2 w-24 rounded-2xl border shrink-0 flex flex-col items-center gap-1 text-xs font-bold text-slate-700 ${f.avatarStyle === a.id ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                  <PetAvatar style={a.id} theme={f.theme} size={48} />{a.label}
                </button>
              ))}
            </div>
            <div className="flex gap-1 mt-3">
              {Object.entries(PASTEL_THEMES).map(([k, t]) => (
                <button key={k} type="button" aria-label={`Colore ${t.name}`} aria-pressed={f.theme === k} onClick={() => set({ theme: k })} className="w-11 h-11 flex items-center justify-center">
                  <span className={`w-8 h-8 rounded-full border-2 ${f.theme === k ? 'border-slate-900' : 'border-slate-300'}`} style={{ backgroundColor: t.border }} />
                </button>
              ))}
            </div>
          </div>
        </>}

        {step === 1 && <>
          <div><label className="label" htmlFor="age">Quanti anni ha?</label>
            <div className="grid grid-cols-[1fr_1.4fr] gap-2">
              <input id="age" className="field" inputMode="decimal" autoComplete="off" value={f.age} onChange={e => set({ age: e.target.value })} />
              <Choice label="Unità di età" value={f.ageUnit} onChange={ageUnit => set({ ageUnit })} options={[{ value: 'months', label: 'mesi' }, { value: 'years', label: 'anni' }]} />
            </div></div>
          <div><label className="label" htmlFor="weight">Quanto pesa, in chili?</label><input id="weight" className="field" inputMode="decimal" autoComplete="off" value={f.weight} onChange={e => set({ weight: e.target.value })} placeholder="Es. 4,2" /></div>
          <div><span className="label">È sterilizzato?</span><Choice label="Sterilizzato" value={f.sterilized} onChange={sterilized => set({ sterilized })} options={[{ value: true, label: 'Sì' }, { value: false, label: 'No' }]} /></div>
          <div><span className="label">Com’è in forma?</span><Choice label="Forma fisica" value={f.bodyCondition} onChange={bodyCondition => set({ bodyCondition })} options={[{ value: 'underweight', label: 'Sottopeso' }, { value: 'ideal', label: 'Giusto' }, { value: 'overweight', label: 'Sovrappeso' }]} />
            <p className="hint mt-2">Se è giusto, senti le costole al tatto ma non le vedi.</p></div>
        </>}

        {step === 2 && <>
          <p className="hint">Se non ne ha, lascia tutto vuoto.</p>
          <div className="space-y-2"><h3 className="label">Allergie o intolleranze</h3>{ALLERGY_OPTIONS.map(o => <CheckRow key={o.id} title={o.label} desc={o.desc} checked={f.allergies.includes(o.id)} onChange={() => toggle('allergies', o.id)} />)}</div>
          <div className="space-y-2"><h3 className="label">Cose a cui stare attenti</h3>{NEED_OPTIONS.map(o => <CheckRow key={o.id} title={o.label} desc={o.desc} checked={f.needs.includes(o.id)} onChange={() => toggle('needs', o.id)} />)}</div>
        </>}

        {error && <p role="alert" className="text-sm font-bold text-rose-800 bg-rose-50 rounded-2xl p-3">{error}</p>}
        <div className="flex gap-2">
          {step > 0 && <button type="button" className="btn-soft" onClick={() => { setError(''); setStep(step - 1); }}>Indietro</button>}
          <button type="submit" className={`${step < 2 ? 'btn-dark' : 'btn-primary'} flex-1`}>{step < 2 ? 'Continua' : 'Salva il profilo'}</button>
        </div>
      </div>
      {existing && (confirm
        ? <div className="card p-5 mt-4"><p className="font-bold">Eliminare il profilo di {existing.name}?</p><p className="hint mb-4">Non si può annullare.</p><div className="flex gap-2"><button type="button" className="btn-soft flex-1" onClick={() => setConfirm(false)}>Annulla</button><button type="button" className="btn bg-rose-700 text-white flex-1" onClick={() => { removePet(existing.id); showToast('Profilo eliminato'); go(pets.length > 1 ? 'pet' : '', { replace: true }); }}>Elimina</button></div></div>
        : <button type="button" className="w-full min-h-12 mt-3 text-base font-bold text-rose-800" onClick={() => setConfirm(true)}>Elimina profilo</button>)}
    </form>
  );
}
