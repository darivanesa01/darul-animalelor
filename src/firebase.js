import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyBpurmeYK4J_lcsa8Z3_MaL58PirviLlsE',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'darul-animalelor.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'darul-animalelor',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'darul-animalelor.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '867638529672',
  appId: env.VITE_FIREBASE_APP_ID || '1:867638529672:web:9f01a9650f53cc4e79593d',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
