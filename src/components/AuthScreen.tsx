import React, { useState } from 'react';
import { Sparkles, Shield, Lock, Brain, Compass, BookOpen, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { signInWithGoogle, signInAsGuest } from '../lib/firebase';

interface AuthScreenProps {
  onSignInSuccess: () => void;
  onOpenThreatModal: () => void;
  onOpenWalkthroughModal: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onSignInSuccess,
  onOpenThreatModal,
  onOpenWalkthroughModal
}) => {
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setAuthError(null);
      await signInWithGoogle();
      onSignInSuccess();
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
      setAuthError(err?.message || 'Google Sign-in was canceled or failed. You can also try Guest mode.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    try {
      setLoading(true);
      setAuthError(null);
      await signInAsGuest();
      onSignInSuccess();
    } catch (err: any) {
      console.error('Guest Sign-in failed:', err);
      setAuthError(err?.message || 'Guest Sign-in failed. Please check network connectivity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-landing-page" className="min-h-[calc(100vh-65px)] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl w-full mx-auto text-center space-y-8 relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/12 text-amber-300 text-xs font-semibold tracking-wide backdrop-blur-xl shadow-lg">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Powered by Gemini 3.6 Flash & Cloud Firestore</span>
        </div>

        {/* Hero Title & Subheading */}
        <div className="space-y-4">
          <h1 className="font-serif-journal text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight drop-shadow-md">
            A Mindful Studio for <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 bg-clip-text text-transparent italic font-serif">
              Deep Reflection & Synthesis
            </span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto font-sans-ui font-normal leading-relaxed">
            Converse through multi-turn journal dialogues, explore brainstorming perspectives, and generate structured executive digests. Every thought is securely isolated in your private Cloud Firestore vault.
          </p>
        </div>

        {/* Authentication Card */}
        <div id="auth-card" className="max-w-md mx-auto glass-panel-elevated rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="space-y-1 text-center">
            <h2 className="text-lg font-semibold text-white font-sans-ui">
              Sign In to Your Private Journal
            </h2>
            <p className="text-xs text-slate-400">
              Zero passwords stored. Federated Google Authentication.
            </p>
          </div>

          {authError && (
            <div id="auth-error-banner" className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-2.5 text-left backdrop-blur-md">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            {/* Primary Google Auth Button */}
            <button
              id="btn-google-sign-in"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-amber-500/25 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.99] border border-amber-300/30"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{loading ? 'Authenticating...' : 'Sign In with Google'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* Guest Sandbox Option */}
            <button
              id="btn-guest-sign-in"
              onClick={handleGuestSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 hover:text-white font-semibold text-xs border border-white/10 backdrop-blur-md transition-all disabled:opacity-50"
            >
              <span>Try Immediate Guest Demo</span>
            </button>
          </div>

          {/* Privacy & Isolation Callout */}
          <div className="pt-2.5 border-t border-white/10 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Strict User Data Isolation via Cloud Firestore Rules</span>
          </div>
        </div>

        {/* Three Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-left">
          <div className="p-6 rounded-3xl glass-panel space-y-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-400/10 text-amber-400 flex items-center justify-center border border-amber-400/20">
              <Brain className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Gemini 3.6 Flash Engine</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Multi-turn conversational reflections with automatic fallback ladder to ensure zero downtime.
            </p>
          </div>

          <div className="p-6 rounded-3xl glass-panel space-y-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-400/10 text-emerald-400 flex items-center justify-center border border-emerald-400/20">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Firestore Path Isolation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Data strictly locked to <code className="text-slate-200">/users/{'{uid}'}/interactions</code>. Cross-tenant access is cryptographically blocked.
            </p>
          </div>

          <div className="p-6 rounded-3xl glass-panel space-y-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-400/10 text-purple-400 flex items-center justify-center border border-purple-400/20">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Synthesize & Brainstorm</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate structured executive summaries, identify core cognitive themes, and extract concrete action steps.
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
          <button 
            id="link-open-threat-model"
            onClick={onOpenThreatModal}
            className="hover:text-amber-300 underline underline-offset-4 transition-colors"
          >
            Review Threat Modeling & OWASP Mitigations
          </button>
          <span>•</span>
          <button 
            id="link-open-walkthrough"
            onClick={onOpenWalkthroughModal}
            className="hover:text-amber-300 underline underline-offset-4 transition-colors"
          >
            Interactive Test Walkthrough Guide
          </button>
        </div>
      </div>
    </div>
  );
};
