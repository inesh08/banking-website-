import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

import { auth, db } from '../lib/firebase';
import type { UserProfile } from '../types';

/** Sign up: creates the Firebase Auth user + a Firestore profile document. */
export async function signUp(params: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, params.email, params.password);
  await updateProfile(cred.user, { displayName: `${params.firstName} ${params.lastName}` });

  // Profile doc keyed by uid. Security rules restrict reads/writes to the owner.
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid,
    email: params.email,
    firstName: params.firstName,
    lastName: params.lastName,
    createdAt: serverTimestamp(),
  });

  return cred.user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export function signOut(): Promise<void> {
  return fbSignOut(auth);
}

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
  };
}

/** Map Firebase auth error codes to friendly messages. */
export function authErrorMessage(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
