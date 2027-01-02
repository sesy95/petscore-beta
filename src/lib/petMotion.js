// Decide quale animazione mostrare quando compare la scheda di un pet:
// festa dopo un salvataggio, saluto una sola volta finché l'app resta aperta.
let justSaved = null;
let greeted = null;

export const celebrate = id => { justSaved = id; };
export function entranceMotion(id, greet) {
  if (justSaved === id) { justSaved = null; greeted = id; return 'party'; }
  if (greet && greeted !== id) { greeted = id; return 'hello'; }
  return null;
}
