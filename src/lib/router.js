import { useSyncExternalStore } from 'react';

// Ogni schermata ha il suo indirizzo: il tasto Indietro del telefono funziona.
// La profondità sta nella cronologia, così sappiamo se dietro c'è ancora l'app.
const EVENTS = ['popstate', 'hashchange', 'petscore:route'];
const subscribe = cb => {
  EVENTS.forEach(e => window.addEventListener(e, cb));
  return () => EVENTS.forEach(e => window.removeEventListener(e, cb));
};
const snapshot = () => window.location.hash;
const depth = () => window.history.state?.depth || 0;

export function go(path, { replace = false } = {}) {
  const hash = `#/${path}`;
  if (replace) window.history.replaceState({ depth: depth() }, '', hash);
  else window.history.pushState({ depth: depth() + 1 }, '', hash);
  window.dispatchEvent(new Event('petscore:route'));
}
export function back(fallback = '') {
  if (depth() > 0) window.history.back(); else go(fallback, { replace: true });
}
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot);
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  return { page: parts[0] || 'home', id: parts[1], sub: parts[2], query: new URLSearchParams(query), key: hash };
}
export const productPath = id => `p/${encodeURIComponent(id)}`;
