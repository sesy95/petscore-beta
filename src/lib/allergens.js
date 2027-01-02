import { labelText, firstMatch } from './text.js';

// Termini in italiano, inglese, francese, tedesco e spagnolo, già senza accenti.
// `sure`: l'ingrediente c'è. `maybe`: l'etichetta è generica e non lo esclude.

const GENERIC_ANIMAL = [
  /\bcarn[ei] e (?:sotto)?(?:derivati|prodotti)\b/, /\bcarni\b/, /\bsottoprodotti (?:di origine )?animal\w*/,
  /\bproteine? animal[ei]\b/, /\bgrass[oi] animal[ei]\b/, /\boli e grassi\b/,
  /\bmeat (?:and|&) (?:animal|bone|meat)\b/, /\banimal (?:derivatives|fats?|proteins?|by-?products?)\b/, /\bdehydrated meat\b/, /\boils and fats\b/,
  /\bviandes? et (?:sous|derives)\b/, /\bsous-produits animaux\b/, /\b(?:graisses?|proteines?) animales?\b/, /\bhuiles et graisses\b/,
  /\bfleisch und tierisch\w*/, /\btierische\w* (?:nebenerzeugnisse|fett\w*|protein\w*|eiweiss\w*)/, /\bole und fette\b/,
  /\bcarnes? y (?:sub|deriv)\w*/, /\bsubproductos (?:de origen )?animal\w*/, /\bgrasas? animal(?:es)?\b/, /\bproteinas? animal(?:es)?\b/, /\baceites y grasas\b/,
  /\bproteine animali idrolizzate\b/,
];
const GENERIC_PLANT = [
  /\bsottoprodotti (?:di origine )?vegetal\w*/, /\b(?:estratti di )?proteine vegetali\b/, /\bderivatives of vegetable origin\b/, /\bvegetable protein\w*/,
  /\bsous-produits d'origine vegetale\b/, /\bextraits de proteines vegetales\b/, /\bpflanzliche\w* (?:nebenerzeugnisse|eiweiss\w*)/, /\bsubproductos de origen vegetal\b/,
];

const SOY = [/\bsoia\b/, /\bsoya\w*/, /\bsoy(?:bean\w*)?\b/, /\bsoja\w*/];

export const ALLERGY_OPTIONS = [
  {
    id: 'pollo', label: 'Pollo e pollame', short: 'pollo',
    desc: 'Pollo, tacchino e pollame generico, anche come grasso o proteine idrolizzate',
    sure: [
      /\bpoll[oi]\b/, /\bpollame\b/, /\bgallin\w*/, /\bgalletto\b/, /\btacchin\w*/, /\bavicol\w*/,
      /\bchickens?\b/, /\bpoultry\b/, /\bturkey\b/, /\bhens?\b/,
      /\bpoulets?\b/, /\bvolailles?\b/, /\bdindes?\b/, /\bpoules?\b/,
      /huhn/, /huhner/, /huehner/, /hahnchen/, /haehnchen/, /geflugel/, /gefluegel/, /\bputen?\w*/, /truthahn/,
      /\bpavo\b/, /\baves?\b/, /\bgallus\b/,
    ],
    maybe: GENERIC_ANIMAL,
  },
  {
    id: 'manzo', label: 'Manzo e bovino', short: 'manzo',
    desc: 'Manzo, vitello e derivati bovini',
    sure: [
      /\bmanz[oi]\b/, /\bbovin\w*/, /\bvitell\w*/, /\bbue\b/, /\bbeef\b/, /\bveal\b/, /\bcattle\b/, /\bboeufs?\b/, /\bveau\b/,
      /\brind(?:er\w*|fleisch\w*|s\w*)?\b/, /\bkalb\w*/, /\bvacuno\b/, /\bterner[ao]\b/, /\bbuey\b/, /\bres\b/,
    ],
    maybe: GENERIC_ANIMAL,
  },
  {
    id: 'pesce', label: 'Pesce e crostacei', short: 'pesce',
    desc: 'Pesce, olio di pesce, salmone, tonno, gamberetti e krill',
    sure: [
      /\bpesc[ei]\b/, /\bittic[oi]\b/, /\bsalmon\w*/, /\btrot[ae]\b/, /\btonn(?:o|i|etto)\b/, /\bmerluzz\w*/, /\baring\w*/, /\bacciug\w*/, /\balic[ie]\b/,
      /\bsardin\w*/, /\bsgombr\w*/, /\bplatess\w*/, /\bnasell\w*/, /\bgamber\w*/, /\bcrostace\w*/, /\bcalamar\w*/, /\bkrill\b/, /\borat[ae]\b/, /\bbranzin\w*/,
      /\w*fish\b/, /\btrout\b/, /\btuna\b/, /\bcod\b/, /\bherrings?\b/, /\banchov\w*/, /\bmackerel\b/, /\bshrimps?\b/, /\bprawns?\b/, /\bcrustacean\w*/,
      /\bpoissons?\b/, /\bsaumons?\b/, /\btruites?\b/, /\bthon\b/, /\bharengs?\b/, /\bmaquereaux?\b/, /\bcrevettes?\b/, /\bcabillaud\b/,
      /fisch/, /lachs/, /\bhering\w*/, /forelle/, /kabeljau/, /garnele/, /\bpescados?\b/, /\batun\b/, /\btruchas?\b/, /\barenques?\b/, /\bbacalao\b/, /\bgambas?\b/,
    ],
    maybe: GENERIC_ANIMAL,
  },
  {
    id: 'cereali', label: 'Cereali e glutine', short: 'cereali',
    desc: 'Frumento, mais, orzo, avena, segale, farro, riso e altri cereali',
    sure: [
      /\bcereal\w*/, /\bfrument\w*/, /\bgrano\b(?! saraceno)/, /\bgranoturco\b/, /\bgranturco\b/, /\bmais\b/, /\borzo\b/, /\bavena\b/, /\bsegale\b/, /\bfarro\b/, /\bsorgo\b/, /\bmiglio\b/, /\briso\b/, /\bglutin\w*/, /\bspelta\b/,
      /\bwheat\w*/, /\bcorn\b/, /\bmaize\b/, /\bbarley\b/, /\boats?\b/, /\boatmeal\b/, /\brye\b/, /\brice\b/, /\bmillet\b/, /\bsorghum\b/, /\bspelt\b/, /\bgluten\b/, /\bgrains?\b/,
      /\bble\b/, /\bfroment\b/, /\briz\b/, /\borge\b/, /\bavoine\b/, /\bseigle\b/, /\bepeautre\b/,
      /\b(?!buch)\w*weizen\w*/, /\breis\w*/, /\bgerste\w*/, /\bhafer\w*/, /\broggen\w*/, /\bhirse\w*/, /getreide/, /\bmais(?:mehl|kleber|starke)\w*/, /\bdinkel\w*/,
      /\btrigo\b/, /\bmaiz\b/, /\barroz\b/, /\bcebada\b/, /\bcenteno\b/,
    ],
    maybe: GENERIC_PLANT,
  },
  {
    id: 'latticini', label: 'Latte e latticini', short: 'latticini',
    desc: 'Latte, formaggio, yogurt, siero di latte e lattosio',
    sure: [
      /\blatte\b/, /\blattosio\b/, /\blatticin\w*/, /\bsiero\b/, /\bcasein\w*/, /\bformagg\w*/, /\byogurt\b/, /\bburro\b/,
      /\bmilk\b/, /\bwhey\b/, /\bcheese\b/, /\blactose\b/, /\bbutter\b/, /\bdairy\b/, /\blait\b/, /\blactoserum\b/, /\bfromages?\b/, /\bbeurre\b/,
      /\b\w*milch\w*/, /\bmolke\w*/, /\bkase\b/, /\bkaese\b/, /\bleche\b/, /\bqueso\b/, /\bsuero\b/, /\blacteos?\b/,
    ],
    maybe: [],
  },
  {
    id: 'agnello', label: 'Agnello e ovini', short: 'agnello',
    desc: 'Agnello, pecora e montone',
    sure: [
      /\bagnell\w*/, /\bovin[oiae]\b/, /\bpecor[ae]\b/, /\bmonton[ei]\b/, /\blambs?\b/, /\bmutton\b/, /\bsheep\b/, /\bovine\b/,
      /\bagneaux?\b/, /\bmoutons?\b/, /\blamm(?!ell)\w*/, /\bschaf\w*/, /\bhammel\w*/, /\bcorderos?\b/, /\bovejas?\b/,
    ],
    maybe: GENERIC_ANIMAL,
  },
  {
    id: 'maiale', label: 'Maiale e suino', short: 'maiale',
    desc: 'Maiale, prosciutto, strutto e derivati suini',
    sure: [
      /\bmaial\w*/, /\bsuin\w*/, /\bprosciutt\w*/, /\bstrutto\b/, /\blardo\b/, /\bpork\b/, /\bpigs?\b/, /\bham\b/, /\bbacon\b/, /\blard\b/, /\bporcine\b/,
      /\bporcs?\b/, /\bjambon\b/, /schwein/, /schinken/, /\bcerdos?\b/, /\bporcin[oa]s?\b/, /\bjamon\b/,
    ],
    maybe: GENERIC_ANIMAL,
  },
  {
    id: 'uova', label: 'Uova', short: 'uova',
    desc: 'Uova intere, in polvere, tuorlo e albume',
    sure: [
      /\buov[ao]\b/, /\bovoprodott\w*/, /\btuorl\w*/, /\balbum[ei]\b/, /\beggs?\b/, /\boeufs?\b/,
      /\beier\w*/, /\bei\b/, /\beipulver\b/, /\bvollei\w*/, /\b(?:trocken|huhner)ei\b/, /\bhuevos?\b/,
    ],
    maybe: [],
  },
  {
    id: 'soia', label: 'Soia', short: 'soia',
    desc: 'Farina, proteine, olio e lecitina di soia',
    sure: SOY,
    maybe: GENERIC_PLANT,
  },
  {
    id: 'legumi', label: 'Legumi', short: 'legumi',
    desc: 'Piselli, lenticchie, ceci, fave, fagioli, lupini e soia',
    sure: [
      ...SOY, /\blegum\w*/, /\bpisell\w*/, /\blenticch\w*/, /\bcec[ei]\b/, /\bfav[ea]\b/, /\bfavino\b/, /\bfagiol\w*/, /\blupin\w*/, /\bcarrub\w*/,
      /\bpeas?\b/, /\blentils?\b/, /\bchickpeas?\b/, /\bbeans?\b/, /\bpulses?\b/, /\bcarob\b/, /\bpois\b/, /\blentilles?\b/, /\bfeves?\b/, /\bharicots?\b/, /\bfeveroles?\b/,
      /erbsen?/, /\blinsen?\w*/, /bohnen?/, /\bhulsenfrucht\w*/, /\bguisantes?\b/, /\bgarbanzos?\b/, /\blentejas?\b/, /\balubias?\b/, /\bhabas?\b/,
    ],
    maybe: GENERIC_PLANT,
  },
];

// Parole che compaiono in quasi ogni etichetta: se non ne riconosciamo nessuna,
// il testo è in una lingua (o un formato) che non sappiamo controllare.
const COMMON = [
  /\bproteine?s?\b/, /\bminerali\b/, /\bminerals?\b/, /\bmineraux\b/, /mineral/, /\bolio\b/, /\boil\b/, /\bhuile\b/, /\bvegetal\w*/, /\bvegetable\w*/,
  /\bagnell\w*/, /\blamb\b/, /\bagneau\b/, /\blamm\w*/, /\bcordero\b/, /\bmaial\w*/, /\bsuin\w*/, /\bpork\b/, /\bporc\b/, /\bschwein\w*/, /\bcerdo\b/,
  /\banatr\w*/, /\bduck\b/, /\bcanard\b/, /\bente\w*/, /\bpato\b/, /\bpatat\w*/, /\bpotato\w*/, /\bkartoffel\w*/, /\bpisell\w*/, /\bpeas?\b/, /\berbsen?\w*/, /\bpois\b/,
  /\bconigli\w*/, /\brabbit\b/, /\blapin\b/, /\bcerv[oi]\b/, /\bcinghial\w*/, /\buov\w*/, /\beggs?\b/, /\boeufs?\b/, /\bbrodo\b/, /\bcarn[ei]\b/, /\bmeat\b/, /\bviandes?\b/, /\bfleisch\w*/,
];

export function canReadLabel(ingredientsText) {
  const text = labelText(ingredientsText);
  if (text.length < 5) return false;
  return !!firstMatch(text, [...COMMON, ...ALLERGY_OPTIONS.flatMap(o => [...o.sure, ...o.maybe])]);
}

// Ritorna { status: 'present' | 'maybe' | 'unreadable' | 'absent', evidence }
export function checkAllergen(product, allergyId) {
  const option = ALLERGY_OPTIONS.find(o => o.id === allergyId);
  if (!option) return { status: 'absent', evidence: null };
  const ingredients = labelText(product.ingredientsText);
  const everything = `${ingredients} . ${labelText(product.name)}`;
  const sure = firstMatch(everything, option.sure);
  if (sure) return { status: 'present', evidence: sure, option };
  if (!canReadLabel(product.ingredientsText)) return { status: 'unreadable', evidence: null, option };
  const maybe = firstMatch(ingredients, option.maybe);
  if (maybe) return { status: 'maybe', evidence: maybe, option };
  return { status: 'absent', evidence: null, option };
}

export function countGenericTerms(ingredientsText) {
  const text = labelText(ingredientsText);
  return (firstMatch(text, GENERIC_ANIMAL) ? 1 : 0) + (firstMatch(text, GENERIC_PLANT) ? 1 : 0);
}
export const isGenericAnimal = text => !!firstMatch(labelText(text), GENERIC_ANIMAL);
