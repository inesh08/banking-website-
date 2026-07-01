/**
 * Optional seed script — creates a demo user + two accounts with balances.
 * Uses the Firebase ADMIN SDK, which bypasses security rules (server-side),
 * so it CAN set non-zero balances (clients cannot).
 *
 * Setup:
 *   1. Firebase console → Project settings → Service accounts →
 *      "Generate new private key". Save as scripts/service-account.json.
 *   2. npm i firebase-admin   (in this scripts folder or root)
 *   3. node scripts/seed.mjs
 */
import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const serviceAccount = JSON.parse(readFileSync('./scripts/service-account.json', 'utf8'));
initializeApp({ credential: cert(serviceAccount) });

const auth = getAuth();
const db = getFirestore();

const DEMO_EMAIL = 'demo@bank.local';
const DEMO_PASSWORD = 'Demo@1234';

async function main() {
  // Create (or fetch) the demo auth user.
  let user;
  try {
    user = await auth.createUser({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    console.log('Created demo user:', DEMO_EMAIL);
  } catch (e) {
    if (e.code === 'auth/email-already-exists') {
      user = await auth.getUserByEmail(DEMO_EMAIL);
      console.log('Demo user already exists:', DEMO_EMAIL);
    } else {
      throw e;
    }
  }

  // Profile.
  await db.collection('users').doc(user.uid).set({
    uid: user.uid,
    email: DEMO_EMAIL,
    firstName: 'Demo',
    lastName: 'User',
    createdAt: FieldValue.serverTimestamp(),
  });

  // Two accounts with balances (admin bypasses the balance==0 rule).
  const accounts = [
    { accountNumber: '50100100001', type: 'SAVINGS', balance: 25000 },
    { accountNumber: '50100100002', type: 'CURRENT', balance: 8500 },
  ];
  for (const acc of accounts) {
    await db.collection('accounts').add({
      ownerId: user.uid,
      currency: 'INR',
      status: 'ACTIVE',
      createdAt: FieldValue.serverTimestamp(),
      ...acc,
    });
  }

  console.log(`Seeded ${accounts.length} accounts.`);
  console.log(`\nLog in with:\n  email: ${DEMO_EMAIL}\n  password: ${DEMO_PASSWORD}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
