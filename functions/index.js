// Rappel des courses : chaque matin à 9 h (heure de Paris), une notification avec les produits sous 20 %.
// stock.js est une copie de src/lib/stock.js, faite automatiquement au déploiement (voir firebase.json) :
// le serveur calcule le stock exactement comme l'appli.
process.env.TZ = 'Europe/Paris';

import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { levelTxt, shoppingList } from './stock.js';

initializeApp();
setGlobalOptions({ region: 'europe-west1', maxInstances: 2 });
const db = getFirestore();

// Texte de la notification
function message(items) {
  const list = shoppingList(items || []);
  if (!list.length) return null;
  const lines = list.slice(0, 8).map(({ it, lv }) => `• ${it.name} (${levelTxt(lv)})`);
  if (list.length > 8) lines.push(`… et ${list.length - 8} autre${list.length - 8 > 1 ? 's' : ''}`);
  const n = list.length;
  return {
    title: `🛒 ${n} produit${n > 1 ? 's' : ''} à racheter`,
    body: lines.join('\n'),
  };
}

// Envoie à tous les appareils de l'utilisateur et retire ceux qui ne répondent plus
async function send(ref, tokens, msg) {
  if (!tokens?.length) return 0;
  const res = await getMessaging().sendEachForMulticast({
    tokens,
    data: { title: msg.title, body: msg.body, url: './#courses' },
    webpush: { headers: { Urgency: 'high', TTL: String(12 * 3600) } },
  });
  const dead = res.responses
    .map((r, i) => (!r.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(r.error?.code || '') ? tokens[i] : null))
    .filter(Boolean);
  if (dead.length) await ref.update({ tokens: FieldValue.arrayRemove(...dead) });
  return res.successCount;
}

export const rappelCourses = onSchedule({ schedule: '0 9 * * *', timeZone: 'Europe/Paris' }, async () => {
  const snap = await db.collection('users').where('notify', '==', true).get();
  let sent = 0;
  for (const doc of snap.docs) {
    const u = doc.data();
    const msg = message(u.items);
    if (!msg) continue; // rien à racheter : pas de notification
    try { sent += await send(doc.ref, u.tokens, msg); } catch (e) { logger.error('Envoi impossible', doc.id, e); }
  }
  logger.info(`Rappel des courses : ${sent} notification(s) envoyée(s) pour ${snap.size} utilisateur(s).`);
});

// RGPD : un appareil qui n'a pas ouvert l'appli depuis 3 mois voit son stock effacé du serveur.
// (L'appli met à jour updatedAt à chaque ouverture ; si elle revient plus tard, elle se réinscrit seule.)
const INACTIF_JOURS = 90;
export const purgeInactifs = onSchedule({ schedule: '0 4 * * *', timeZone: 'Europe/Paris' }, async () => {
  const limite = Date.now() - INACTIF_JOURS * 24 * 3600 * 1000;
  const snap = await db.collection('users').where('updatedAt', '<', limite).get();
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = db.batch();
    snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  logger.info(`Nettoyage : ${snap.size} appareil(s) inactif(s) depuis ${INACTIF_JOURS} jours effacé(s).`);
});

// Bouton « M'envoyer un essai » de l'appli
export const essaiRappel = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Connexion requise.');
  const ref = db.collection('users').doc(req.auth.uid);
  const u = (await ref.get()).data();
  if (!u) throw new HttpsError('not-found', 'Rappel non activé.');
  const msg = message(u.items) || { title: '✅ Rien à racheter', body: 'Tous tes produits sont au-dessus de 20 %. Le rappel est bien en place.' };
  return { sent: await send(ref, u.tokens, msg) };
});
