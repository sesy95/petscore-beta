import { it, expect } from 'vitest';
import { AVATAR_STYLES, BREEDS, COATS, coatsFor, findBreeds, styleOf } from '../src/data/looks.js';
import { sanitizePet } from '../src/lib/storage.js';

it('ogni razza usa illustrazioni e mantelli esistenti, della sua specie', () => {
  for (const sp of ['dog', 'cat']) {
    const names = BREEDS[sp].map(b => b.name);
    expect(new Set(names).size).toBe(names.length);
    for (const b of BREEDS[sp]) {
      expect(styleOf(b.style)?.species, b.name).toBe(sp);
      expect(coatsFor(sp).some(([k]) => k === b.coat), b.name).toBe(true);
    }
  }
  expect(AVATAR_STYLES.every(a => COATS[a.coat])).toBe(true);
});
it('la ricerca trova la razza anche da parole interne e senza accenti', () => {
  expect(findBreeds('dog', 'tedesco')[0].name).toBe('Pastore Tedesco');
  expect(findBreeds('dog', 'bichon frise').map(b => b.name)).toContain('Bichon Frisé');
  expect(findBreeds('dog', 'Beagle')).toEqual([]);
  expect(findBreeds('cat', 'zzz')).toEqual([]);
});
it('i profili già salvati restano validi', () => {
  const old = { id: 'a', name: 'Luna', species: 'dog', ageMonths: 48, weightKg: 6, avatarStyle: 'pinscher', theme: 'peach' };
  expect(sanitizePet(old)).toMatchObject({ avatarStyle: 'pinscher', theme: 'peach', coat: null });
  expect(sanitizePet({ ...old, avatarStyle: 'inesistente', theme: 'x', coat: 'toString' })).toMatchObject({ avatarStyle: 'mixed', theme: 'sage', coat: null });
});
