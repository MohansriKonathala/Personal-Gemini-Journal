/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, mapFirebaseUser, logOut } from './lib/firebase';
import { 
  saveInteractionToFirestore, 
  deleteInteractionFromFirestore, 
  subscribeToUserInteractions 
} from './lib/firestoreService';
import { JournalInteraction, UserProfile, JournalMode, JournalMood } from './types';
import { Header } from './components/Header';
import { AuthScreen } from './components/AuthScreen';
import { EntryHistorySidebar } from './components/EntryHistorySidebar';
import { JournalWorkspace } from './components/JournalWorkspace';
import { ThreatSummaryModal } from './components/ThreatSummaryModal';
import { TestingWalkthroughModal } from './components/TestingWalkthroughModal';
import { Menu, Sparkles, Loader2 } from 'lucide-react';

const createDefaultEntry = (userId: string): JournalInteraction => {
  const timestamp = Date.now();
  return {
    id: `entry-${timestamp}-${Math.random().toString(36).substring(2, 7)}`,
    userId,
    title: 'New Reflection',
    mode: 'reflection',
    initialPrompt: '',
    turns: [],
    tags: ['Mindful'],
    mood: 'insightful',
    createdAt: timestamp,
    updatedAt: timestamp
  };
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [entries, setEntries] = useState<JournalInteraction[]>([]);
  const [activeEntry, setActiveEntry] = useState<JournalInteraction | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Modals & Navigation state
  const [isThreatModalOpen, setIsThreatModalOpen] = useState<boolean>(false);
  const [isWalkthroughModalOpen, setIsWalkthroughModalOpen] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  // 1. Listen to Firebase Authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const mapped = mapFirebaseUser(firebaseUser);
      setUser(mapped);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Subscription to user-isolated Firestore entries
  useEffect(() => {
    if (!user) {
      setEntries([]);
      setActiveEntry(null);
      return;
    }

    const unsubscribe = subscribeToUserInteractions(
      user.uid,
      (fetchedEntries) => {
        setEntries(fetchedEntries);
        
        // If no entry is currently selected or existing activeEntry is not in list, select the latest
        setActiveEntry((prev) => {
          if (!prev) {
            return fetchedEntries.length > 0 ? fetchedEntries[0] : createDefaultEntry(user.uid);
          }
          const found = fetchedEntries.find(e => e.id === prev.id);
          return found || (fetchedEntries.length > 0 ? fetchedEntries[0] : createDefaultEntry(user.uid));
        });
      },
      (error) => {
        console.error('Failed to subscribe to user Firestore entries:', error);
        setSaveError('Could not sync with Firestore database. Please verify security rules.');
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Handle saving to Firestore with error recovery
  const handleSaveToFirestore = useCallback(async (entryToSave: JournalInteraction) => {
    if (!user) return;
    try {
      setIsSaving(true);
      setSaveError(null);
      await saveInteractionToFirestore({
        ...entryToSave,
        userId: user.uid,
        updatedAt: Date.now()
      });
    } catch (err: any) {
      console.error('Firestore save failed:', err);
      setSaveError(err?.message || 'Failed to save entry to Cloud Firestore.');
    } finally {
      setIsSaving(false);
    }
  }, [user]);

  // Handle entry deletion
  const handleDeleteEntry = async (entryId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!user) return;

    try {
      await deleteInteractionFromFirestore(user.uid, entryId);
      setEntries(prev => prev.filter(item => item.id !== entryId));

      if (activeEntry?.id === entryId) {
        const remaining = entries.filter(item => item.id !== entryId);
        setActiveEntry(remaining.length > 0 ? remaining[0] : createDefaultEntry(user.uid));
      }
    } catch (err: any) {
      console.error('Failed to delete interaction:', err);
      setSaveError('Could not delete interaction.');
    }
  };

  // Handle creating a new entry
  const handleNewEntry = () => {
    if (!user) return;
    const newEntry = createDefaultEntry(user.uid);
    setActiveEntry(newEntry);
    setIsMobileDrawerOpen(false);
  };

  // Sign out
  const handleSignOut = async () => {
    await logOut();
    setUser(null);
    setEntries([]);
    setActiveEntry(null);
  };

  // Loading state
  if (authLoading) {
    return (
      <div id="app-loading-screen" className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-200 space-y-4 relative overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="w-14 h-14 rounded-2xl glass-panel-elevated flex items-center justify-center text-amber-400 z-10">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <p className="text-sm font-sans-ui text-slate-300 font-medium z-10">
          Initializing Secure Session & Firebase Vault...
        </p>
      </div>
    );
  }

  return (
    <div id="app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-x-hidden selection:bg-amber-500/30 selection:text-amber-200">
      {/* Background Frosted Glass Ambient Mesh Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[550px] h-[550px] bg-amber-600/10 rounded-full blur-[130px]" />
        <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] bg-teal-600/10 rounded-full blur-[140px]" />
      </div>

      {/* Universal Navigation Header */}
      <Header
        user={user}
        onSignOut={handleSignOut}
        onOpenThreatModal={() => setIsThreatModalOpen(true)}
        onOpenWalkthroughModal={() => setIsWalkthroughModalOpen(true)}
        onNewEntry={handleNewEntry}
        isSaving={isSaving}
        saveError={saveError}
        activeEntriesCount={entries.length}
      />

      {/* Main View Container */}
      {!user ? (
        <AuthScreen
          onSignInSuccess={() => {}}
          onOpenThreatModal={() => setIsThreatModalOpen(true)}
          onOpenWalkthroughModal={() => setIsWalkthroughModalOpen(true)}
        />
      ) : (
        <div id="authenticated-dashboard" className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-10">
          {/* Mobile Toggle Button */}
          <button
            id="btn-toggle-mobile-sidebar"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="md:hidden fixed bottom-5 left-5 z-20 p-3.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-2xl shadow-amber-500/30 flex items-center justify-center font-bold border border-amber-300/40 active:scale-95 transition-transform"
            title="Open Journal History"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* History Sidebar */}
          <EntryHistorySidebar
            entries={entries}
            activeEntryId={activeEntry?.id || null}
            onSelectEntry={(entry) => setActiveEntry(entry)}
            onNewEntry={handleNewEntry}
            onDeleteEntry={handleDeleteEntry}
            isOpenMobile={isMobileDrawerOpen}
            onCloseMobile={() => setIsMobileDrawerOpen(false)}
          />

          {/* Active Workspace */}
          {activeEntry ? (
            <JournalWorkspace
              key={activeEntry.id}
              entry={activeEntry}
              user={user}
              onUpdateEntry={(updated) => setActiveEntry(updated)}
              onSaveToFirestore={handleSaveToFirestore}
              onDeleteEntry={(id) => handleDeleteEntry(id)}
              isSaving={isSaving}
              saveError={saveError}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-14 h-14 rounded-2xl glass-panel-elevated flex items-center justify-center text-amber-400 mb-4">
                <Sparkles className="w-7 h-7 text-amber-400" />
              </div>
              <h3 className="text-xl font-serif-journal font-semibold text-slate-100">
                No Reflection Selected
              </h3>
              <p className="text-xs text-slate-400 mt-1 mb-5 max-w-sm">
                Choose a reflection from your history or create a new journal entry to begin.
              </p>
              <button
                onClick={handleNewEntry}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95"
              >
                Create New Entry
              </button>
            </div>
          )}
        </div>
      )}

      {/* Threat Summary Table Modal */}
      <ThreatSummaryModal
        isOpen={isThreatModalOpen}
        onClose={() => setIsThreatModalOpen(false)}
      />

      {/* Functional Stability & Test Walkthrough Modal */}
      <TestingWalkthroughModal
        isOpen={isWalkthroughModalOpen}
        onClose={() => setIsWalkthroughModalOpen(false)}
      />
    </div>
  );
}
