# Come nasce il voto: scheda per il veterinario

Criteri editoriali di PetScore, **non ancora approvati da un veterinario**. Per ogni riga basta indicare: va bene, da cambiare, da togliere. I valori stanno in `src/lib/engine.js`.

"SS" = sulla sostanza secca. Per il secco senza umidità dichiarata si assume il 10%.

## Voto di partenza (0–100)

| Voce | Criterio | Punti |
|---|---|---|
| Primo ingrediente (escluso brodo o acqua) | animale con nome / generico / altro | 20 / 8 / 6 |
| Quota dichiarata del primo ingrediente | almeno 30% / 15% / meno / non dichiarata | 10 / 7 / 4 / 2 |
| Voci generiche ("carni e derivati", "sottoprodotti vegetali") | nessuna / un tipo / entrambi | 15 / 8 / 3 |
| Proteine SS, cane | almeno 25% / 18% / meno | 15 / 10 / 4 |
| Proteine SS, gatto | almeno 35% / 26% / meno | 15 / 10 / 4 |
| Grassi SS | cane 5,5–25%, gatto 9–25% / fuori | 8 / 4 |
| Carboidrati SS, cane | fino a 40% / 55% / oltre | 7 / 5 / 2 |
| Carboidrati SS, gatto | fino a 25% / 40% / oltre | 7 / 5 / 2 |
| Ceneri SS | fino a 9% / 11% / oltre | 5 / 3 / 1 |
| Zuccheri aggiunti | presenti | −12 su 20 |
| Coloranti o conservanti artificiali | presenti | −8 su 20 |

Se mancano valori nutrizionali, il voto si calcola sul resto e non supera 74.

## Adattamento al singolo animale

| Situazione | Effetto |
|---|---|
| Allergene in etichetta, o alimento per altra specie | massimo 10, sconsigliato |
| Voce generica che può nascondere l'allergene | massimo 60 |
| Allergia nel profilo e composizione solo riassunta | massimo 74 |
| Ingredienti assenti o illeggibili | nessun voto |
| Alimento complementare, o specie non indicata | massimo 74 |
| Alimento per adulti a un animale in crescita | massimo 45 |
| Età consigliata non indicata, animale in crescita | massimo 74 |
| Alimento per cuccioli a un adulto | −12 |
| Problemi ai reni nel profilo | massimo 60, rimando al veterinario, mostra il fosforo SS |
| Dieta veterinaria | massimo 60 |
| Vie urinarie delicate | umido +4, secco −6 |
| Digestione delicata | grassi SS oltre 20% −8, prebiotici +3 |
| Articolazioni | glucosamina o condroitina +4, assenti −4 |
| Cute e pelo | fonti di omega-3 +4, assenti −4 |
| Crocchetta oltre 10 mm, cane fino a 9 kg o fatica a masticare | −12 |
| Fatica a masticare, umido | +4 |
| Sovrappeso e grassi SS oltre 18% | −6 |

Crescita: fino a 12 mesi, 18 per cani che pesano già più di 25 kg. Senior: cane da 8 anni, gatto da 11.
75–100 Adatto, 50–74 Con riserva, 0–49 Sconsigliato.

## Allergie e intolleranze considerate

Pollo e pollame (non l'anatra), manzo, pesce e crostacei, cereali (riso compreso), latticini, agnello e ovini, maiale, uova, soia, legumi (soia compresa, erba medica esclusa).

## Dose indicativa

Solo per alimenti completi, con dati completi, ad animali adulti e senza problemi ai reni. Intervallo di ±10%.

- Cane: 95 kcal × kg^0,75 se sterilizzato o oltre 7 anni, altrimenti 110
- Gatto: 75 kcal × kg^0,67 se sterilizzato, altrimenti 100
- Sovrappeso × 0,8. Sottopeso × 1,15
- Energia dell'alimento: proteine 3,5, grassi 8,5, carboidrati 3,5 kcal/g

## Domande aperte
1. "Adatto" può comparire per un animale senior senza esami recenti?
2. Le ceneri hanno senso nel voto, visto che il fosforo spesso non è dichiarato?
3. Per le vie urinarie basta distinguere secco e umido?
4. Quali altri casi devono sempre rimandare al veterinario?
