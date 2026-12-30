import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';
import { load, save, newId } from './storage.js';
import { sanitizeProduct, SCHEMA_VERSION } from './product.js';

export const cloudConfigured = /^https:\/\//.test(SUPABASE_URL) && SUPABASE_KEY.length > 20;

let clientPromise = null;
function client() {
  if (!cloudConfigured) return Promise.reject(new Error('Supabase non configurato'));
  clientPromise ||= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  clientPromise.catch(() => { clientPromise = null; });
  return clientPromise;
}

// -------------------------------------------------------------- Lettura
export async function fetchCommunityProducts() {
  const db = await client();
  const { data, error } = await db.from('products').select('id, product_data')
    .eq('product_data->>schemaVersion', String(SCHEMA_VERSION)).order('created_at', { ascending: false }).limit(500);
  if (error) throw error;
  return data.map(r => sanitizeProduct({ ...r.product_data, id: r.id, source: 'community' })).filter(Boolean);
}

export async function fetchReviews(productId) {
  const db = await client();
  const { data, error } = await db.from('reviews').select('id, user_name, pet_info, rating, comment, created_at')
    .eq('product_id', productId).order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  return data.map(r => ({ id: r.id, userName: r.user_name, petInfo: r.pet_info || '', rating: Math.max(1, Math.min(5, r.rating || 1)), comment: r.comment }));
}

// ------------------------------------------------------------- Scrittura
// Ogni invio passa da una coda sul telefono: se la rete o Supabase non
// rispondono, il messaggio resta salvato e riparte da solo.
const readQueue = () => { const q = load('outbox', []); return Array.isArray(q) ? q : []; };
export const pendingCount = () => readQueue().filter(i => i.table !== 'events').length;
let lastError = null;
export const getLastError = () => lastError;

const remove = id => save('outbox', readQueue().filter(i => i.id !== id));

let flushing = null;
export function flushOutbox() {
  if (!cloudConfigured) return Promise.resolve();
  flushing ||= (async () => {
    try {
      const db = await client();
      const tried = new Set();
      for (;;) {
        const item = readQueue().find(i => !tried.has(i.id));
        if (!item) break;
        tried.add(item.id);
        const { error } = await db.from(item.table).insert(item.row);
        // 23505: la riga c'è già (prodotto inserito nel frattempo da un altro)
        if (!error || error.code === '23505') { remove(item.id); if (item.table !== 'events') lastError = null; }
        else if (item.table !== 'events') lastError = error.message || 'errore sconosciuto';
      }
    } catch (e) {
      lastError = e.message || 'rete non disponibile';
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}

// Ritorna 'sent' | 'queued' | 'failed' ('failed' = nemmeno salvato sul telefono)
export async function send(table, row) {
  const id = newId();
  let queue = readQueue();
  if (table === 'events') {
    const events = queue.filter(i => i.table === 'events');
    if (events.length >= 100) queue = queue.filter(i => i.id !== events[0].id);
  }
  if (!save('outbox', [...queue, { id, table, row }])) return 'failed';
  if (!cloudConfigured) return 'queued';
  const isQueued = () => readQueue().some(i => i.id === id);
  await flushOutbox();
  if (isQueued()) await flushOutbox(); // aggiunto mentre un altro invio stava finendo
  return isQueued() ? 'queued' : 'sent';
}
