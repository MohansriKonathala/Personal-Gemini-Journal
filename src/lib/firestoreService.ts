import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot 
} from 'firebase/firestore';
import { db, sanitizeForFirestore } from './firebase';
import { JournalInteraction } from '../types';

/**
 * Saves or updates a journal interaction entry in Cloud Firestore.
 * Strictly stored under `/users/{userId}/interactions/{interactionId}` to ensure isolation.
 */
export async function saveInteractionToFirestore(interaction: JournalInteraction): Promise<void> {
  if (!interaction.userId || !interaction.id) {
    throw new Error('Missing userId or interactionId for Firestore persistence.');
  }

  const docRef = doc(db, 'users', interaction.userId, 'interactions', interaction.id);
  const sanitized = sanitizeForFirestore(interaction);
  
  await setDoc(docRef, sanitized, { merge: true });
}

/**
 * Fetches all interactions for a specific user, sorted by most recently updated.
 */
export async function fetchUserInteractions(userId: string): Promise<JournalInteraction[]> {
  if (!userId) return [];

  const interactionsRef = collection(db, 'users', userId, 'interactions');
  const q = query(interactionsRef, orderBy('updatedAt', 'desc'));
  
  const snapshot = await getDocs(q);
  const items: JournalInteraction[] = [];
  
  snapshot.forEach((docSnap) => {
    if (docSnap.exists()) {
      items.push(docSnap.data() as JournalInteraction);
    }
  });

  return items;
}

/**
 * Sets up a real-time listener for the user's isolated interactions collection.
 */
export function subscribeToUserInteractions(
  userId: string,
  onUpdate: (items: JournalInteraction[]) => void,
  onError: (err: Error) => void
): () => void {
  if (!userId) {
    onUpdate([]);
    return () => {};
  }

  const interactionsRef = collection(db, 'users', userId, 'interactions');
  const q = query(interactionsRef, orderBy('updatedAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: JournalInteraction[] = [];
      snapshot.forEach((docSnap) => {
        if (docSnap.exists()) {
          items.push(docSnap.data() as JournalInteraction);
        }
      });
      onUpdate(items);
    },
    (error) => {
      console.error('Firestore subscription error:', error);
      onError(error);
    }
  );
}

/**
 * Deletes an interaction from the user's isolated collection.
 */
export async function deleteInteractionFromFirestore(userId: string, interactionId: string): Promise<void> {
  if (!userId || !interactionId) {
    throw new Error('Missing userId or interactionId for deletion.');
  }

  const docRef = doc(db, 'users', userId, 'interactions', interactionId);
  await deleteDoc(docRef);
}
