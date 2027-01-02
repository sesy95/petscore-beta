export const APP_VERSION = '0.3.0';

// Le chiavi arrivano dalle variabili d'ambiente di Vercel (vedi README).
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || '';

// Affiliazioni: lascia vuoto finché non sono attive. Appena compili un campo
// l'app mostra da sola l'avviso di trasparenza accanto ai link.
export const AFFILIATE = {
  amazonTag: '',
  awinPublisherId: '',
  zooplusMerchantId: '',
  arcaplanetMerchantId: '',
  bauzaarMerchantId: '',
};
