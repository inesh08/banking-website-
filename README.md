# Banking App — Expo + Firebase

A mobile banking app slice that runs in **Expo Go**, backed by **Firebase**
(Auth + Firestore). State is managed with **Zustand**. No Docker, no servers to
run yourself — Firebase is the backend.

## What's included (this slice)

- **Login / Sign up** — Firebase Email/Password auth, with persistent sessions.
- **Dashboard** — greeting, total balance across accounts, quick actions.
- **Accounts** — list your accounts and open new Savings/Current accounts.

Transfer and Deposits tiles are shown as "coming soon" placeholders — they're
out of scope for this first slice.

## Tech

- Expo SDK 56 + Expo Router (file-based navigation)
- Firebase JS SDK 11 (works in Expo Go — no native modules)
- Zustand for client state
- TypeScript

---

## Prerequisites

- Node.js 20+
- The **Expo Go** app on your phone (App Store / Play Store)
- A free **Firebase** account

---

## Setup

### 1. Create a Firebase project

1. Go to <https://console.firebase.google.com> → **Add project**.
2. In the project, open **Build → Authentication → Get started**, and enable
   **Email/Password**.
3. Open **Build → Firestore Database → Create database** (start in *production*
   mode — the security rules in this repo will be applied next).

### 2. Get your web config

In Firebase console: **Project settings (gear) → General → Your apps →**
add a **Web app** (`</>`). Copy the config values.

### 3. Add config to this app

Create a file named `.env` in the project root with your values:

```
EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
EXPO_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abc123
```

> These are **not secrets** — the Firebase web API key is meant to ship in the
> client. Access is controlled by the Firestore **security rules**, not by
> hiding the key.

### 4. Deploy the security rules + indexes

Install the Firebase CLI once (`npm i -g firebase-tools`), then from the
`firebase/` folder:

```bash
cd firebase
firebase login
firebase use --add          # select your project
firebase deploy --only firestore:rules,firestore:indexes
```

The rules (`firebase/firestore.rules`) ensure a user can only read/write their
own profile and accounts, and that **balances can't be changed from the client**
(only a trusted server can — see "Security model" below). The index supports the
accounts query (`ownerId` + `createdAt`).

### 5. Install and run the app

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iOS). The app
opens on your phone.

### 6. Use it

- Tap **Sign up**, create an account, and you'll land on the dashboard.
- Go to the **Accounts** tab and open a Savings or Current account.
- New accounts start at ₹0 balance (see below).

---

## (Optional) Seed demo data with balances

New accounts start at **₹0** because the security rules forbid the client from
setting a balance — that's the correct, safe behaviour. To see non-zero
balances, seed data using the Admin SDK (which runs server-side and bypasses
rules):

1. Firebase console → **Project settings → Service accounts →
   Generate new private key**. Save it as `scripts/service-account.json`.
2. `npm i firebase-admin`
3. `node scripts/seed.mjs`

This creates a demo user (`demo@bank.local` / `Demo@1234`) with two funded
accounts.

---

## Security model (important)

The Firebase web API key is public — that's by design. What actually protects
your data is **Firestore Security Rules** (`firebase/firestore.rules`):

- A user can read/write **only their own** `users/{uid}` profile.
- A user can read **only accounts they own**, and can create an account only
  with `ownerId == their uid` and `balance == 0`.
- **Clients cannot update balances or delete accounts.** In a real bank, balance
  changes must come from trusted server code (a Cloud Function) that validates
  the transaction — never from the device. This slice doesn't implement money
  movement, so balances are set only by the admin seed script.

## Project structure

```
app/                      Expo Router screens
  _layout.tsx             root: auth listener + route protection
  (auth)/login|signup     unauthenticated screens
  (app)/dashboard|accounts authenticated tabs
src/
  lib/        firebase init, theme, formatters
  services/   auth + account Firestore calls
  store/      Zustand stores (auth, accounts)
  components/ Button, Input, AccountCard
  types/      shared TS types
firebase/     security rules + indexes (deploy with firebase CLI)
scripts/      optional admin seed script
```

## Scope & honesty

This is **one working slice**, not a complete bank. It's a real, runnable
foundation you can extend (transfers, deposits, cards) — each of which is
meaningful additional work, and money-movement features in particular need
server-side Cloud Functions to be done safely.
