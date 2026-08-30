import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInAnonymously, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import firebaseConfigData from '../../firebase-applet-config.json';
import { UserProfile } from '../types';

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId,
};

// Initialize Firebase App singleton
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Firestore, specifying the dedicated database ID if provided
const firestoreDbId = (firebaseConfigData as Record<string, string>).firestoreDatabaseId;
export const db: Firestore = firestoreDbId 
  ? getFirestore(app, firestoreDbId) 
  : getFirestore(app);

// Map Firebase user object to clean UserProfile
export const mapFirebaseUser = (user: FirebaseUser | null): UserProfile | null => {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || (user.isAnonymous ? 'Guest User' : 'Anonymous Explorer'),
    photoURL: user.photoURL,
    isAnonymous: user.isAnonymous
  };
};

// Authentication Methods
export const signInWithGoogle = async (): Promise<UserProfile> => {
  const result = await signInWithPopup(auth, googleProvider);
  const mapped = mapFirebaseUser(result.user);
  if (!mapped) throw new Error('Failed to retrieve user profile after sign-in.');
  return mapped;
};

export const signInAsGuest = async (): Promise<UserProfile> => {
  const result = await signInAnonymously(auth);
  const mapped = mapFirebaseUser(result.user);
  if (!mapped) throw new Error('Failed to create guest session.');
  return mapped;
};

export const logOut = async (): Promise<void> => {
  await signOut(auth);
};

// Utility to sanitize data and remove all `undefined` values before saving to Firestore
export const sanitizeForFirestore = <T>(obj: T): T => {
  return JSON.parse(
    JSON.stringify(obj, (_, value) => (value === undefined ? null : value))
  );
};
