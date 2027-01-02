import { useEffect, useState } from 'react';
import { entranceMotion } from '../lib/petMotion.js';
import { ALLERGY_OPTIONS } from '../lib/allergens.js';
import { NEED_OPTIONS } from '../lib/engine.js';
import { PASTEL_THEMES } from '../data/looks.js';
import { PetAvatar } from './PetAvatar.jsx';

export function petSummary(pet) {
  const m = pet.ageMonths;
  const years = Math.floor(m / 12);
  const age = m < 12 ? `${m} ${m === 1 ? 'mese' : 'mesi'}` : `${years} ${years === 1 ? 'anno' : 'anni'}`;
  return [pet.breed || (pet.species === 'dog' ? 'Cane' : 'Gatto'), age, `${String(pet.weightKg).replace('.', ',')} kg`].join(', ');
}

export function PetCard({ pet, active, onClick, action, greet = false }) {
  const [motion, setMotion] = useState({ name: null, n: 0 });
  const play = name => setMotion(m => ({ name, n: m.n + 1 }));
  useEffect(() => { const name = entranceMotion(pet.id, greet); if (name) play(name); }, [pet.id, greet]);
  const t = PASTEL_THEMES[pet.theme] || PASTEL_THEMES.sage;
  const tags = [
    ...pet.allergies.map(a => `No ${ALLERGY_OPTIONS.find(o => o.id === a)?.short}`),
    ...pet.needs.map(n => NEED_OPTIONS.find(o => o.id === n)?.short),
  ];
  return (
    <div className="w-full rounded-3xl border flex items-stretch" style={{ backgroundColor: t.bg, borderColor: active ? t.text : t.border }}>
      <button type="button" onClick={() => play('cuddle')} aria-label={`Fai una coccola a ${pet.name}`} className="p-4 pr-2 shrink-0 rounded-l-3xl">
        <PetAvatar style={pet.avatarStyle} coat={pet.coat} theme={pet.theme} size={72} motion={motion.name} motionKey={motion.n} />
      </button>
      <button type="button" onClick={onClick} className="flex-1 min-w-0 text-left flex items-center gap-3 p-4 pl-2 rounded-r-3xl">
      <span className="flex-1 min-w-0">
        <span className="block text-xl font-extrabold tracking-tight truncate">{pet.name}</span>
        <span className="block text-sm text-slate-700">{petSummary(pet)}</span>
        {tags.length > 0 && <span className="flex flex-wrap gap-1 mt-2">{tags.map(x => <span key={x} className="bg-white/90 px-2.5 py-0.5 rounded-full text-xs font-bold text-slate-800">{x}</span>)}</span>}
      </span>
      {action && <span className="text-sm font-bold text-slate-800 underline shrink-0">{action}</span>}
      </button>
    </div>
  );
}
