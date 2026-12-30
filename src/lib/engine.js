import { labelText, normalizeText, splitIngredients, firstMatch } from './text.js';
import { checkAllergen, canReadLabel, countGenericTerms, isGenericAnimal } from './allergens.js';
import {
  hasSugars, hasArtificialAdditives, hasJointSupport, hasOmega3, hasPrebiotics, isAntiparasitic, isPrescription,
} from './product.js';

// =============================================================================
// Tutte le soglie dell'app sono qui. Sono criteri editoriali di PetScore, da far
// rivedere a un veterinario: vedi docs/METODO.md.
// =============================================================================
export const THRESHOLDS = {
  good: 75,
  caution: 50,
  partialCap: 74,      // con dati parziali non si arriva mai al verde
  uncertainAllergyCap: 60,
  medicalCap: 60,
  presentAllergyCap: 10,
  wrongSpeciesCap: 10,
  puppyCap: 45,
  dryMoistureDefault: 10, // sotto il 14% l'umidità può non essere in etichetta
  kibbleMaxMm: 10,
  smallDogKg: 9,
};

export const NEED_OPTIONS = [
  { id: 'renal', label: 'Problemi ai reni', desc: 'Diagnosticati o sospetti: serve il parere del veterinario', short: 'Reni' },
  { id: 'urinary', label: 'Vie urinarie delicate', desc: 'Tiene conto di umido o secco', short: 'Vie urinarie' },
  { id: 'digestion', label: 'Digestione delicata', desc: 'Guarda prebiotici e quantità di grassi', short: 'Digestione' },
  { id: 'joints', label: 'Articolazioni', desc: 'Cerca glucosamina, condroitina e omega-3', short: 'Articolazioni' },
  { id: 'skin', label: 'Cute e pelo delicati', desc: 'Cerca fonti di omega-3', short: 'Cute e pelo' },
  { id: 'dental', label: 'Fatica a masticare', desc: 'Guarda formato e misura della crocchetta', short: 'Masticazione' },
];

const NAMED_ANIMAL = [
  /\b(?:poll|tacchin|anatr|agnell|manz|bovin|vitell|maial|suin|conigli|cerv|cinghial|cavall|quagli|ocha|oca|salmon|tonn|trot|merluzz|aring|pesc|gamber|sardin|acciug|uov|fegat)\w*/,
  /\b(?:chicken|turkey|duck|lamb|beef|pork|rabbit|venison|boar|horse|fish|tuna|trout|cod|herring|egg|liver)\w*/,
  /\b(?:poulet|dinde|canard|agneau|boeuf|porc|lapin|saumon|thon|poisson|truite|oeuf)\w*/,
  /\b(?:huhn|huhner|puten?|enten?|lamm|rind|schwein|\w*lachs|\w*fisch|kaninchen)\w*/,
  /\b(?:pavo|pato|cordero|ternera|cerdo|conejo|atun|pescado)\w*/,
];

const round1 = n => Math.round(n * 10) / 10;
const clamp = n => Math.max(0, Math.min(100, Math.round(n)));

export const ageInYears = pet => pet.ageMonths / 12;
export const isGrowing = pet => pet.ageMonths < (pet.species === 'dog' && pet.weightKg > 25 ? 18 : 12);
export const isSenior = pet => ageInYears(pet) >= (pet.species === 'dog' ? 8 : 11);

// ---------------------------------------------------------- Sostanza secca
export function dryMatter(product) {
  const { protein, fat, fiber, ash, phosphorus } = product.analytical;
  let { moisture } = product.analytical;
  let moistureEstimated = false;
  if (moisture === null && product.format === 'dry') {
    moisture = THRESHOLDS.dryMoistureDefault;
    moistureEstimated = true;
  }
  if (moisture === null || moisture >= 99) return null;
  const dm = 100 - moisture;
  const on = v => (v === null ? null : round1((v / dm) * 100));
  const known = [protein, fat, fiber, ash].every(v => v !== null);
  const nfe = known ? Math.max(0, dm - protein - fat - fiber - ash) : null;
  return {
    protein: on(protein), fat: on(fat), fiber: on(fiber), ash: on(ash), carbs: on(nfe),
    phosphorus: phosphorus === null ? null : Math.round((phosphorus / dm) * 10000) / 100,
    nfeAsFed: nfe, moistureEstimated,
  };
}

// 'complete' | 'partial' | 'insufficient'
export function dataQuality(product) {
  const missing = [];
  const readable = canReadLabel(product.ingredientsText);
  if (!product.ingredientsText) missing.push('ingredienti');
  else if (!readable) missing.push('ingredienti leggibili');
  const dm = dryMatter(product);
  const labels = { protein: 'proteine', fat: 'grassi', fiber: 'fibra', ash: 'ceneri' };
  Object.entries(labels).forEach(([k, l]) => { if (product.analytical[k] === null) missing.push(l); });
  if (!dm) missing.push('umidità');
  if (!product.species) missing.push('specie');
  if (!readable) return { level: 'insufficient', missing };
  return { level: missing.length ? 'partial' : 'complete', missing };
}

// ------------------------------------------------------------ Qualità di base
export function baseQuality(product, quality, species) {
  if (quality.level === 'insufficient') return { score: null, parts: [] };
  const items = splitIngredients(product.ingredientsText);
  const isBroth = s => /\b(?:brodo|acqua|broth|water|bouillon|eau|bruhe)\b/.test(normalizeText(s));
  const main = items.find(i => !isBroth(i)) || '';
  const mainText = labelText(main);
  const generic = isGenericAnimal(main);
  const named = !generic && !!firstMatch(mainText, NAMED_ANIMAL);

  const source = named ? 20 : generic ? 8 : 6;
  const share = [...main.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].reduce((sum, m) => sum + Number(m[1].replace(',', '.')), 0);
  const declared = share >= 30 ? 10 : share >= 15 ? 7 : share > 0 ? 4 : 2;
  const clarity = [15, 8, 3][countGenericTerms(product.ingredientsText)];
  const ingredients = source + declared + clarity;

  let extras = 20;
  if (hasSugars(product)) extras -= 12;
  if (hasArtificialAdditives(product)) extras -= 8;

  const parts = [
    { label: 'Ingredienti', value: ingredients, max: 45 },
    { label: 'Zuccheri e additivi', value: extras, max: 20 },
  ];
  const dm = dryMatter(product);
  if (dm && dm.carbs !== null) {
    const cat = (species || product.species) === 'cat';
    const protein = dm.protein >= (cat ? 35 : 25) ? 15 : dm.protein >= (cat ? 26 : 18) ? 10 : 4;
    const fat = dm.fat >= (cat ? 9 : 5.5) && dm.fat <= 25 ? 8 : 4;
    const carbs = dm.carbs <= (cat ? 25 : 40) ? 7 : dm.carbs <= (cat ? 40 : 55) ? 5 : 2;
    const ash = dm.ash <= 9 ? 5 : dm.ash <= 11 ? 3 : 1;
    parts.splice(1, 0, { label: 'Valori nutrizionali', value: protein + fat + carbs + ash, max: 35 });
  }
  const got = parts.reduce((s, p) => s + p.value, 0);
  const max = parts.reduce((s, p) => s + p.max, 0);
  let score = clamp((got / max) * 100);
  if (quality.level === 'partial') score = Math.min(score, THRESHOLDS.partialCap);
  return { score, parts };
}

// ------------------------------------------------------------------- Dose
// Fabbisogno a riposo moderato secondo le formule FEDIAF per adulti.
export function dailyDose(product, pet) {
  const dm = dryMatter(product);
  if (!dm || dm.nfeAsFed === null || isGrowing(pet)) return null;
  const { protein, fat } = product.analytical;
  const kcal100 = protein * 3.5 + fat * 8.5 + dm.nfeAsFed * 3.5;
  if (kcal100 < 20) return null;
  let need = pet.species === 'dog'
    ? (pet.sterilized || ageInYears(pet) > 7 ? 95 : 110) * pet.weightKg ** 0.75
    : (pet.sterilized ? 75 : 100) * pet.weightKg ** 0.67;
  if (pet.bodyCondition === 'overweight') need *= 0.8;
  if (pet.bodyCondition === 'underweight') need *= 1.15;
  const grams = (need / kcal100) * 100;
  const step = grams < 100 ? 5 : 10;
  const to = f => Math.max(step, Math.round((grams * f) / step) * step);
  return { min: to(0.9), max: to(1.1), kcal: Math.round(need / 10) * 10 };
}

// ------------------------------------------------------------- Valutazione
const LEVEL_ORDER = { danger: 0, warning: 1, info: 2, success: 3 };

export function evaluate(product, pet) {
  const alerts = [];
  const add = (type, title, desc) => alerts.push({ type, title, desc });
  const quality = dataQuality(product);
  const base = baseQuality(product, quality, pet.species);
  const dm = dryMatter(product);
  const needs = pet.needs || [];
  const n = pet.name;
  const finish = (score, forced) => {
    alerts.sort((a, b) => LEVEL_ORDER[a.type] - LEVEL_ORDER[b.type]);
    const verdict = forced || (score === null ? 'unknown' : score >= THRESHOLDS.good ? 'good' : score >= THRESHOLDS.caution ? 'caution' : 'avoid');
    const showDose = (verdict === 'good' || verdict === 'caution') && product.feedType === 'complete'
      && quality.level === 'complete' && !needs.includes('renal') && !isPrescription(product);
    return { score, verdict, alerts, quality, base, dryMatter: dm, dose: showDose ? dailyDose(product, pet) : null };
  };

  // 1. Stop immediati, che valgono anche senza dati completi
  if (isAntiparasitic(product)) {
    add('danger', 'Questo non è un alimento', pet.species === 'cat'
      ? `Sembra un antiparassitario. Alcuni, come quelli con permetrina, possono uccidere un gatto. Non usarlo su ${n} senza il veterinario.`
      : 'Sembra un antiparassitario: PetScore non lo valuta. Chiedi al veterinario, soprattutto se in casa c’è anche un gatto.');
    return finish(null, 'avoid');
  }
  const wrongSpecies = product.species && product.species !== 'both' && product.species !== pet.species;
  if (wrongSpecies) {
    add('danger', product.species === 'cat' ? 'È un alimento per gatti' : 'È un alimento per cani', `Non è formulato per i bisogni di ${n}.`);
  }
  const allergies = (pet.allergies || []).map(id => checkAllergen(product, id));
  const present = allergies.filter(a => a.status === 'present');
  present.forEach(a => add('danger', `Contiene ${a.option.short}`, `In etichetta compare “${a.evidence}”, da evitare per ${n}.`));
  if (wrongSpecies || present.length) {
    const cap = Math.min(wrongSpecies ? THRESHOLDS.wrongSpeciesCap : 100, present.length ? THRESHOLDS.presentAllergyCap : 100);
    return finish(base.score === null ? null : Math.min(base.score, cap), 'avoid');
  }

  // 2. Senza ingredienti leggibili non si dà nessun voto
  if (quality.level === 'insufficient') {
    add('warning', 'Non possiamo dare un voto', product.ingredientsText
      ? 'Non riconosciamo la lingua o il testo degli ingredienti.'
      : 'Mancano gli ingredienti. Se hai la confezione, puoi inserirli tu.');
    if (pet.allergies?.length) add('warning', `Allergie di ${n} non verificabili`, 'Controlla l’etichetta prima di dare questo alimento.');
    return finish(null);
  }

  // 3. Voto e adattamenti al singolo animale
  let score = base.score;
  let cap = 100;
  const limit = value => { cap = Math.min(cap, value); };

  allergies.filter(a => a.status === 'maybe').forEach(a => {
    limit(THRESHOLDS.uncertainAllergyCap);
    add('warning', `Potrebbe contenere ${a.option.short}`, `“${a.evidence}” è una voce generica e non permette di escluderlo.`);
  });
  if (pet.allergies?.length && !product.ingredientsExact) {
    limit(THRESHOLDS.partialCap);
    add('warning', 'Controlla l’etichetta per le allergie', 'Qui abbiamo la composizione riassunta, non il testo completo.');
  }
  if (quality.level === 'partial') add('info', 'Voto su dati parziali', `Mancano: ${quality.missing.join(', ')}.`);
  if (!product.species) {
    limit(THRESHOLDS.partialCap);
    add('warning', 'Specie non indicata', `Verifica sulla confezione che sia per ${pet.species === 'dog' ? 'cani' : 'gatti'}.`);
  }
  if (hasSugars(product)) add('warning', 'Contiene zuccheri aggiunti', 'Non servono alla dieta e pesano su denti e linea.');
  if (hasArtificialAdditives(product)) add('info', 'Coloranti o conservanti artificiali', 'Ammessi, ma il voto premia chi ne fa a meno.');

  if (product.feedType === 'complementary') {
    limit(THRESHOLDS.partialCap);
    add('warning', 'Alimento complementare', 'Da solo non copre tutti i bisogni: va abbinato a un alimento completo.');
  } else if (product.feedType === null) {
    add('info', 'Completo o complementare?', 'Il dato manca: cercalo sulla confezione. Solo un alimento completo può essere l’unico pasto.');
  }
  if (isPrescription(product)) {
    limit(THRESHOLDS.medicalCap);
    add('warning', 'Dieta veterinaria', 'Si usa solo su indicazione del veterinario.');
  }

  if (isGrowing(pet)) {
    if (product.lifeStage === 'adult' || product.lifeStage === 'senior') {
      limit(THRESHOLDS.puppyCap);
      add('danger', 'Non è per la crescita', `È per animali adulti: ${n} ha bisogno di un alimento per ${pet.species === 'dog' ? 'cuccioli' : 'gattini'}.`);
    } else if (product.lifeStage === null) {
      limit(THRESHOLDS.partialCap);
      add('warning', 'Adatto alla crescita?', 'L’età consigliata non è indicata: verificala sulla confezione.');
    } else add('success', 'Adatto alla crescita', 'Per la quantità segui la tabella sulla confezione.');
  } else if (product.lifeStage === 'puppy') {
    score -= 12;
    add('warning', 'Pensato per la crescita', `Più energetico di quanto serve a un adulto come ${n}.`);
  }

  if (needs.includes('renal')) {
    limit(THRESHOLDS.medicalCap);
    add('warning', 'Reni: decide il veterinario', dm?.phosphorus != null
      ? `Il valore da mostrargli è il fosforo: ${String(dm.phosphorus).replace('.', ',')}% sulla sostanza secca.`
      : 'Il fosforo, il dato più utile, non è indicato. Chiedilo al produttore o al veterinario.');
  } else if (isSenior(pet)) {
    add('info', `${n} è senior`, 'Con l’età conviene controllare i reni con regolari visite. Da qui non possiamo valutarli.');
  }

  if (needs.includes('urinary')) {
    if (product.format === 'wet') { score += 4; add('success', 'Umido: aiuta a bere di più', 'Utile per le vie urinarie. Con calcoli già diagnosticati serve una dieta veterinaria.'); }
    else if (product.format === 'dry') { score -= 6; add('info', 'Secco: lascia sempre acqua fresca', 'Con vie urinarie delicate conviene abbinare dell’umido. Con calcoli diagnosticati senti il veterinario.'); }
  }
  if (needs.includes('digestion')) {
    if (dm?.fat != null && dm.fat > 20) { score -= 8; add('warning', 'Piuttosto grasso', `${String(dm.fat).replace('.', ',')}% di grassi sulla sostanza secca: può pesare su una digestione delicata.`); }
    if (hasPrebiotics(product)) { score += 3; add('success', 'Contiene prebiotici', 'Fibre come FOS, MOS o inulina, utili all’intestino.'); }
    else add('info', 'Nessun prebiotico indicato', 'Non è un difetto, ma non è pensato per la digestione delicata.');
  }
  if (needs.includes('joints')) {
    if (hasJointSupport(product)) { score += 4; add('success', 'Contiene glucosamina o condroitina', 'Ingredienti usati a sostegno delle articolazioni.'); }
    else { score -= 4; add('info', 'Niente di specifico per le articolazioni', 'Glucosamina e condroitina non sono in etichetta.'); }
  }
  if (needs.includes('skin')) {
    if (hasOmega3(product)) { score += 4; add('success', 'Contiene fonti di omega-3', 'Utili per cute e pelo.'); }
    else { score -= 4; add('info', 'Nessuna fonte di omega-3 indicata', 'Olio di pesce o semi di lino non sono in etichetta.'); }
  }
  const smallMouth = needs.includes('dental') || (pet.species === 'dog' && pet.weightKg <= THRESHOLDS.smallDogKg);
  if (smallMouth && product.format === 'dry') {
    if (product.kibbleSizeMm > THRESHOLDS.kibbleMaxMm) { score -= 12; add('warning', `Crocchetta grande (${product.kibbleSizeMm} mm)`, `Può essere scomoda per ${n}.`); }
    else if (product.kibbleSizeMm) add('success', `Crocchetta piccola (${product.kibbleSizeMm} mm)`, `Comoda per ${n}.`);
    else if (needs.includes('dental')) add('info', 'Misura della crocchetta non indicata', 'Controllala sulla confezione.');
  } else if (needs.includes('dental') && product.format === 'wet') { score += 4; add('success', 'Morbido da mangiare', `Più facile per ${n}.`); }

  if (pet.bodyCondition === 'overweight' && dm?.fat != null && dm.fat > 18) {
    score -= 6;
    add('warning', 'Ricco di grassi', `${n} è sovrappeso: attenzione alle quantità.`);
  }

  score = clamp(Math.min(score, cap));
  if (!alerts.some(a => a.type === 'danger' || a.type === 'warning')) {
    add('success', `Nessun problema trovato per ${n}`, 'In base ai dati dell’etichetta e al suo profilo.');
  }
  return finish(score);
}

export const VERDICTS = {
  good: { label: 'Adatto', tone: 'good' },
  caution: { label: 'Con riserva', tone: 'caution' },
  avoid: { label: 'Sconsigliato', tone: 'avoid' },
  unknown: { label: 'Dati insufficienti', tone: 'unknown' },
};

export function findAlternative(product, evaluation, products, pet) {
  if (evaluation.verdict !== 'avoid') return null;
  return products
    .filter(p => p.id !== product.id && (p.species === pet.species || p.species === 'both') && (!product.format || p.format === product.format))
    .map(p => ({ product: p, evaluation: evaluate(p, pet) }))
    .filter(x => x.evaluation.verdict === 'good')
    .sort((a, b) => b.evaluation.score - a.evaluation.score)[0] || null;
}
