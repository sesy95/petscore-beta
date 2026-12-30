import { APP_VERSION } from '../config.js';
import { send } from './cloud.js';

// Ciò che alleghiamo a un feedback: il profilo senza il nome del pet, e il voto dato.
export function feedbackContext(product, pet, evaluation) {
  return {
    ...(pet && { pet: { species: pet.species, breed: pet.breed, ageMonths: pet.ageMonths, weightKg: pet.weightKg, sterilized: pet.sterilized, bodyCondition: pet.bodyCondition, allergies: pet.allergies, needs: pet.needs } }),
    ...(product && { product: { ean: product.ean, source: product.source, species: product.species, format: product.format, analytical: product.analytical } }),
    ...(evaluation && { result: { score: evaluation.score, verdict: evaluation.verdict, data: evaluation.quality.level, alerts: evaluation.alerts.map(a => a.title.split(pet.name).join('[pet]')).slice(0, 12) } }),
  };
}

export const sendFeedback = ({ type, message, name = '', product, pet, evaluation }) => send('beta_feedback', {
  tester_name: name.trim() || null, feedback_type: type, message: message.trim() || '(senza commento)',
  product_id: product?.id || null, product_name: product?.name || null,
  context: product ? feedbackContext(product, pet, evaluation) : null, app_version: APP_VERSION,
});

export const resultMessage = r => ({
  sent: 'Ricevuto, grazie!',
  queued: 'Salvato sul telefono: partirà appena possibile',
  failed: 'Non siamo riusciti a salvarlo: riprova',
}[r]);
