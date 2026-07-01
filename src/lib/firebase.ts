import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  // @ts-ignore — getReactNativePersistence exists in the firebase/auth React
  // Native bundle but is often missing from the public TypeScript definitions.
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Firebase config is read from EXPO_PUBLIC_* env vars so it's available at
 * runtime in the bundle. These are NOT secrets — the Firebase web API key is
 * safe to ship in a client; access is controlled by Firestore Security Rules,
 * not by hiding the key.
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Avoid re-initializing on Fast Refresh.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

/**
 * initializeAuth with AsyncStorage persistence keeps the user logged in across
 * app restarts. If it's already initialized (Fast Refresh), fall back to getAuth.
 */
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch {
  auth = getAuth(app);
}

export { app, auth };
export const db = getFirestore(app);
