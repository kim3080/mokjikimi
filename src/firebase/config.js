// C:\Users\User\Dev\mokjikimi\src\firebase\config.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// 브라우저(Vite / CRA / Next.js) 및 Node.js 환경 변수 호환 지원
const getEnvVar = (key) => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key] || process.env[`REACT_APP_${key}`] || process.env[`VITE_${key}`];
  }
  return undefined;
};

const firebaseConfig = {
  apiKey: getEnvVar('FIREBASE_API_KEY') || 'YOUR_FIREBASE_API_KEY',
  authDomain: getEnvVar('FIREBASE_AUTH_DOMAIN') || 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: getEnvVar('FIREBASE_PROJECT_ID') || 'YOUR_PROJECT_ID',
  storageBucket: getEnvVar('FIREBASE_STORAGE_BUCKET') || 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: getEnvVar('FIREBASE_MESSAGING_SENDER_ID') || 'YOUR_MESSAGING_SENDER_ID',
  appId: getEnvVar('FIREBASE_APP_ID') || 'YOUR_APP_ID',
};

// 중복 초기화 방지
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
