// Configuration web du projet Firebase (console Firebase → Paramètres du projet → Vos applications).
// Ces valeurs ne sont pas secrètes : l'accès aux données est protégé par firestore.rules.
// Tant qu'elles sont vides, la section « Rappel des courses » ne s'affiche pas.
export const firebaseConfig = {
  apiKey: 'AIzaSyDp-RJfwGDtGBl0tTPVZS6CBfp0HZ3f4FE',
  authDomain: 'stock-nourriture-f5b0c.firebaseapp.com',
  projectId: 'stock-nourriture-f5b0c',
  storageBucket: 'stock-nourriture-f5b0c.firebasestorage.app',
  messagingSenderId: '936244514885',
  appId: '1:936244514885:web:a9ab9f9b2de240a222932c',
};

// Clé publique VAPID (Cloud Messaging → Configuration Web → Certificats Web Push)
export const vapidKey = 'BERxoDwaQ94N52UlxL2CgZW04_cTfngaCwMfjumshxFA2ZFYtGGsoOWcDI_FkLl1IrQa7DXviSbZ6LfzpZ_E7hk';

// Région des Cloud Functions (doit correspondre à functions/index.js)
export const functionsRegion = 'europe-west1';

export const firebaseReady = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && vapidKey);
