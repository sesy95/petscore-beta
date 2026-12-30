import { normalizeText, labelText, firstMatch } from './text.js';

export const SCHEMA_VERSION = 2;

// ---------------------------------------------------------------- Codici EAN
export function normalizeEan(value) {
  let code = String(value || '').replace(/\D/g, '');
  if (code.length === 12) code = `0${code}`; // UPC-A americano
  if (code.length !== 13 && code.length !== 8) return null;
  const digits = [...code].map(Number);
  const check = digits.pop();
  const sum = digits.reverse().reduce((acc, d, i) => acc + d * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check ? code : null;
}

// ------------------------------------------------------- Lettura dell'etichetta
const DOG = [/\bcan[ei]\b/, /\bcagnolin\w*/, /\bdogs?\b/, /\bchiens?\b/, /\bchiots?\b/, /\bhunde?\w*/, /\bperros?\b/, /\bpupp(?:y|ies)\b/, /\bcanine\b/];
const CAT = [/\bgatt[oi]\b/, /\bgattin[oi]\b/, /\bcats?\b/, /\bchats?\b/, /\bchatons?\b/, /\bkatzen?\w*/, /\bgatos?\b/, /\bkittens?\b/, /\bfeline?\b/, /\bfelix\b/, /\bwhiskas\b/, /\bsheba\b/, /\bsterilcat\b/];
const WET = [/\bumid[oi]\b/, /\bmousse\b/, /\bpate\b/, /\bgelatina\b/, /\bjelly\b/, /\bgelee\b/, /\bsalsa\b/, /\bsauce\b/, /\bgravy\b/, /\bbust(?:a|e|ina|ine)\b/, /\bpouch(?:es)?\b/, /\bsachets?\b/, /\blattin\w*/, /\bscatolett\w*/, /\bwet\b/, /\bnassfutter\b/, /\bbocconcini\b/, /\bstraccetti\b/, /\bbrodo\b/, /\bterrines?\b/, /\bhumide\b/];
const DRY = [/\bcrocchett\w*/, /\bcroccantin\w*/, /\bsecc[oh]\w*/, /\bdry\b/, /\bkibbles?\b/, /\bcroquettes?\b/, /\btrockenfutter\b/, /\bpienso\b/];
const PUPPY = [/\bpupp(?:y|ies)\b/, /\bjuniors?\b/, /\bkittens?\b/, /\bcucciol\w*/, /\bgattin[oi]\b/, /\bchiots?\b/, /\bchatons?\b/, /\bwelpen\b/, /\bgrowth\b/, /\bcrescita\b/];
const SENIOR = [/\bseniors?\b/, /\bmature?\b/, /\bageing\b/, /\banzian[io]\b/, /\b(?:7|8|10|11|12) ?\+/];
const ADULT = [/\badult\w*/, /\bsteril\w*/, /\bneutered\b/];
const COMPLEMENTARY = [/\bcomplementa\w*/, /\bcomplementaires?\b/, /\berganzungsfutter\w*/, /\bsnacks?\b/, /\btreats?\b/, /\bpremi(?:no|ni|etti)?\b/];
const COMPLETE = [/\b(?:alimento|mangime|umido|secco) complet[oi]\b/, /\bcomplete (?:pet )?(?:food|feed)\b/, /\baliment complet\b/, /\balleinfutter\w*/, /\bcomplete and balanced\b/];
const PRESCRIPTION = [/\bveterinary diets?\b/, /\bprescription diets?\b/, /\bdiet[ae] veterinari\w*/, /\bdietetic\w*/, /\burinary s\/?o\b/, /\bvet ?life\b/, /\bvetsolution\b/];

const has = (text, list) => !!firstMatch(text, list);

export function detectSpecies(text) {
  const t = normalizeText(text);
  const dog = has(t, DOG);
  const cat = has(t, CAT);
  if (dog && cat) return 'both';
  return dog ? 'dog' : cat ? 'cat' : null;
}

export function detectFormat(text, moisture) {
  if (moisture != null) return moisture > 20 ? 'wet' : 'dry';
  const t = normalizeText(text);
  const wet = has(t, WET);
  const dry = has(t, DRY);
  if (wet === dry) return null;
  return wet ? 'wet' : 'dry';
}

export function detectLifeStage(text) {
  const t = normalizeText(text);
  if (has(t, PUPPY)) return 'puppy';
  if (has(t, SENIOR)) return 'senior';
  return has(t, ADULT) ? 'adult' : null;
}

export function detectFeedType(text) {
  const t = normalizeText(text);
  if (has(t, COMPLEMENTARY)) return 'complementary';
  return has(t, COMPLETE) ? 'complete' : null;
}

export const isPrescription = product => has(normalizeText(`${product.name} ${product.brand}`), PRESCRIPTION);

const SUGARS = [/\bzuccher\w*/, /\bsaccarosio\b/, /\bcaramell\w*/, /\bmelassa\b/, /\bsciropp\w*/, /\bsugars?\b/, /\bsucrose\b/, /\bcaramel\b/, /\bmolasses\b/, /\bsyrup\b/, /\bsucres?\b/, /zucker/, /\bazucar\w*/, /\bmelasse\b/];
const ARTIFICIAL = [/\bbha\b/, /\bbht\b/, /\betossichina\b/, /\bethoxyquin\w*/, /\bpropyl gallate\b/, /\bgallato di propile\b/, /\bcolorant[ei]\w*/, /\bcolou?rants?\b/, /\bfarbstoff\w*/, /\bcolorantes\b/];
export const hasSugars = p => has(labelText(p.ingredientsText), SUGARS);
export const hasArtificialAdditives = p => has(labelText(p.ingredientsText), ARTIFICIAL);
export const hasJointSupport = p => has(labelText(p.ingredientsText), [/\bglu[ck]osamin\w*/, /\bcondroitin\w*/, /\bchondroitin\w*/]);
export const hasOmega3 = p => has(labelText(p.ingredientsText), [/omega[- ]?3/, /\bolio di (?:pesce|salmone|krill)\b/, /\b(?:fish|salmon|krill) oil\b/, /\bhuile de (?:poisson|saumon)\b/, /\b(?:fisch|lachs)ol\b/, /\baceite de (?:pescado|salmon)\b/, /\b(?:semi di )?lino\b/]);
export const hasPrebiotics = p => has(labelText(p.ingredientsText), [/\binulin\w*/, /\bf\.?o\.?s\b/, /\bm\.?o\.?s\b/, /\bx\.?o\.?s\b/, /oligosac/, /\bcicoria\b/, /\bchicory\b/, /\bpsilli\w*/, /\bpsyllium\b/]);

// Piretroidi tossici per i gatti: l'app valuta solo alimenti, ma se qualcuno
// prova a inserire un antiparassitario deve ricevere un avviso, non un voto.
const ANTIPARASITIC = [/\bpermetrin\w*/, /\bpermethrin\w*/, /\bdeltametrin\w*/, /\bdeltamethrin\w*/, /\bflumetrin\w*/, /\bflumethrin\w*/, /\bfipronil\w*/, /\bimidacloprid\w*/, /\bantiparassitar\w*/, /\bpiretr\w*/];
export const isAntiparasitic = p => has(normalizeText(`${p.name} ${p.ingredientsText}`), ANTIPARASITIC);

// ------------------------------------------------------------ Dati controllati
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const oneOf = (v, list) => (list.includes(v) ? v : null);

export function parseNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(String(value).replace(',', '.').replace('%', '').trim());
  return Number.isFinite(n) ? n : null;
}
function percent(value) {
  const n = parseNumber(value);
  return n !== null && n >= 0 && n <= 100 ? n : null;
}

export function cleanAnalytical(raw) {
  const a = {
    protein: percent(raw?.protein) || null, // 0% di proteine o grassi = campo non compilato
    fat: percent(raw?.fat) || null,
    fiber: percent(raw?.fiber),
    ash: percent(raw?.ash) || null,
    moisture: percent(raw?.moisture) || null,
    phosphorus: percent(raw?.phosphorus) || null,
  };
  const total = ['protein', 'fat', 'fiber', 'ash', 'moisture'].reduce((s, k) => s + (a[k] || 0), 0);
  // Se la somma supera il 100% almeno un valore è sbagliato: meglio nessun dato.
  if (total > 101) return { protein: null, fat: null, fiber: null, ash: null, moisture: null, phosphorus: null };
  return a;
}

const safeImage = url => (/^https:\/\/images\.open(?:petfood|food)facts\.org\//.test(url || '') ? url : null);

function cleanBarcodes(raw) {
  const list = [{ ean: raw.ean }, ...(Array.isArray(raw.barcodes) ? raw.barcodes : [])];
  const out = new Map();
  for (const item of list.slice(0, 30)) {
    const ean = normalizeEan(item?.ean);
    if (ean && !out.get(ean)?.size) out.set(ean, { ean, size: str(item.size, 30) });
  }
  return [...out.values()];
}
export const hasEan = (product, ean) => product.barcodes.some(b => b.ean === ean);

// Ogni prodotto, da qualunque fonte, passa da qui: un dato malformato viene
// scartato invece di bloccare la pagina.
export function sanitizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = str(raw.name, 200);
  const id = str(raw.id, 80);
  if (!name || !id) return null;
  const barcodes = cleanBarcodes(raw);
  return {
    schemaVersion: SCHEMA_VERSION,
    id,
    ean: barcodes[0]?.ean || null, // codice principale
    barcodes, // tutti i formati della stessa ricetta
    source: oneOf(raw.source, ['catalog', 'opff', 'community']) || 'community',
    sourceUrl: /^https:\/\//.test(raw.sourceUrl || '') ? raw.sourceUrl : null,
    name,
    brand: str(raw.brand, 80) || 'Marca non indicata',
    packSize: str(raw.packSize, 60),
    species: oneOf(raw.species, ['dog', 'cat', 'both']),
    format: oneOf(raw.format, ['dry', 'wet']),
    lifeStage: oneOf(raw.lifeStage, ['puppy', 'adult', 'senior', 'all']),
    feedType: oneOf(raw.feedType, ['complete', 'complementary']),
    kibbleSizeMm: parseNumber(raw.kibbleSizeMm),
    ingredientsText: str(raw.ingredientsText, 4000),
    ingredientsExact: raw.ingredientsExact !== false,
    analytical: cleanAnalytical(raw.analytical),
    imageUrl: safeImage(raw.imageUrl),
    imageUrlHD: safeImage(raw.imageUrlHD),
  };
}

// ------------------------------------------------------ Open Pet Food Facts
export function fromOpenPetFoodFacts(p) {
  if (!p) return null;
  const n = p.nutriments || {};
  const pick = (...keys) => keys.map(k => parseNumber(n[k])).find(v => v !== null) ?? null;
  const analytical = {
    protein: pick('crude-protein_100g', 'proteins_100g'),
    fat: pick('crude-fat_100g', 'fat_100g'),
    fiber: pick('crude-fibre_100g', 'fiber_100g'),
    ash: pick('crude-ash_100g', 'ash_100g'),
    moisture: pick('moisture_100g'),
    phosphorus: pick('phosphorus_100g'),
  };
  const name = p.product_name_it || p.product_name || p.product_name_en || p.product_name_fr || '';
  const categories = Array.isArray(p.categories_tags) ? p.categories_tags.join(' ').replace(/[:-]/g, ' ') : p.categories || '';
  const context = `${name} ${p.generic_name || ''} ${categories}`;
  const brand = String(p.brands || '').split(',')[0].trim();
  const code = String(p.code || '');
  return sanitizeProduct({
    id: `opff-${code}`,
    ean: code,
    source: 'opff',
    sourceUrl: `https://world.openpetfoodfacts.org/product/${encodeURIComponent(code)}`,
    name: name || `Prodotto ${code}`,
    brand,
    packSize: p.quantity || '',
    species: detectSpecies(`${context} ${brand}`),
    format: detectFormat(context, analytical.moisture),
    lifeStage: detectLifeStage(context),
    feedType: detectFeedType(context),
    ingredientsText: p.ingredients_text_it || p.ingredients_text || '',
    analytical,
    imageUrl: p.image_front_small_url || p.image_front_url,
    imageUrlHD: p.image_front_url || p.image_front_small_url,
  });
}
