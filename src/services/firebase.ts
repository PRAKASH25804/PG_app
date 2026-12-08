import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseError, getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBhn5W5llrz2VoWBl_8fj5cldNUzg7gdyM',
  authDomain: 'pg-app-aa650.firebaseapp.com',
  projectId: 'pg-app-aa650',
  storageBucket: 'pg-app-aa650.firebasestorage.app',
  messagingSenderId: '855251100056',
  appId: '1:855251100056:web:9d12d298cf6c2243010bed',
  measurementId: 'G-1P9HL34YQ7',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function initializeFirebaseAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'auth/already-initialized') {
      return getAuth(app);
    }
    throw error;
  }
}

export const auth = initializeFirebaseAuth();
export const firestore = getFirestore(app);

export function getFirebaseErrorCode(error: unknown): string | null {
  return error instanceof FirebaseError ? error.code : null;
}

export function getFirebaseErrorMessage(error: unknown): string {
  const code = getFirebaseErrorCode(error);
  if (code === 'auth/operation-not-allowed') {
    return 'Email/password sign-in is disabled. Enable it in Firebase Authentication settings.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Incorrect email or password.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account found with this email. Please create an account first.';
  }
  if (code === 'auth/weak-password') {
    return 'Choose a stronger password with at least 6 characters.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Could not reach Firebase. Check your internet connection and try again.';
  }
  if (error instanceof Error) return error.message;
  return 'Firebase request failed. Please try again.';
}
