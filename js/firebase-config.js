/**
 * ============================================================================
 * E-Pliances x E-Bulsa — Shared Firebase Configuration (Modular CDN v10)
 * ============================================================================
 *
 * SETUP INSTRUCTIONS (Connect E-Pliances to your live E-Bulsa Firebase project):
 * 1. Open Firebase Console (https://console.firebase.google.com/) and select
 *    the EXACT same Firebase project used by your E-Bulsa e-wallet web app.
 * 2. Go to Project Settings > General > Your apps > Web app (</>) and copy
 *    your firebaseConfig object below.
 * 3. Ensure Email/Password Authentication is enabled in Authentication > Sign-in method.
 * 4. Ensure Cloud Firestore is enabled with these shared collections:
 *      - users/{uid}        : { firstName, middleName, lastName, age, phone,
 *                               ebulsaCardNumber, balance, loyaltyTier,
 *                               annualSpend, availablePoints, pendingPoints, kycVerified }
 *      - transactions/{txId}: { type, senderUid, receiverUid, merchantName,
 *                               amount, pointsEarned, status, createdAt }
 *      - orders/{orderId}   : { uid, items, subtotal, discountFromPoints,
 *                               totalPaid, paymentMethod, pointsEarned,
 *                               status, createdAt }
 * 5. Recommended Firestore Security Rules for cross-app sync:
 *      - users/{uid}: allow read, write if request.auth.uid == uid;
 *      - orders/{orderId}: allow read, create, update if request.auth.uid == resource.data.uid
 *                          || request.auth.uid == request.resource.data.uid;
 *      - transactions/{txId}: allow read if request.auth.uid == resource.data.senderUid
 *                             || request.auth.uid == resource.data.receiverUid;
 *                             allow create if request.auth.uid == request.resource.data.senderUid;
 * 6. Once real Firebase keys are pasted below, E-Pliances automatically disables
 *    the "Demo Guest Mode" fallback and syncs strictly with live Firebase Auth
 *    and Cloud Firestore in real time.
 * ============================================================================
 */

import {
  initializeApp,
  getApps,
  getApp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

/**
 * Replace these placeholder values with your shared E-Bulsa Firebase project keys.
 */
export const firebaseConfig = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_FIREBASE_APP_ID'
};

/**
 * Detects whether real Firebase credentials have been entered.
 * Demo Guest Mode fallback is ONLY rendered and permitted when this returns false.
 */
export function isFirebaseConfigured() {
  const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
  return required.every((key) => {
    const val = String(firebaseConfig[key] || '').trim();
    return Boolean(val) && !val.startsWith('YOUR_') && !val.includes('YOUR_PROJECT_ID');
  });
}

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured()) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export {
  app,
  auth,
  db,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  runTransaction,
  serverTimestamp
};
