// Tutto ciò che si può scegliere per l'aspetto del pet. Solo estetica:
// razza, illustrazione e colori non cambiano mai il voto di un alimento.

export const PASTEL_THEMES = {
  peach: { name: 'Pesca', bg: '#FFF0E5', border: '#FFD8B8', text: '#9A3412' },
  butter: { name: 'Burro', bg: '#FFF9DB', border: '#FDE68A', text: '#92400E' },
  lime: { name: 'Lime', bg: '#F4FBDD', border: '#D9EF9F', text: '#3F6212' },
  sage: { name: 'Salvia', bg: '#E8F8F0', border: '#BCEBD3', text: '#065F46' },
  aqua: { name: 'Acqua', bg: '#E2F8F8', border: '#A5E8EA', text: '#155E75' },
  sky: { name: 'Cielo', bg: '#E6F4FE', border: '#BFE3FD', text: '#075985' },
  lavender: { name: 'Lavanda', bg: '#F4EEFF', border: '#DDD0FF', text: '#5B21B6' },
  orchid: { name: 'Orchidea', bg: '#FCEBFC', border: '#F5C6F4', text: '#86198F' },
  rose: { name: 'Rosa cipria', bg: '#FFEBEF', border: '#FECDD3', text: '#9F1239' },
  sand: { name: 'Sabbia', bg: '#F6F1EA', border: '#DDD0BE', text: '#57412B' },
};

// main = pelo, dark = orecchie e macchie, light = muso
export const COATS = {
  black: { name: 'Nero', main: '#334155', dark: '#1E293B', light: '#94A3B8' },
  blacktan: { name: 'Nero focato', main: '#1E293B', dark: '#0F172A', light: '#D97706', only: 'dog' },
  grey: { name: 'Grigio', main: '#94A3B8', dark: '#64748B', light: '#E2E8F0' },
  white: { name: 'Bianco', main: '#FFFFFF', dark: '#CBD5E1', light: '#F1F5F9' },
  cream: { name: 'Crema', main: '#FDE9C4', dark: '#E5BE86', light: '#FFFBF0' },
  honey: { name: 'Miele', main: '#F2B04C', dark: '#C77E1C', light: '#FEF3C7' },
  red: { name: 'Rosso', main: '#DB7A3A', dark: '#A84F1B', light: '#FFE4CC' },
  brown: { name: 'Cioccolato', main: '#8A5A3C', dark: '#5C3823', light: '#D9B798' },
};

export const AVATAR_STYLES = [
  { id: 'mixed', label: 'Meticcio', species: 'dog', coat: 'honey' },
  { id: 'retriever', label: 'Labrador', species: 'dog', coat: 'honey' },
  { id: 'shepherd', label: 'Pastore', species: 'dog', coat: 'brown' },
  { id: 'pinscher', label: 'Pinscher', species: 'dog', coat: 'blacktan' },
  { id: 'chihuahua', label: 'Chihuahua', species: 'dog', coat: 'cream' },
  { id: 'terrier', label: 'Terrier', species: 'dog', coat: 'white' },
  { id: 'beagle', label: 'Beagle', species: 'dog', coat: 'red' },
  { id: 'dachshund', label: 'Bassotto', species: 'dog', coat: 'brown' },
  { id: 'poodle', label: 'Barboncino', species: 'dog', coat: 'white' },
  { id: 'maltese', label: 'Maltese', species: 'dog', coat: 'white' },
  { id: 'cocker', label: 'Cocker', species: 'dog', coat: 'red' },
  { id: 'spitz', label: 'Volpino', species: 'dog', coat: 'honey' },
  { id: 'husky', label: 'Husky', species: 'dog', coat: 'grey' },
  { id: 'bulldog', label: 'Bulldog', species: 'dog', coat: 'cream' },
  { id: 'dalmatian', label: 'Dalmata', species: 'dog', coat: 'white' },
  { id: 'schnauzer', label: 'Schnauzer', species: 'dog', coat: 'grey' },
  { id: 'cat_tabby', label: 'Tigrato', species: 'cat', coat: 'grey' },
  { id: 'cat_plain', label: 'Tinta unita', species: 'cat', coat: 'black' },
  { id: 'cat_tuxedo', label: 'Bicolore', species: 'cat', coat: 'black' },
  { id: 'cat_calico', label: 'Tricolore', species: 'cat', coat: 'white' },
  { id: 'cat_fluffy', label: 'Pelo lungo', species: 'cat', coat: 'white' },
  { id: 'cat_siamese', label: 'Siamese', species: 'cat', coat: 'cream' },
  { id: 'cat_persian', label: 'Persiano', species: 'cat', coat: 'cream' },
  { id: 'cat_mainecoon', label: 'Maine Coon', species: 'cat', coat: 'brown' },
  { id: 'cat_british', label: 'British', species: 'cat', coat: 'grey' },
  { id: 'cat_fold', label: 'Fold', species: 'cat', coat: 'grey' },
  { id: 'cat_bengal', label: 'Bengala', species: 'cat', coat: 'honey' },
  { id: 'cat_sphynx', label: 'Sphynx', species: 'cat', coat: 'cream' },
];
export const styleOf = id => AVATAR_STYLES.find(a => a.id === id);
export const coatsFor = species => Object.entries(COATS).filter(([, c]) => !c.only || c.only === species);

// [razza, illustrazione, mantello]. Chi non la trova può scriverla a mano.
const DOGS = [
  ['Meticcio', 'mixed', 'honey'], ['Akita', 'spitz', 'red'], ['Alano', 'dalmatian', 'grey'], ['American Staffordshire Terrier', 'bulldog', 'grey'],
  ['Barboncino', 'poodle', 'white'], ['Bassotto', 'dachshund', 'brown'], ['Basset Hound', 'dachshund', 'red'],
  ['Beagle', 'beagle', 'red'], ['Bichon Frisé', 'poodle', 'white'], ['Bolognese', 'maltese', 'white'], ['Border Collie', 'husky', 'black'],
  ['Boston Terrier', 'bulldog', 'black'], ['Bovaro del Bernese', 'beagle', 'black'], ['Boxer', 'bulldog', 'red'], ['Bracco Italiano', 'retriever', 'cream'],
  ['Bulldog Francese', 'bulldog', 'cream'], ['Bulldog Inglese', 'bulldog', 'white'], ['Cane Corso', 'bulldog', 'black'], ['Carlino', 'bulldog', 'cream'],
  ['Cavalier King Charles Spaniel', 'cocker', 'red'], ['Chihuahua', 'chihuahua', 'cream'], ['Chow Chow', 'spitz', 'red'], ['Cocker Spaniel', 'cocker', 'red'],
  ['Dalmata', 'dalmatian', 'white'], ['Dobermann', 'pinscher', 'blacktan'], ['Dogo Argentino', 'bulldog', 'white'], ['Epagneul Breton', 'cocker', 'red'],
  ['Fox Terrier', 'terrier', 'white'], ['Golden Retriever', 'retriever', 'honey'], ['Jack Russell Terrier', 'terrier', 'white'], ['Labrador Retriever', 'retriever', 'honey'],
  ['Lagotto Romagnolo', 'poodle', 'brown'], ['Lhasa Apso', 'maltese', 'honey'], ['Levriero', 'terrier', 'grey'], ['Maltese', 'maltese', 'white'],
  ['Pastore Australiano', 'cocker', 'grey'], ['Pastore Belga Malinois', 'shepherd', 'honey'], ['Pastore Maremmano', 'retriever', 'white'], ['Pastore Svizzero', 'shepherd', 'white'],
  ['Pastore Tedesco', 'shepherd', 'brown'], ['Pechinese', 'maltese', 'honey'], ['Pinscher Nano', 'pinscher', 'blacktan'], ['Pitbull', 'bulldog', 'grey'],
  ['Pointer', 'retriever', 'white'], ['Rottweiler', 'retriever', 'blacktan'], ['Samoiedo', 'spitz', 'white'], ['San Bernardo', 'beagle', 'red'],
  ['Schnauzer', 'schnauzer', 'grey'], ['Segugio Italiano', 'beagle', 'honey'], ['Setter Inglese', 'cocker', 'white'], ['Setter Irlandese', 'cocker', 'brown'],
  ['Shar Pei', 'bulldog', 'honey'], ['Shiba Inu', 'spitz', 'red'], ['Shih Tzu', 'maltese', 'cream'], ['Siberian Husky', 'husky', 'grey'],
  ['Spinone Italiano', 'schnauzer', 'white'], ['Terranova', 'retriever', 'black'], ['Volpino Italiano', 'spitz', 'white'], ['Volpino di Pomerania', 'spitz', 'honey'],
  ['Weimaraner', 'retriever', 'grey'], ['Welsh Corgi', 'husky', 'red'], ['West Highland White Terrier', 'schnauzer', 'white'], ['Yorkshire Terrier', 'maltese', 'grey'],
];
const CATS = [
  ['Europeo', 'cat_tabby', 'grey'], ['Abissino', 'cat_plain', 'red'], ['American Shorthair', 'cat_tabby', 'grey'], ['Angora Turco', 'cat_fluffy', 'white'],
  ['Bengala', 'cat_bengal', 'honey'], ['Birmano', 'cat_siamese', 'cream'], ['Blu di Russia', 'cat_plain', 'grey'], ['Bombay', 'cat_plain', 'black'],
  ['British Shorthair', 'cat_british', 'grey'], ['Burmese', 'cat_plain', 'brown'], ['Certosino', 'cat_british', 'grey'], ['Cornish Rex', 'cat_sphynx', 'white'],
  ['Devon Rex', 'cat_sphynx', 'grey'], ['Exotic Shorthair', 'cat_persian', 'red'], ['Maine Coon', 'cat_mainecoon', 'brown'], ['Meticcio', 'cat_tabby', 'grey'],
  ['Norvegese delle Foreste', 'cat_mainecoon', 'grey'], ['Orientale', 'cat_plain', 'brown'], ['Persiano', 'cat_persian', 'cream'], ['Ragdoll', 'cat_siamese', 'cream'],
  ['Sacro di Birmania', 'cat_siamese', 'cream'], ['Scottish Fold', 'cat_fold', 'grey'], ['Siamese', 'cat_siamese', 'cream'], ['Siberiano', 'cat_mainecoon', 'brown'], ['Sphynx', 'cat_sphynx', 'cream'],
];
const toBreed = ([name, style, coat]) => ({ name, style, coat });
export const BREEDS = { dog: DOGS.map(toBreed), cat: CATS.map(toBreed) };

const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
export function findBreeds(species, text, max = 6) {
  const q = plain(text);
  if (!q) return [];
  const hits = BREEDS[species].filter(b => plain(b.name).split(' ').some((_, i, w) => w.slice(i).join(' ').startsWith(q)));
  if (hits.length === 1 && hits[0].name === text.trim()) return [];
  return hits.slice(0, max);
}
export const exactBreed = (species, text) => BREEDS[species].find(b => plain(b.name) === plain(text));
