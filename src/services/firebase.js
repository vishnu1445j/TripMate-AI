// ============================================
// TripMate AI - Firebase Cloud Data & Auth Service
// ============================================
// Free Tier: Firebase Auth + Cloud Firestore
// Automatically syncs user profile, trips, and expenses to the cloud.
// Gracefully falls back to persistent LocalStorage if offline or demo keys.

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  getDocs,
  deleteDoc,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'tripmate-ai.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'tripmate-ai',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'tripmate-ai.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1234567890:web:abcdef',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || ''
};

// Check if credentials are valid live Firebase credentials
export const isLiveFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'demo-api-key' &&
  !firebaseConfig.apiKey.includes('your_api_key')
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
} catch (err) {
  console.warn('[TripMate Firebase] Initializing in fallback/offline mode:', err.message);
}

// -------------------------------------------------------------
// LOCAL PERSISTENCE HELPERS (Guarantees data is never lost)
// -------------------------------------------------------------
const getLocalData = (key, fallback) => {
  try {
    const raw = localStorage.getItem(`tripmate_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const setLocalData = (key, value) => {
  try {
    localStorage.setItem(`tripmate_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
};

// -------------------------------------------------------------
// AUTHENTICATION FUNCTIONS
// -------------------------------------------------------------

/**
 * Register a new user with Email and Password
 */
export const registerWithEmail = async (name, email, password) => {
  if (isLiveFirebaseConfig && auth) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      if (name) {
        await updateProfile(user, { displayName: name });
      }

      // Create user document in Cloud Firestore
      const userRef = doc(db, 'users', user.uid);
      const profileData = {
        uid: user.uid,
        name: name || user.displayName || email.split('@')[0],
        email: user.email,
        createdAt: serverTimestamp(),
        currency: '₹',
        travelStyle: 'Standard'
      };
      await setDoc(userRef, profileData, { merge: true });

      setLocalData('active_user', profileData);
      return { user: profileData, error: null };
    } catch (err) {
      console.error('Firebase registration error:', err);
      return { user: null, error: err.message };
    }
  }

  // Local-First Fallback
  const fallbackUser = {
    id: `usr_${Date.now()}`,
    uid: `usr_${Date.now()}`,
    name: name || email.split('@')[0],
    email,
    currency: '₹',
    travelStyle: 'Standard',
    memberSince: new Date().toISOString().split('T')[0]
  };
  setLocalData('active_user', fallbackUser);
  return { user: fallbackUser, error: null };
};

/**
 * Sign In with Email and Password
 */
export const loginWithEmail = async (email, password) => {
  if (isLiveFirebaseConfig && auth) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user profile from Cloud Firestore
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      const profileData = snap.exists() ? snap.data() : {
        uid: user.uid,
        name: user.displayName || email.split('@')[0],
        email: user.email,
        currency: '₹',
        travelStyle: 'Standard'
      };

      setLocalData('active_user', profileData);
      return { user: profileData, error: null };
    } catch (err) {
      console.error('Firebase login error:', err);
      return { user: null, error: err.message };
    }
  }

  // Local-First Fallback
  const existing = getLocalData('active_user', null);
  const fallbackUser = existing && existing.email === email ? existing : {
    id: `usr_${Date.now()}`,
    uid: `usr_${Date.now()}`,
    name: email.split('@')[0],
    email,
    currency: '₹',
    travelStyle: 'Standard',
    memberSince: new Date().toISOString().split('T')[0]
  };
  setLocalData('active_user', fallbackUser);
  return { user: fallbackUser, error: null };
};

/**
 * Sign In with Google Popup (Free, 1-click)
 */
export const loginWithGoogle = async () => {
  if (isLiveFirebaseConfig && auth && googleProvider) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const userRef = doc(db, 'users', user.uid);
      const profileData = {
        uid: user.uid,
        name: user.displayName || 'Traveler',
        email: user.email,
        avatar: user.photoURL || null,
        lastLogin: serverTimestamp(),
        currency: '₹',
        travelStyle: 'Standard'
      };
      await setDoc(userRef, profileData, { merge: true });

      setLocalData('active_user', profileData);
      return { user: profileData, error: null };
    } catch (err) {
      console.error('Google Sign-in error:', err);
      return { user: null, error: err.message };
    }
  }

  // Fallback Google mock
  const fallbackUser = {
    id: `google_${Date.now()}`,
    uid: `google_${Date.now()}`,
    name: 'Google Explorer',
    email: 'traveler@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80',
    currency: '₹',
    travelStyle: 'Standard',
    memberSince: new Date().toISOString().split('T')[0]
  };
  setLocalData('active_user', fallbackUser);
  return { user: fallbackUser, error: null };
};

/**
 * Sign Out
 */
export const logoutUser = async () => {
  if (isLiveFirebaseConfig && auth) {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Firebase logout warning:', err);
    }
  }
  localStorage.removeItem('tripmate_active_user');
  return true;
};

/**
 * Subscribe to Auth State Changes
 */
export const subscribeToAuth = (callback) => {
  if (isLiveFirebaseConfig && auth) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          const userData = snap.exists() ? snap.data() : {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
            email: firebaseUser.email,
            avatar: firebaseUser.photoURL,
            currency: '₹',
            travelStyle: 'Standard'
          };
          callback(userData);
        } catch {
          callback({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'Traveler',
            email: firebaseUser.email,
            currency: '₹'
          });
        }
      } else {
        callback(getLocalData('active_user', null));
      }
    });
  }

  // Local fallback auth subscriber
  const localUser = getLocalData('active_user', null);
  callback(localUser);
  return () => {};
};

// -------------------------------------------------------------
// FIRESTORE CLOUD DATA STORAGE (Trips, Expenses & Research)
// -------------------------------------------------------------

/**
 * Save or update a trip to Cloud Firestore
 */
export const cloudSaveTrip = async (userId, trip) => {
  // Always update local cache
  const localTrips = getLocalData('trips', []);
  const idx = localTrips.findIndex(t => t.id === trip.id);
  const updatedLocal = idx >= 0
    ? localTrips.map(t => t.id === trip.id ? trip : t)
    : [trip, ...localTrips];
  setLocalData('trips', updatedLocal);

  if (isLiveFirebaseConfig && db && userId) {
    try {
      const tripRef = doc(db, 'users', userId, 'trips', String(trip.id));
      await setDoc(tripRef, { ...trip, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      console.warn('Cloud trip save error, saved locally:', e);
    }
  }
  return trip;
};

/**
 * Fetch all trips for a user
 */
export const cloudFetchTrips = async (userId, fallbackTrips = []) => {
  const local = getLocalData('trips', null);
  if (isLiveFirebaseConfig && db && userId) {
    try {
      const q = query(collection(db, 'users', userId, 'trips'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const cloudTrips = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setLocalData('trips', cloudTrips);
        return cloudTrips;
      }
    } catch (e) {
      console.warn('Failed to fetch trips from Firestore, using local cache:', e);
    }
  }
  return local || fallbackTrips;
};

/**
 * Delete a trip from Cloud Firestore
 */
export const cloudDeleteTrip = async (userId, tripId) => {
  const localTrips = getLocalData('trips', []).filter(t => t.id !== tripId);
  setLocalData('trips', localTrips);

  if (isLiveFirebaseConfig && db && userId) {
    try {
      await deleteDoc(doc(db, 'users', userId, 'trips', String(tripId)));
    } catch (e) {
      console.warn('Cloud trip delete error:', e);
    }
  }
};

/**
 * Save an expense to Cloud Firestore
 */
export const cloudSaveExpense = async (userId, expense) => {
  const localExpenses = getLocalData('expenses', []);
  const idx = localExpenses.findIndex(e => e.id === expense.id);
  const updatedLocal = idx >= 0
    ? localExpenses.map(e => e.id === expense.id ? expense : e)
    : [expense, ...localExpenses];
  setLocalData('expenses', updatedLocal);

  if (isLiveFirebaseConfig && db && userId) {
    try {
      const expRef = doc(db, 'users', userId, 'expenses', String(expense.id));
      await setDoc(expRef, { ...expense, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      console.warn('Cloud expense save error, saved locally:', e);
    }
  }
  return expense;
};

/**
 * Fetch all expenses for a user
 */
export const cloudFetchExpenses = async (userId, fallbackExpenses = []) => {
  const local = getLocalData('expenses', null);
  if (isLiveFirebaseConfig && db && userId) {
    try {
      const q = query(collection(db, 'users', userId, 'expenses'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const cloudExpenses = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setLocalData('expenses', cloudExpenses);
        return cloudExpenses;
      }
    } catch (e) {
      console.warn('Failed to fetch expenses from Firestore, using local cache:', e);
    }
  }
  return local || fallbackExpenses;
};

/**
 * Delete an expense
 */
export const cloudDeleteExpense = async (userId, expenseId) => {
  const localExpenses = getLocalData('expenses', []).filter(e => e.id !== expenseId);
  setLocalData('expenses', localExpenses);

  if (isLiveFirebaseConfig && db && userId) {
    try {
      await deleteDoc(doc(db, 'users', userId, 'expenses', String(expenseId)));
    } catch (e) {
      console.warn('Cloud expense delete error:', e);
    }
  }
};

/**
 * Save AI Trip Research Plan
 */
export const cloudSaveResearch = async (userId, researchData) => {
  setLocalData('active_research', researchData);

  if (isLiveFirebaseConfig && db && userId) {
    try {
      const resRef = doc(db, 'users', userId, 'research', 'latest');
      await setDoc(resRef, { ...researchData, savedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      console.warn('Cloud research save error:', e);
    }
  }
};

/**
 * Load AI Trip Research Plan
 */
export const cloudFetchResearch = async (userId, fallbackResearch = null) => {
  const local = getLocalData('active_research', null);
  if (isLiveFirebaseConfig && db && userId) {
    try {
      const resRef = doc(db, 'users', userId, 'research', 'latest');
      const snap = await getDoc(resRef);
      if (snap.exists()) {
        const data = snap.data();
        setLocalData('active_research', data);
        return data;
      }
    } catch (e) {
      console.warn('Failed to fetch research from Firestore:', e);
    }
  }
  return local || fallbackResearch;
};
