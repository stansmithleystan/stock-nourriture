// Rappel des courses : Firebase (connexion anonyme, Firestore, Cloud Messaging).
// Le SDK Firebase n'est chargé que si les rappels sont utilisés.
import { firebaseConfig, firebaseReady, functionsRegion, vapidKey } from '../firebase-config.js';

const FLAG = 'stock-notif-v1'; // { on: true } quand les rappels sont activés sur cet appareil
export const HOUR = 9;

export const isOn = () => {
  try { return JSON.parse(localStorage.getItem(FLAG))?.on === true; } catch { return false; }
};
const setOn = (on) => { try { localStorage.setItem(FLAG, JSON.stringify({ on })); } catch { /* ignore */ } };

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

// 'not-configured' | 'ios-install' | 'unsupported' | 'denied' | 'ok'
export function support() {
  if (!firebaseReady) return 'not-configured';
  if (isIOS() && !standalone()) return 'ios-install';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return 'ok';
}

let fb = null;
async function load() {
  if (fb) return fb;
  const [{ initializeApp }, auth, fs, msg, fn] = await Promise.all([
    import('firebase/app'), import('firebase/auth'), import('firebase/firestore'),
    import('firebase/messaging'), import('firebase/functions'),
  ]);
  const app = initializeApp(firebaseConfig);
  const a = auth.getAuth(app);
  if (!a.currentUser) await auth.signInAnonymously(a);
  fb = { app, uid: a.currentUser.uid, auth, fs, db: fs.getFirestore(app), msg, fn };
  return fb;
}

const userDoc = (f) => f.fs.doc(f.db, 'users', f.uid);
const payload = (state) => ({ days: state.days, items: state.items, updatedAt: Date.now() });

async function swReg() {
  const url = `${import.meta.env.BASE_URL}firebase-messaging-sw.js`;
  const reg = await navigator.serviceWorker.register(url, { scope: import.meta.env.BASE_URL });
  await navigator.serviceWorker.ready;
  return reg;
}

// Inscrit cet appareil (stock + adresse de notification) sur le serveur
async function register(state) {
  const f = await load();
  if (!(await f.msg.isSupported())) throw new Error('Ce navigateur ne gère pas les notifications.');
  const token = await f.msg.getToken(f.msg.getMessaging(f.app), { vapidKey, serviceWorkerRegistration: await swReg() });
  if (!token) throw new Error("Impossible d'obtenir l'adresse de notification de cet appareil.");
  await f.fs.setDoc(userDoc(f), {
    ...payload(state), notify: true, hour: HOUR, tokens: f.fs.arrayUnion(token),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }, { merge: true });
}

// À appeler depuis un appui sur un bouton (obligatoire sur iPhone pour demander l'autorisation)
export async function enable(state) {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error(perm === 'denied'
    ? 'Les notifications sont refusées. Autorise-les dans Réglages → Notifications → Mon stock.'
    : 'Tu n\'as pas autorisé les notifications.');
  await register(state);
  setOn(true);
}

export async function disable() {
  setOn(false);
  const f = await load();
  try {
    const m = f.msg.getMessaging(f.app);
    await f.msg.deleteToken(m);
  } catch { /* déjà supprimé */ }
  // On efface aussi le stock envoyé : rien ne reste sur le serveur
  await f.fs.deleteDoc(userDoc(f));
}

// Envoie le stock à jour (le serveur en a besoin pour savoir quoi mettre dans la liste du matin)
// Au premier envoi de la session, l'appareil se réinscrit complètement : si le serveur l'a effacé
// après 3 mois sans ouverture (RGPD), le rappel repart sans rien demander.
let timer = null;
let registered = false;
export function sync(state) {
  if (!isOn() || !firebaseReady) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      if (!registered && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        await register(state);
        registered = true;
        return;
      }
      const f = await load();
      await f.fs.setDoc(userDoc(f), payload(state), { merge: true });
    } catch (e) { console.warn('Rappel des courses : envoi du stock impossible', e); }
  }, 1500);
}

// Demande au serveur d'envoyer tout de suite une notification d'essai
export async function sendTest(state) {
  const f = await load();
  await f.fs.setDoc(userDoc(f), payload(state), { merge: true });
  const call = f.fn.httpsCallable(f.fn.getFunctions(f.app, functionsRegion), 'essaiRappel');
  const r = await call();
  return r.data;
}
