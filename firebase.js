// FILE: firebase.js
// Firebase Firestore integration
// Replace config values with your own from Firebase Console

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'YOUR_AUTH_DOMAIN',
  projectId: process.env.FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'YOUR_STORAGE_BUCKET',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
  appId: process.env.FIREBASE_APP_ID || 'YOUR_APP_ID',
};

let db = null;

function getDB() {
  if (!db) {
    try {
      const app = initializeApp(firebaseConfig);
      db = getFirestore(app);
    } catch (err) {
      console.warn('Firebase not configured — using in-memory store');
      return null;
    }
  }
  return db;
}

// Save layout to Firestore
async function saveLayoutFirestore(userId, layout) {
  const firestore = getDB();
  if (!firestore) return null;

  const ref = doc(firestore, 'layouts', userId);
  const data = { userId, layout, savedAt: new Date(), itemCount: layout.length };
  await setDoc(ref, data);
  return data;
}

// Get layout from Firestore
async function getLayoutFirestore(userId) {
  const firestore = getDB();
  if (!firestore) return null;

  const ref = doc(firestore, 'layouts', userId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

// Get all products from Firestore (optional)
async function getProductsFirestore() {
  const firestore = getDB();
  if (!firestore) return null;

  const snap = await getDocs(collection(firestore, 'products'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

module.exports = { getDB, saveLayoutFirestore, getLayoutFirestore, getProductsFirestore };
