// localStorage può mancare, essere pieno o contenere dati rovinati:
// in nessun caso l'app deve bloccarsi.
const PREFIX = 'ps3_';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const NEED_IDS = ['renal', 'urinary', 'digestion', 'joints', 'skin', 'dental'];
const ALLERGY_IDS = ['pollo', 'manzo', 'pesce', 'cereali', 'latticini'];
const arr = (v, allowed) => (Array.isArray(v) ? v.filter(x => allowed.includes(x)) : []);

export function sanitizePet(p) {
  if (!p || typeof p !== 'object' || !p.id || typeof p.name !== 'string' || !p.name.trim()) return null;
  const ageMonths = Number(p.ageMonths ?? p.ageYears * 12);
  const weightKg = Number(p.weightKg);
  if (!(ageMonths > 0) || !(weightKg > 0)) return null;
  return {
    id: String(p.id), name: p.name.trim().slice(0, 30), species: p.species === 'cat' ? 'cat' : 'dog',
    breed: typeof p.breed === 'string' ? p.breed.slice(0, 40) : '', ageMonths, weightKg,
    avatarStyle: p.avatarStyle || (p.species === 'cat' ? 'cat_tabby' : 'retriever'), theme: p.theme || 'sage',
    sterilized: p.sterilized !== false,
    bodyCondition: ['underweight', 'ideal', 'overweight'].includes(p.bodyCondition) ? p.bodyCondition : 'ideal',
    allergies: arr(p.allergies, ALLERGY_IDS), needs: arr(p.needs || p.sensitivities, NEED_IDS),
  };
}

export function loadPets() {
  const current = load('pets', null);
  if (Array.isArray(current)) return current.map(sanitizePet).filter(Boolean);
  // Prima apertura: recupera i profili della vecchia versione, esclusi i due demo.
  try {
    const old = JSON.parse(localStorage.getItem('ps_pets_v4') || '[]');
    return old.filter(p => p && !['pet-ercole', 'pet-mia'].includes(p.id)).map(sanitizePet).filter(Boolean);
  } catch {
    return [];
  }
}
