import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User,
  Auth
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  Firestore 
} from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0049113130",
  appId: "1:173446051426:web:3fb57c4c03edc608f8833b",
  apiKey: "AIzaSyBHDvzoTKHiOAPEXiru7fDd5z2EO2k_e_8",
  authDomain: "gen-lang-client-0049113130.firebaseapp.com",
  storageBucket: "gen-lang-client-0049113130.firebasestorage.app",
  messagingSenderId: "173446051426"
};

// Initialize Firebase safely (for SSR compatibility, run client-side only)
let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

export function initFirebaseClient() {
  if (typeof window !== 'undefined') {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApp();
    }
    auth = getAuth(app);
    db = getFirestore(app);
  }
}

// In-memory token store as requested by workspace skill
let cachedAccessToken: string | null = null;
let provider: GoogleAuthProvider | null = null;

export function getProvider(): GoogleAuthProvider {
  if (!provider) {
    provider = new GoogleAuthProvider();
    // Scope required for sending email digests
    provider.addScope('https://www.googleapis.com/auth/gmail.send');
  }
  return provider;
}

export async function loginWithGoogle(): Promise<{ user: User; token: string } | null> {
  if (typeof window === 'undefined') return null;
  if (!auth) initFirebaseClient();
  if (!auth) return null;
  
  try {
    const prov = getProvider();
    const result = await signInWithPopup(auth, prov);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('دریافت توکن دسترسی گوگل با خطا مواجه شد');
    }
    cachedAccessToken = credential.accessToken;
    return {
      user: result.user,
      token: cachedAccessToken
    };
  } catch (error) {
    console.error('Firebase sign-in error:', error);
    throw error;
  }
}

export async function logoutClient() {
  if (typeof window === 'undefined') return;
  if (auth) {
    await signOut(auth);
  }
  cachedAccessToken = null;
}

export function subscribeToAuth(
  onChanged: (user: User | null, token: string | null) => void
): () => void {
  if (typeof window === 'undefined' || !auth) {
    return () => { return; };
  }

  return onAuthStateChanged(auth, (user) => {
    if (user) {
      // Return cached token if already logged in this session
      onChanged(user, cachedAccessToken);
    } else {
      cachedAccessToken = null;
      onChanged(null, null);
    }
  });
}

export interface FavoriteItem {
  id: string;
  userId: string;
  city: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface HistoryItem {
  id: string;
  userId: string;
  query: string;
  answer: string;
  timestamp: { seconds: number; nanoseconds: number } | null;
}

// Firestore operations
export async function saveUserToDb(user: User) {
  if (typeof window === 'undefined' || !db) return;
  const userRef = doc(db, 'users', user.uid);
  await setDoc(userRef, {
    userId: user.uid,
    email: user.email,
    displayName: user.displayName,
    createdAt: new Date()
  }, { merge: true });
}

export async function saveFavoriteHorizon(
  userId: string, 
  city: string, 
  lat: number, 
  lng: number, 
  timezone: string
) {
  if (typeof window === 'undefined' || !db) return;
  const colRef = collection(db, 'favorites');
  await addDoc(colRef, {
    userId,
    city,
    lat,
    lng,
    timezone,
    createdAt: new Date()
  });
}

export async function getFavoriteHorizons(userId: string): Promise<FavoriteItem[]> {
  if (typeof window === 'undefined' || !db) return [];
  const colRef = collection(db, 'favorites');
  const q = query(colRef, where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data['userId'] || '',
      city: data['city'] || '',
      lat: Number(data['lat'] || 0),
      lng: Number(data['lng'] || 0),
      timezone: data['timezone'] || ''
    };
  });
}

export async function deleteFavoriteHorizon(favId: string) {
  if (typeof window === 'undefined' || !db) return;
  const docRef = doc(db, 'favorites', favId);
  await deleteDoc(docRef);
}

export async function saveSearchHistory(userId: string, queryText: string, answer: string) {
  if (typeof window === 'undefined' || !db) return;
  const colRef = collection(db, 'search_history');
  await addDoc(colRef, {
    userId,
    query: queryText,
    answer,
    timestamp: new Date()
  });
}

export async function getSearchHistory(userId: string): Promise<HistoryItem[]> {
  if (typeof window === 'undefined' || !db) return [];
  const colRef = collection(db, 'search_history');
  const q = query(colRef, where('userId', '==', userId));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data['userId'] || '',
      query: data['query'] || '',
      answer: data['answer'] || '',
      timestamp: (data['timestamp'] || null) as { seconds: number; nanoseconds: number } | null
    };
  });
  return items.sort((a, b) => {
    const secA = a.timestamp?.seconds ?? 0;
    const secB = b.timestamp?.seconds ?? 0;
    return secB - secA;
  });
}
