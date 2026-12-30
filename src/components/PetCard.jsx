import { ALLERGY_OPTIONS } from '../lib/allergens.js';
import { NEED_OPTIONS } from '../lib/engine.js';
import { PetAvatar, PASTEL_THEMES } from './PetAvatar.jsx';

export function petSummary(pet) {
  const m = pet.ageMonths;
  const years = Math.floor(m / 12);
  const age = m < 12 ? `${m} ${m === 1 ? 'mese' : 'mesi'}` : `${years} ${years === 1 ? 'anno' : 'anni'}`;
  return [pet.breed || (pet.species === 'dog' ? 'Cane' : 'Gatto'), age, `${String(pet.weightKg).replace('.', ',')} kg`].join(', ');
}

export function PetCard({ pet, active, onClick, action }) {
  const t = PASTEL_THEMES[pet.theme] || PASTEL_THEMES.sage;
  const tags = [
    ...pet.allergies.map(a => `No ${ALLERGY_OPTIONS.find(o => o.id === a)?.short}`),
    ...pet.needs.map(n => NEED_OPTIONS.find(o => o.id === n)?.short),
  ];
  return (
    <button type="button" onClick={onClick} className="w-full text-left rounded-3xl p-4 border flex items-center gap-4" style={{ backgroundColor: t.bg, borderColor: active ? t.text : t.border }}>
      <PetAvatar style={pet.avatarStyle} theme={pet.theme} size={64} />
      <span className="flex-1 min-w-0">
        <span className="block text-xl font-extrabold tracking-tight truncate">{pet.name}</span>
        <span className="block text-sm text-slate-700">{petSummary(pet)}</span>
        {tags.length > 0 && <span className="flex flex-wrap gap-1 mt-2">{tags.map(x => <span key={x} className="bg-white/90 px-2.5 py-0.5 rounded-full text-xs font-bold text-slate-800">{x}</span>)}</span>}
      </span>
      {action && <span className="text-sm font-bold text-slate-800 underline shrink-0">{action}</span>}
    </button>
  );
}
