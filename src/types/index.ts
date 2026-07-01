/** Firestore document shapes used by the app. */

export type AccountType = 'SAVINGS' | 'CURRENT';

export interface UserProfile {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: number;
}

export interface Account {
  id: string;
  ownerId: string;
  accountNumber: string;
  type: AccountType;
  balance: number; // rupees
  currency: string;
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
  createdAt: number;
}
