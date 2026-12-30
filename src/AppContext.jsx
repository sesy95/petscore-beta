import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG } from './data/catalog.js';
import { load, save, loadPets } from './lib/storage.js';
import { sanitizeProduct, hasEan } from './lib/product.js';
import { cloudConfigured, fetchCommunityProducts, flushOutbox } from './lib/cloud.js';
import { lookupEan } from './lib/opff.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const RECENT_MAX = 60;

export function AppProvider({ children }) {
  const [pets, setPets] = useState(loadPets);
  const [activeId, setActiveId] = useState(() => load('activePet', null));
  // Sul telefono restano solo i prodotti aperti o inseriti qui, non l'intero archivio.
  const [saved, setSaved] = useState(() => { const s = load('products', []); return (Array.isArray(s) ? s : []).map(sanitizeProduct).filter(Boolean); });
  const [community, setCommunity] = useState([]);
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState({ text: '', submitted: '', status: 'idle' });
  const [toast, setToast] = useState(null);
  const timer = useRef();

  useEffect(() => { save('pets', pets); }, [pets]);
  useEffect(() => { save('activePet', activeId); }, [activeId]);
  useEffect(() => { save('products', saved); }, [saved]);
  useEffect(() => {
    if (!cloudConfigured) return undefined;
    fetchCommunityProducts().then(setCommunity).catch(() => {});
    flushOutbox();
    const online = () => flushOutbox();
    window.addEventListener('online', online);
    return () => window.removeEventListener('online', online);
  }, []);

  const products = useMemo(() => {
    const seen = new Set();
    return [...CATALOG, ...community, ...saved, ...results].filter(p => {
      const keys = [p.id, ...p.barcodes.map(b => b.ean)];
      if (keys.some(k => seen.has(k))) return false;
      keys.forEach(k => seen.add(k));
      return true;
    });
  }, [community, saved, results]);

  const showToast = useCallback(text => {
    setToast(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);
  const remember = useCallback(p => {
    if (p.source === 'catalog') return;
    setSaved(prev => (prev[0]?.id === p.id && prev[0] === p ? prev : [p, ...prev.filter(x => x.id !== p.id)].slice(0, RECENT_MAX)));
  }, []);

  // Cerca un codice: prima ciò che conosciamo già, poi Open Pet Food Facts.
  const findByEan = useCallback(async ean => {
    const local = products.find(p => hasEan(p, ean));
    if (local) return local;
    const found = await lookupEan(ean);
    if (found) remember(found);
    return found;
  }, [products, remember]);

  const savePet = pet => {
    setPets(prev => (prev.some(p => p.id === pet.id) ? prev.map(p => (p.id === pet.id ? pet : p)) : [...prev, pet]));
    setActiveId(pet.id);
    setResults([]); // la home riparte dal catalogo, non dalla ricerca precedente
    setSearch({ text: '', submitted: '', status: 'idle' });
  };
  const removePet = id => setPets(prev => prev.filter(p => p.id !== id));
  const wipe = () => { setPets([]); setActiveId(null); setSaved([]); setResults([]); setSearch({ text: '', submitted: '', status: 'idle' }); save('author', ''); };

  const pet = pets.find(p => p.id === activeId) || pets[0] || null;
  const value = { pets, pet, setActiveId, savePet, removePet, products, remember, findByEan, results, setResults, search, setSearch, showToast, wipe };
  return (
    <Ctx.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="fixed top-4 inset-x-4 z-50 flex justify-center pointer-events-none">
        {toast && <div className="bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-bold max-w-sm text-center">{toast}</div>}
      </div>
    </Ctx.Provider>
  );
}
