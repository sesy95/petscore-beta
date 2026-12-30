import { APP_VERSION } from '../config.js';
import { load, save, newId } from './storage.js';
import { cloudConfigured, send } from './cloud.js';

// Statistiche anonime: un codice casuale che dura quanto la pagina aperta,
// senza nomi, profili o identificativi del dispositivo.
const sessionId = newId();
export const statsEnabled = () => load('stats', true) !== false;
export const setStatsEnabled = on => save('stats', on);

export function track(name, props = {}) {
  if (!cloudConfigured || !statsEnabled()) return;
  send('events', { session_id: sessionId, name, props, app_version: APP_VERSION }).catch(() => {});
}
