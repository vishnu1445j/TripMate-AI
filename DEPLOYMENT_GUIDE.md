# 🚀 Publishing TripMate AI & Cloud User Data Setup

TripMate AI is configured for **100% Free Tier Cloud Storage & Hosting** using **Firebase** (Google Cloud) with zero ongoing server costs.

---

## 🌟 What is Built & Configured

1. **User Authentication**:
   - Email & Password registration/login with error alerts.
   - 1-Click Google Sign-In (`loginGoogle`).
   - Persistent user sessions across page reloads.

2. **Cloud Database (Cloud Firestore)**:
   - User profile stored under `users/{uid}`.
   - User trips saved and synced under `users/{uid}/trips/{tripId}`.
   - User expenses saved and synced under `users/{uid}/expenses/{expenseId}`.
   - Real-time research plan synchronization under `users/{uid}/research/latest`.
   - **Local-First Fallback**: If offline or before entering credentials, data automatically persists in the browser without losing any user actions.

3. **Production Hosting Config**:
   - `firebase.json` configured with SPA rewrites for `/dist`.
   - `firestore.rules` prepared for secure user data isolation.
   - `vercel.json` configured as a free alternative.
   - Deploy scripts in `package.json`: `npm run deploy` and `npm run deploy:vercel`.

---

## Step 1: Create your Free Firebase Project (2 Minutes)

1. Open the [Firebase Console](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **"Add project"**, name it (e.g. `tripmate-ai`), and click **Continue** (Google Analytics can be enabled or disabled).
3. Click **"Create project"**.

---

## Step 2: Enable Free Authentication & Firestore

1. **Enable Authentication**:
   - In the left sidebar, click **Build > Authentication > Get Started**.
   - Under Sign-in method, enable **Email/Password** and **Google**.
2. **Enable Cloud Firestore**:
   - In the left sidebar, click **Build > Firestore Database > Create Database**.
   - Choose a location near you (e.g., `asia-south1` for India or `us-central1`).
   - Select **Start in test mode** (or production mode; `firestore.rules` is already provided in the repository).

---

## Step 3: Connect your Credentials to TripMate AI

1. In Firebase Console, click the ⚙️ **Project settings** icon (top left).
2. Scroll to "Your apps" and click the **Web icon `</>`**.
3. Register app name (e.g. `TripMate Web`) and copy the `firebaseConfig` keys.
4. Open `.env` in the `tripmate AI` folder and paste your keys:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=tripmate-ai.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tripmate-ai
VITE_FIREBASE_STORAGE_BUCKET=tripmate-ai.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:...
```

---

## Step 4: Publish Online for Free!

Run the following command in PowerShell:

```bash
# 1. Login to Firebase CLI
npx -y firebase-tools@latest login

# 2. Build and Deploy directly to Firebase Hosting
npm run deploy
```

Once finished, Firebase will provide your free public URL:
`https://tripmate-ai.web.app`

### Alternative: 1-Click Deploy on Vercel (100% Free)
```bash
npm run deploy:vercel
```
