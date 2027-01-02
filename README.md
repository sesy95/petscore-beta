# PetScore 0.3, versione per il test

## Metterla online

### 1. Supabase
1. Apri il progetto. Se è in pausa, riattivalo.
2. Vai su **SQL Editor > New query**, incolla tutto `supabase/setup.sql` e premi **Run**.
3. In fondo devono comparire 4 righe con `rls_attiva = true`.
4. Tieni aperta la pagina delle chiavi API nelle impostazioni del progetto: servono l'indirizzo del progetto e la chiave **publishable** (o **anon**).

Non usare mai la chiave `secret` o `service_role` nell'app: darebbe accesso completo ai dati.

### 2. Vercel
In **Settings > Environment Variables** aggiungi, per Production e Preview:

| Nome | Valore |
|---|---|
| `VITE_SUPABASE_URL` | l'indirizzo del progetto, `https://….supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | la chiave publishable o anon |
| `VITE_CONTACT_EMAIL` | facoltativa: l'email mostrata nella pagina Privacy |

Se le aggiungi dopo la pubblicazione, serve un nuovo **Redeploy**.

### 3. GitHub
1. Crea un ramo nuovo, per esempio `versione-0.3`, così il sito attuale resta com'è.
2. Carica nel ramo il **contenuto** della cartella `petscore`, sostituendo il vecchio `index.html`. `package.json` deve stare nella cartella principale del repository.
3. Se Vercel è collegato al repository, crea un'anteprima del ramo: provala dal telefono.
4. Se va bene, unisci il ramo a `main`.

### 4. Prova di cinque minuti, dal telefono
1. Crea un pet.
2. Scansiona un alimento vero.
3. Rispondi a "Questo voto ti convince?".
4. In Supabase, tabella `beta_feedback`, deve esserci la tua risposta.

Se manca, apri la pagina "i" in alto a destra: in fondo c'è il motivo.

## Durante il test
- `supabase/letture-utili.sql` ha le query pronte per leggere feedback, codici non trovati e punti di abbandono.
- Un prodotto inserito male si corregge o si cancella da **Table Editor > products**: i tester non possono modificarlo.

## Aggiungere un prodotto al catalogo
In `src/data/catalog.js` copia una voce esistente e cambia i valori **leggendoli dalla confezione**. Un dato che non c'è si scrive `null`. In `barcodes` metti un codice per ogni formato della stessa ricetta: lo scanner li riconosce tutti. Se cambia la ricetta, crea una voce separata.

## Per chi sviluppa
Serve Node 22 o successivo.

    npm install
    npm run dev      # richiede .env.local, vedi .env.example
    npm test
    npm run build

- `src/lib/engine.js`: voto, soglie, dose
- `src/lib/allergens.js`: termini degli allergeni in 5 lingue
- `src/lib/product.js`: lettura e controllo dei dati
- `src/lib/cloud.js`: Supabase e coda degli invii
- `docs/METODO.md`: i criteri, da far rivedere a un veterinario
