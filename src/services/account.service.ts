import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';

import { db } from '../lib/firebase';
import type { Account, AccountType } from '../types';

/** Fetch all accounts owned by the current user. */
export async function fetchAccounts(uid: string): Promise<Account[]> {
  const q = query(
    collection(db, 'accounts'),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ownerId: data.ownerId,
      accountNumber: data.accountNumber,
      type: data.type,
      balance: data.balance,
      currency: data.currency ?? 'INR',
      status: data.status ?? 'ACTIVE',
      createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
    };
  });
}

/** Open a new account with a generated number and zero balance. */
export async function openAccount(uid: string, type: AccountType): Promise<void> {
  const accountNumber = `50100${Math.floor(100000 + Math.random() * 900000)}`;
  await addDoc(collection(db, 'accounts'), {
    ownerId: uid,
    accountNumber,
    type,
    balance: 0,
    currency: 'INR',
    status: 'ACTIVE',
    createdAt: serverTimestamp(),
  });
}
