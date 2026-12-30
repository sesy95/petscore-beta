// Strumenti per leggere il testo delle etichette senza confondere parole simili
// (es. "melograno" non è "grano", "patate" non è "pâté").

export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const NEGATION = "(?:senza|privo di|priva di|without|no|sans|ohne|sin|zero)";
const FILLER = "(?:(?:aggiunta|aggiunte|l'aggiunta|added|ajout|zusatz)(?: (?:di|of|de|von))? |alcun[oa]? )?";
const WORD = "[a-z']+";
const QUALIFIER = "(?: (?:aggiunt[oiea]|added|ajoutes?|artificiali?|artificial))?";
const END = "(?=\\s*(?:[,.;:)\\]]|$))";

const NEGATED = [
  // "senza cereali", "senza zuccheri aggiunti", "senza aggiunta di zuccheri",
  // e "senza glutine e pollo" solo se la frase finisce lì: in "senza cereali
  // e pollo 30%" il pollo è un ingrediente e deve restare.
  new RegExp(`\\b${NEGATION} ${FILLER}${WORD}${QUALIFIER}(?: (?:e|o|ne|and|or|et|ni|und|oder|y) ${WORD}${QUALIFIER}${END})?`, 'g'),
  /\b[a-z]+[- ]free\b/g,
  /\b(?:getreide|zucker|gluten|weizen)frei\w*/g,
];

export function stripNegated(normalized) {
  return NEGATED.reduce((text, re) => text.replace(re, ' '), normalized);
}

export function labelText(value) {
  return stripNegated(normalizeText(value));
}

export function firstMatch(text, patterns) {
  for (const re of patterns) {
    const hit = text.match(re);
    if (hit) return hit[0].trim();
  }
  return null;
}

// Divide gli ingredienti alle virgole, ignorando quelle dentro le parentesi
// e quelle decimali ("0,3%").
export function splitIngredients(value) {
  const out = [];
  let depth = 0;
  let current = '';
  const s = String(value || '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth = Math.max(0, depth - 1);
    const decimal = c === ',' && /\d/.test(s[i - 1] || '') && /\d/.test(s[i + 1] || '');
    if ((c === ',' || c === ';') && depth === 0 && !decimal) {
      if (current.trim()) out.push(current.trim());
      current = '';
    } else current += c;
  }
  if (current.trim()) out.push(current.trim());
  return out;
}
