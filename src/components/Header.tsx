import React from 'react';
import { Sparkles, ShieldCheck, LogOut, CheckCircle2, RefreshCw, UserCheck, BookOpen, HelpCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  user: UserProfile | null;
  onSignOut: () => void;
  onOpenThreatModal: () => void;
  onOpenWalkthroughModal: () => void;
  onNewEntry: () => void;
  isSaving: boolean;
  saveError: string | null;
  activeEntriesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onSignOut,
  onOpenThreatModal,
  onOpenWalkthroughModal,
  onNewEntry,
  isSaving,
  saveError,
  activeEntriesCount
}) => {
  return (
    <header id="main-header" className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/50 backdrop-blur-2xl px-4 lg:px-8 py-3.5 flex items-center justify-between transition-all">
      <div className="flex items-center gap-3">
        <button 
          id="brand-home-button"
          onClick={onNewEntry}
          className="flex items-center gap-2.5 group text-left focus:outline-none"
          title="Start a new reflection"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 group-hover:scale-105 transition-transform border border-amber-300/30">
            <Sparkles className="w-5 h-5 fill-slate-950 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-journal text-xl font-semibold tracking-tight text-white drop-shadow-sm">
                Reflect & Synthesize
              </span>
              <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/25 backdrop-blur-md">
                Gemini 3.6 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans-ui">
              Cloud Firestore Private Storage
            </p>
          </div>
        </button>
      </div>

      {/* Sync & Action Center */}
      <div className="flex items-center gap-2 sm:gap-3 font-sans-ui">
        {/* Firestore Sync Indicator */}
        <div id="firestore-sync-indicator" className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.05] border border-white/10 text-slate-300 backdrop-blur-md">
          {isSaving ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>Saving to Cloud...</span>
            </>
          ) : saveError ? (
            <span className="text-rose-400 flex items-center gap-1">
              Save error
            </span>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cloud Firestore Synced ({activeEntriesCount})</span>
            </>
          )}
        </div>

        {/* Security & Threat Model Button */}
        <button
          id="btn-threat-model"
          onClick={onOpenThreatModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 hover:text-white backdrop-blur-md transition-all shadow-sm"
          title="View Threat Summary & OWASP Mitigations"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Threat Model</span>
        </button>

        {/* Testing Walkthrough Guide */}
        <button
          id="btn-walkthrough-guide"
          onClick={onOpenWalkthroughModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 hover:text-white backdrop-blur-md transition-all shadow-sm"
          title="Interactive Test Walkthrough & Validation Guide"
        >
          <HelpCircle className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Test Walkthrough</span>
        </button>

        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-white/10">
            <div className="flex items-center gap-2" title={`Signed in as ${user.email || user.displayName}`}>
              {user.photoURL ? (
                <img
                  id="user-avatar"
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-8 h-8 rounded-full border border-white/20 object-cover shadow-sm"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div id="user-avatar-placeholder" className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center text-xs font-semibold backdrop-blur-md">
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div className="hidden lg:block text-left text-xs">
                <p className="font-medium text-slate-200 truncate max-w-[120px]">
                  {user.displayName || 'Journaler'}
                </p>
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <UserCheck className="w-3 h-3 text-emerald-400" />
                  {user.isAnonymous ? 'Guest User' : 'Google Auth'}
                </p>
              </div>
            </div>

            <button
              id="btn-sign-out"
              onClick={onSignOut}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/[0.08] transition-colors border border-transparent hover:border-white/10"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
};
