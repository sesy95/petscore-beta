import { fromOpenPetFoodFacts } from './product.js';

const BASE = 'https://world.openpetfoodfacts.org';
const FIELDS = 'code,product_name,product_name_it,product_name_en,product_name_fr,generic_name,brands,quantity,categories,categories_tags,ingredients_text,ingredients_text_it,nutriments,image_front_url,image_front_small_url';

async function getJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupEan(ean) {
  const data = await getJson(`${BASE}/api/v2/product/${ean}.json?fields=${FIELDS}`);
  if (!data?.product || data.status === 0) return null;
  return fromOpenPetFoodFacts({ ...data.product, code: ean });
}

// Il servizio accetta 10 ricerche al minuto e vieta la ricerca a ogni lettera:
// si cerca solo su richiesta, si ricordano i risultati e ci si ferma prima del limite.
const cache = new Map();
let recent = [];
export async function searchOnline(query) {
  const key = query.trim().toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const now = Date.now();
  recent = recent.filter(t => now - t < 60000);
  if (recent.length >= 8) throw new Error('limit');
  recent.push(now);
  const data = await getJson(`${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(key)}&search_simple=1&action=process&json=1&page_size=20&fields=${FIELDS}`);
  if (!data || !Array.isArray(data.products)) throw new Error('formato');
  const found = data.products.filter(p => p?.code && (p.product_name || p.product_name_it)).map(fromOpenPetFoodFacts).filter(Boolean);
  cache.set(key, found);
  return found;
}
