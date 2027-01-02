import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { evaluate, dailyDose, findAlternative } from '../src/lib/engine.js';
import { fromOpenPetFoodFacts, sanitizeProduct, normalizeEan, hasSugars, hasEan } from '../src/lib/product.js';
import { checkAllergen, ALLERGY_OPTIONS } from '../src/lib/allergens.js';
import { CATALOG } from '../src/data/catalog.js';

const pet = (o = {}) => ({ name: 'Rex', species: 'dog', ageMonths: 48, weightKg: 20, sterilized: true, bodyCondition: 'ideal', allergies: [], needs: [], ...o });
const FULL = { protein: 28, fat: 15, fiber: 2.5, ash: 7, moisture: 9 };
const food = (o = {}) => sanitizeProduct({ id: 't', name: 'Crocchette', species: 'dog', format: 'dry', lifeStage: 'adult', feedType: 'complete', ingredientsText: 'Agnello 40%, patate, piselli', analytical: FULL, ...o });
const opff = (name, ingredients, o = {}) => fromOpenPetFoodFacts({ code: '4006381333931', product_name: name, ingredients_text: ingredients, ...o });
const status = (ingredientsText, id, name = 'X') => checkAllergen(food({ ingredientsText, name }), id).status;

describe('i casi pericolosi della versione precedente', () => {
  it('un antiparassitario non riceve mai un voto positivo', () => {
    const p = food({ name: 'Spot on', species: 'cat', ingredientsText: 'Permetrina 65%' });
    const r = evaluate(p, pet({ species: 'cat', weightKg: 4 }));
    expect(r.verdict).toBe('avoid'); expect(r.score).toBeNull();
  });
  it('senza ingredienti non dà un voto e segnala le allergie', () => {
    const r = evaluate(opff('Crocchette per cani', ''), pet({ allergies: ['pollo'] }));
    expect(r.verdict).toBe('unknown'); expect(r.score).toBeNull(); expect(r.dose).toBeNull();
    expect(r.alerts.some(a => a.title.includes('Allergie'))).toBe(true);
  });
  it('trova il pollo in cinque lingue', () => {
    for (const t of ['pollo 30%', 'chicken meal', 'poulet déshydraté', 'Hühnerfleisch, Reis', 'Geflügelfett', 'getrocknetes Huhn', 'Huehnerfett', 'Putenfleisch', 'pavo y arroz', 'dinde', 'grasso di pollo'])
      expect(status(t, 'pollo'), t).toBe('present');
  });
  it('patate non è un umido, delicato non è un gatto, melograno non è grano', () => {
    const p = opff('Crocchette cane gusto delicato con patate', 'agnello, patate, melograno');
    expect(p.format).toBe('dry'); expect(p.species).toBe('dog');
    expect(status('agnello, melograno', 'cereali')).toBe('absent');
  });
  it('senza zuccheri aggiunti non è zucchero', () => {
    expect(hasSugars(food({ ingredientsText: 'agnello, piselli, senza zuccheri aggiunti' }))).toBe(false);
    expect(hasSugars(food({ ingredientsText: 'agnello, senza aggiunta di zuccheri' }))).toBe(false);
    expect(hasSugars(food({ ingredientsText: 'agnello, zuccheri' }))).toBe(true);
  });
  it('legge i campi nutrizionali del pet food e non inventa quelli mancanti', () => {
    const p = opff('Dog dry', 'lamb', { nutriments: { 'crude-protein_100g': 38, 'crude-fat_100g': 20, 'crude-ash_100g': 11, 'crude-fibre_100g': 5 } });
    expect(p.analytical).toMatchObject({ protein: 38, fat: 20, ash: 11, fiber: 5, moisture: null });
    expect(opff('Dog', 'lamb').analytical.protein).toBeNull();
  });
  it('un prodotto malformato viene scartato o completato, mai un errore', () => {
    for (const bad of [null, 1, {}, { id: 'x' }, { id: 1, name: 2 }]) expect(sanitizeProduct(bad)).toBeNull();
    expect(() => evaluate(sanitizeProduct({ id: 'x', name: 'y' }), pet())).not.toThrow();
  });
  it('ogni esigenza di salute incide davvero', () => {
    const p = food();
    const base = JSON.stringify(evaluate(p, pet()).alerts);
    for (const need of ['renal', 'urinary', 'digestion', 'joints', 'skin', 'dental'])
      expect(JSON.stringify(evaluate(p, pet({ needs: [need] })).alerts), need).not.toBe(base);
  });
});

describe('allergie', () => {
  it('le negazioni non nascondono un ingrediente vero', () => {
    expect(status('agnello, patate', 'cereali', 'Senza cereali')).toBe('absent');
    expect(status('Senza cereali e pollo 30%, patate', 'pollo')).toBe('present');
    expect(status('Senza cereali con pollo', 'pollo')).toBe('present');
    expect(status('grain free chicken, peas', 'cereali')).toBe('absent');
    expect(status('grain free chicken, peas', 'pollo')).toBe('present');
    expect(status('agnello, no pollo, piselli', 'pollo')).toBe('absent');
  });
  it('voci generiche e lingue sconosciute non sono un via libera', () => {
    expect(status('carni e derivati, piselli', 'pollo')).toBe('maybe');
    expect(status('Kurczak 30%, ryż', 'pollo')).toBe('unreadable');
    expect(evaluate(food({ ingredientsText: 'Agnello 40%, grassi animali' }), pet({ allergies: ['pollo'] })).verdict).toBe('caution');
  });
  it('grano saraceno e Buchweizen non sono cereali con glutine', () => {
    expect(status('agnello, grano saraceno', 'cereali')).toBe('absent');
    expect(status('Lamm, Buchweizen', 'cereali')).toBe('absent');
    expect(status('Lamm, Weizenmehl', 'cereali')).toBe('present');
    expect(status('agnello, riso', 'cereali')).toBe('present');
  });
  it('riconosce le nuove allergie in cinque lingue, senza falsi allarmi', () => {
    const yes = {
      agnello: ['lamb meal', 'agneau 20%', 'Lammfleisch', 'cordero', 'proteine ovine', 'montone'],
      maiale: ['proteine suine', 'pork liver', 'porc', 'Schweinefett', 'cerdo', 'strutto'],
      uova: ['uova intere', 'dried egg', 'oeufs séchés', 'Eier', 'Volleipulver', 'huevo'],
      soia: ['farina di soia', 'soya bean meal', 'soybean oil', 'soja', 'Sojaschrot'],
      legumi: ['piselli', 'chickpeas', 'pois', 'Erbsenstärke', 'Ackerbohnen', 'guisantes', 'farina di soia'],
    };
    for (const [id, list] of Object.entries(yes)) for (const t of list) expect(status(t, id), `${id}: ${t}`).toBe('present');
    expect(status('bovino, patate', 'agnello')).toBe('absent');
    expect(status('boeuf, riz', 'uova')).toBe('absent');
    expect(status('Rindfleisch, Eiweiss', 'uova')).toBe('absent');
    expect(status('poisson, riz', 'legumi')).toBe('absent');
    expect(status('pollo, senza soia', 'soia')).toBe('absent');
    expect(status('pollo, sottoprodotti di origine vegetale', 'soia')).toBe('maybe');
    expect(status('carni e derivati', 'maiale')).toBe('maybe');
  });
  it('un allergene presente porta sempre a sconsigliato, senza dose', () => {
    const samples = { pollo: 'pollo', manzo: 'manzo', pesce: 'salmone', cereali: 'mais', latticini: 'latte', agnello: 'grasso di agnello', maiale: 'prosciutto', uova: 'uova essiccate', soia: 'lecitina di soia', legumi: 'fibra di piselli' };
    for (const { id } of ALLERGY_OPTIONS) {
      const r = evaluate(food({ ingredientsText: `Anatra 40%, ${samples[id]}` }), pet({ allergies: [id] }));
      expect(r.verdict, id).toBe('avoid'); expect(r.dose).toBeNull();
    }
  });
});

describe('voto e dose', () => {
  it('con dati parziali non diventa mai verde', () => {
    const r = evaluate(food({ analytical: {} }), pet());
    expect(r.quality.level).toBe('partial'); expect(r.score).toBeLessThan(75);
  });
  it('un alimento completo e adatto arriva al verde', () => expect(evaluate(food(), pet()).verdict).toBe('good'));
  it('specie sbagliata: sconsigliato', () => expect(evaluate(food(), pet({ species: 'cat', weightKg: 4 })).verdict).toBe('avoid'));
  it('cibo da adulto a un cucciolo: sconsigliato e niente dose', () => {
    const r = evaluate(food(), pet({ ageMonths: 5 }));
    expect(r.verdict).toBe('avoid'); expect(r.dose).toBeNull();
  });
  it('complementare o reni malati: niente dose e niente verde', () => {
    for (const r of [evaluate(food({ feedType: 'complementary' }), pet()), evaluate(food(), pet({ needs: ['renal'] }))]) {
      expect(r.verdict).not.toBe('good'); expect(r.dose).toBeNull();
    }
  });
  it('la dose è in linea con la tabella Monge Mini Adult (5 kg: 95 g)', () => {
    const d = dailyDose(CATALOG.find(p => p.id === 'cat-monge-mini-adult-pollo'), pet({ weightKg: 5 }));
    expect(d.min).toBeLessThanOrEqual(95); expect(d.max).toBeGreaterThanOrEqual(95);
  });
  it('valori impossibili vengono ignorati', () => expect(food({ analytical: { ...FULL, protein: 90 } }).analytical.protein).toBeNull());
  it('l’alternativa è per la stessa specie', () => {
    const cat = pet({ species: 'cat', weightKg: 4 });
    const alt = findAlternative(food(), evaluate(food(), cat), CATALOG, cat);
    expect(alt.product.species).toBe('cat');
  });
});

describe('lettura del nome', () => {
  it('Premium non significa premietto', () => {
    expect(opff('Premium crocchette per cani, alimento completo', 'agnello').feedType).toBe('complete');
    expect(opff('Snack per cani', 'agnello').feedType).toBe('complementary');
  });
});

describe('codici e catalogo', () => {
  it('controlla la cifra finale dell’EAN', () => {
    expect(normalizeEan('4006381333931')).toBe('4006381333931');
    expect(normalizeEan('8010276039912')).toBeNull();
    expect(normalizeEan('036000291452')).toBe('0036000291452');
    expect(normalizeEan('96385074')).toBe('96385074');
  });
  it('ogni prodotto del catalogo ha codici validi, mai ripetuti', () => {
    const raw = readFileSync(new URL('../src/data/catalog.js', import.meta.url), 'utf8').match(/"ean": "\d+"/g).length;
    const codes = CATALOG.flatMap(p => p.barcodes.map(b => b.ean));
    expect(codes.length).toBe(raw); // un codice sbagliato verrebbe scartato
    expect(new Set(codes).size).toBe(codes.length);
    expect(CATALOG.every(p => p.barcodes.length > 0)).toBe(true);
  });
  it('formati diversi portano alla stessa scheda', () => {
    const find = ean => CATALOG.find(p => hasEan(p, ean))?.id;
    expect(find('8009470004114')).toBe('cat-monge-mini-adult-pollo');
    expect(find('8009470004053')).toBe('cat-monge-mini-adult-pollo');
  });
  it('tutte le voci del catalogo sono valutabili, con id unici', () => {
    expect(new Set(CATALOG.map(p => p.id)).size).toBe(CATALOG.length);
    for (const p of CATALOG) {
      const r = evaluate(p, pet({ species: p.species, weightKg: 5 }));
      expect(r.quality.level, p.name).toBe('complete'); expect(r.score).not.toBeNull();
    }
  });
});
