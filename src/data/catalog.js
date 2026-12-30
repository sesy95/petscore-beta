import { sanitizeProduct } from '../lib/product.js';

// Prodotti reali, con dati presi dalle schede online indicate in `sourceUrl`
// (dicembre 2026). Le ricette cambiano: prima di allargare il test, confronta
// ogni voce con la confezione.
//
// barcodes: un codice per ogni formato della stessa ricetta. Per aggiungerne uno
// basta una riga { "ean": "...", "size": "..." }. Se la ricetta è diversa serve
// invece un'altra voce, anche quando il nome è quasi uguale.
//
// ingredientsExact: false = la composizione è riassunta, non copiata parola per
// parola. In quel caso, con un'allergia nel profilo, l'app chiede di controllare
// l'etichetta. Metti true dopo aver copiato il testo completo dalla confezione.
const RAW = [
  {
    "id": "cat-monge-mini-adult-pollo",
    "barcodes": [
      { "ean": "8009470004091", "size": "800 g" },
      { "ean": "8009470004114", "size": "3 kg" },
      { "ean": "8009470004053", "size": "7,5 kg" }
    ],
    "brand": "Monge",
    "name": "Natural Superpremium Mini Adult Ricco in Pollo",
    "packSize": "800 g, 3 kg, 7,5 kg",
    "species": "dog",
    "format": "dry",
    "lifeStage": "adult",
    "feedType": "complete",
    "ingredientsText": "Pollo (disidratato 30%, carne fresca 10%), riso, mais, grasso animale (olio di pollo purificato), polpa di barbabietola essiccata, lievito di birra, glutine di mais, proteine animali idrolizzate (fegato), salmone essiccato, olio di salmone (1%), sostanze minerali, prodotti del lievito (MOS 1%), XOS (0,3%), yucca schidigera (0,3%), spirulina (0,3%), glucosamina, condroitina solfato.",
    "ingredientsExact": false,
    "analytical": {
      "protein": 26,
      "fat": 14,
      "fiber": 2.5,
      "ash": 6,
      "moisture": null,
      "phosphorus": 0.8
    },
    "sourceUrl": "https://www.monge.it/wp-content/uploads/2016/04/monge_cane_secco_mini_adult_ITA.pdf"
  },
  {
    "id": "cat-monge-light-salmone",
    "barcodes": [
      { "ean": "8009470011228", "size": "2,5 kg" },
      { "ean": "8009470011235", "size": "12 kg" }
    ],
    "brand": "Monge",
    "name": "Speciality Line Light Salmone e Riso, tutte le taglie",
    "packSize": "2,5 kg, 12 kg",
    "species": "dog",
    "format": "dry",
    "lifeStage": "adult",
    "feedType": "complete",
    "ingredientsText": "Pesce (salmone fresco 10%, disidratato 26%), riso, granturco, polpa di barbabietola, lievito di birra (fonte di MOS), proteina di pesce idrolizzata, olio di pesce (salmone), glutine di granturco, XOS, fonti di condroitina e glucosamina, metilsulfonilmetano, echinacea, origano, aglio.",
    "ingredientsExact": false,
    "analytical": {
      "protein": 24,
      "fat": 12,
      "fiber": 2.5,
      "ash": 6,
      "moisture": null,
      "phosphorus": 0.9
    },
    "sourceUrl": "https://www.monge.it/wp-content/uploads/2016/04/monge_cane_secco_all_breeds_light_al_salmone_e_riso_ITA.pdf"
  },
  {
    "id": "cat-farmina-pumpkin-agnello-mini",
    "barcodes": [
      { "ean": "8010276033208", "size": "800 g" },
      { "ean": "8010276033277", "size": "2,5 kg" },
      { "ean": "8010276033642", "size": "7 kg" }
    ],
    "brand": "Farmina N&D",
    "name": "Pumpkin Adult Mini Agnello, Zucca e Mirtillo",
    "packSize": "800 g, 2,5 kg, 7 kg",
    "species": "dog",
    "format": "dry",
    "lifeStage": "adult",
    "feedType": "complete",
    "ingredientsText": "Agnello fresco (22%), proteina di agnello disidratata (20%), amido di piselli, grasso di pollo, zucca disidratata (5%), uova essiccate, aringa, proteina di aringa disidratata, olio di pesce da aringa, fibra di piselli, carote, erba medica, inulina, fruttooligosaccaridi, estratto di lievito, melagrano, mela, spinaci, psillio (0,3%), arancia dolce, mirtillo (0,5%), sale, lievito di birra, curcuma (0,2%), aloe vera, glucosamina, condroitina solfato.",
    "ingredientsExact": false,
    "analytical": {
      "protein": 28,
      "fat": 18,
      "fiber": 2.9,
      "ash": 8.6,
      "moisture": 9,
      "phosphorus": 0.8
    },
    "sourceUrl": "https://meafarma.it/farmina-nnd-pumpkin-cane-mini-adult-agnello-zucca-mirtillo-800gr"
  },
  {
    "id": "cat-farmina-ocean-trota-umido",
    "barcodes": [
      { "ean": "8606014102246", "size": "140 g" }
    ],
    "brand": "Farmina N&D",
    "name": "Ocean Adult Mini Trota e Salmone, umido",
    "packSize": "Lattina 140 g",
    "species": "dog",
    "format": "wet",
    "lifeStage": "adult",
    "feedType": "complete",
    "ingredientsText": "Filetto di trota (25%), filetto di salmone (20%), filetto di merluzzo, aringa, tonno, patata dolce, olio di pesce, grasso animale, gamberetto, fruttoligosaccaridi, glucosamina, condroitina solfato.",
    "ingredientsExact": false,
    "analytical": {
      "protein": 11,
      "fat": 3.5,
      "fiber": 0.5,
      "ash": 2.5,
      "moisture": 76,
      "phosphorus": null
    },
    "sourceUrl": "https://meafarma.it/farmina-nnd-ocean-cane-mini-adult-trota-salmone-140gr-lattina"
  },
  {
    "id": "cat-monge-gatto-sterilised",
    "barcodes": [
      { "ean": "8009470011921", "size": "400 g" },
      { "ean": "8009470011938", "size": "1,5 kg" },
      { "ean": "8009470056267", "size": "10 kg" }
    ],
    "brand": "Monge",
    "name": "Natural Superpremium Sterilised Pollo",
    "packSize": "400 g, 1,5 kg, 10 kg",
    "species": "cat",
    "format": "dry",
    "lifeStage": "adult",
    "feedType": "complete",
    "ingredientsText": "Pollo (disidratato 26%, fresco 10%), frumento, glutine di granturco, mais, proteine animali idrolizzate (fegato), grasso animale (olio di pollo purificato), fibra di piselli (3%), uova essiccate, salmone essiccato, olio di salmone (2%), sali minerali, prodotti del lievito (MOS 1%), XOS (0,3%), rosa canina (0,1%), yucca schidigera (0,1%).",
    "ingredientsExact": false,
    "analytical": {
      "protein": 35,
      "fat": 10,
      "fiber": 5,
      "ash": 6,
      "moisture": null,
      "phosphorus": 1.0
    },
    "sourceUrl": "https://www.monge.it/wp-content/uploads/2016/04/monge_gatto_secco_sterilised_pollo_ITA-1.pdf"
  },
  {
    "id": "cat-purina-one-sterilcat",
    "barcodes": [
      { "ean": "7613031384600", "size": "800 g" },
      { "ean": "8445290099426", "size": "800 g" },
      { "ean": "7613035511835", "size": "1,5 kg" }
    ],
    "brand": "Purina One",
    "name": "Sterilcat Manzo",
    "packSize": "450 g, 800 g, 1,5 kg",
    "species": "cat",
    "format": "dry",
    "lifeStage": "adult",
    "feedType": "complete",
    "ingredientsText": "Polmone di manzo (16%), proteina di pollame disidratata, frumento (14%), farina di soia, mais, farina di proteine di mais, grassi animali, glutine di frumento, polpa di barbabietola disidratata, radice di cicoria disidratata (2%), fibre vegetali disidratate, sostanze minerali, interiora aromatizzanti, lieviti.",
    "ingredientsExact": false,
    "analytical": {
      "protein": 37,
      "fat": 13,
      "fiber": 4,
      "ash": 7.5,
      "moisture": null,
      "phosphorus": null
    },
    "sourceUrl": "https://shop.desparsicilia.it/spesa-ritiro-negozio/via-g-la-pira-2123/prodotto/purina-one-sterilcat-gr-450-one-gatto-378665"
  },
  {
    "id": "cat-almo-tonno-pollo-prosciutto",
    "barcodes": [
      { "ean": "8001154126761", "size": "70 g" },
      { "ean": "8001154128321", "size": "6 x 70 g" }
    ],
    "brand": "Almo Nature",
    "name": "HFC Natural Tonno, Pollo e Prosciutto",
    "packSize": "70 g, 6 x 70 g",
    "species": "cat",
    "format": "wet",
    "lifeStage": "adult",
    "feedType": "complementary",
    "ingredientsText": "Tonno 35%, pollo 35%, brodo di pesce 24%, prosciutto 5%, riso 1%.",
    "ingredientsExact": true,
    "analytical": {
      "protein": 18.5,
      "fat": 1.4,
      "fiber": 0.1,
      "ash": 0.75,
      "moisture": 78,
      "phosphorus": null
    },
    "sourceUrl": "https://www.codifa.it/alimenti-veterinari/a/almo-nature-hfc-natural-cat-tonno-pollo-e-prosciutto-mangimi-complementari"
  },
  {
    "id": "cat-almo-tonno-pollo",
    "barcodes": [
      { "ean": "8001154124422", "size": "55 g" }
    ],
    "brand": "Almo Nature",
    "name": "HFC Natural Tonno e Pollo",
    "packSize": "55 g",
    "species": "cat",
    "format": "wet",
    "lifeStage": "adult",
    "feedType": "complementary",
    "ingredientsText": "Brodo di tonno 47%, tonno 38%, pollo 12%, riso 3%.",
    "ingredientsExact": true,
    "analytical": {
      "protein": 13,
      "fat": 0.1,
      "fiber": 0.1,
      "ash": 2,
      "moisture": 83,
      "phosphorus": null
    },
    "sourceUrl": "https://www.codifa.it/alimenti-veterinari/a/almo-nature-hfc-natural-cat-tonno-e-pollo-mangimi-complementari"
  },
  {
    "id": "cat-almo-tonno-acciughine",
    "barcodes": [
      { "ean": "8001154001655", "size": "70 g" },
      { "ean": "8001154128345", "size": "6 x 70 g" }
    ],
    "brand": "Almo Nature",
    "name": "HFC Natural Tonno con Acciughine",
    "packSize": "70 g, 6 x 70 g",
    "species": "cat",
    "format": "wet",
    "lifeStage": "adult",
    "feedType": "complementary",
    "ingredientsText": "Tonno 70%, brodo di pesce 24%, acciughine (Encrasicholina heteroloba) 5%, riso 1%.",
    "ingredientsExact": true,
    "analytical": {
      "protein": 20,
      "fat": 0.5,
      "fiber": 0.1,
      "ash": 1,
      "moisture": 77,
      "phosphorus": null
    },
    "sourceUrl": "https://www.codifa.it/alimenti-veterinari/a/almo-nature-hfc-natural-cat-tonno-con-acciughine-mangimi-complementari"
  },
  {
    "id": "cat-almo-tonno-atlantico",
    "barcodes": [
      { "ean": "8001154007527", "size": "70 g" },
      { "ean": "8001154128178", "size": "6 x 70 g" }
    ],
    "brand": "Almo Nature",
    "name": "HFC Natural Tonno dell’Atlantico",
    "packSize": "70 g, 6 x 70 g",
    "species": "cat",
    "format": "wet",
    "lifeStage": "adult",
    "feedType": "complementary",
    "ingredientsText": "Tonno dell’Atlantico 75%, brodo di pesce 24%, riso 1%.",
    "ingredientsExact": true,
    "analytical": {
      "protein": 18,
      "fat": 0.5,
      "fiber": 0.1,
      "ash": 1,
      "moisture": 77,
      "phosphorus": null
    },
    "sourceUrl": "https://www.drmax.it/almo-nature-cat-tonno-atlan70g"
  },
  {
    "id": "cat-almo-light-pollo-tonno",
    "barcodes": [
      { "ean": "8001154127751", "size": "4 x 50 g" }
    ],
    "brand": "Almo Nature",
    "name": "HFC Natural Light Meal Pollo e Tonno",
    "packSize": "4 x 50 g",
    "species": "cat",
    "format": "wet",
    "lifeStage": "adult",
    "feedType": "complementary",
    "ingredientsText": "Brodo di pollo 43%, pollo 35%, tonno 20%, riso 2%.",
    "ingredientsExact": true,
    "analytical": {
      "protein": 12.5,
      "fat": 0.6,
      "fiber": 0.1,
      "ash": 1,
      "moisture": 85,
      "phosphorus": null
    },
    "sourceUrl": "https://www.codifa.it/alimenti-veterinari/a/almo-nature-hfc-natural-cat-light-meal-pollo-e-tonno-mangimi-complementari"
  }
];

export const CATALOG = RAW.map(p => sanitizeProduct({ ...p, source: 'catalog' })).filter(Boolean);
