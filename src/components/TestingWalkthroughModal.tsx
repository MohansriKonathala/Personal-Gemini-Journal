import React, { useState } from 'react';
import { X, CheckCircle, ClipboardList, PlayCircle, ShieldCheck, Database, Sparkles, MessageSquare, Tag, Trash2, ArrowRight } from 'lucide-react';

interface TestingWalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TestCase {
  id: string;
  category: string;
  title: string;
  steps: string[];
  expectedResult: string;
  icon: React.ElementType;
}

const TEST_CASES: TestCase[] = [
  {
    id: 'TC-01',
    category: 'Authentication',
    title: 'Federated Google Sign-In & Guest Fallback Flow',
    icon: ShieldCheck,
    steps: [
      'Navigate to the landing page.',
      'Click "Sign In with Google" or "Try Immediate Guest Demo".',
      'Verify that authentication state initializes and transitions to the private dashboard.',
      'Confirm the header displays the authenticated user name, avatar, and Google Auth badge.'
    ],
    expectedResult: 'User session is created, authentication state persists, and private dashboard view loads.'
  },
  {
    id: 'TC-02',
    category: 'Reflection & Gemini',
    title: 'Multi-turn Journal Entry with Gemini 3.6 Flash',
    icon: Sparkles,
    steps: [
      'Click "New Reflection" or select an empty workspace.',
      'Select the "Reflection" mode and pick a mood (e.g., "Insightful" or "Seeking Clarity").',
      'Type an initial personal reflection prompt (e.g. "I am struggling with prioritizing long-term goals vs immediate urgent tasks.").',
      'Click "Send Reflection" or press Ctrl/Cmd + Enter.',
      'Observe Gemini 3.6 Flash responding with empathy, mirroring, and structured inquiry.'
    ],
    expectedResult: 'Gemini responds in formatted Markdown; dialogue is displayed as a clean multi-turn conversation.'
  },
  {
    id: 'TC-03',
    category: 'Brainstorming Engine',
    title: 'Creative Brainstorming & Action Plan Generation',
    icon: MessageSquare,
    steps: [
      'Switch the entry mode to "Brainstorm" using the top mode selector.',
      'Enter a challenge or creative goal (e.g., "Brainstorm 5 innovative ways to automate our daily team standup.").',
      'Submit the request to Gemini.',
      'Verify that the response organizes concepts into Quick Wins, Unconventional Approaches, and Actionable Steps.'
    ],
    expectedResult: 'Gemini generates categorized ideas and actionable next steps.'
  },
  {
    id: 'TC-04',
    category: 'Synthesis & Summary',
    title: 'Automated Executive Summary & Insights Digest',
    icon: ClipboardList,
    steps: [
      'In an active multi-turn conversation, click "Generate Summary & Takeaways".',
      'Verify the backend synthesizer extracts Core Essence, Cognitive Themes, and Commitments.',
      'Confirm the summary is appended to the entry and highlighted in the Summary Digest tab.'
    ],
    expectedResult: 'Structured summary with core essence, themes, and commitments is created and persisted.'
  },
  {
    id: 'TC-05',
    category: 'Cloud Firestore Persistence',
    title: 'Isolated Data Persistence under /users/{userId}/interactions',
    icon: Database,
    steps: [
      'Create or modify an interaction entry.',
      'Check the top header status indicator transitioning to "Saving to Cloud..." then "Cloud Firestore Synced".',
      'Refresh the browser tab or reload the application.',
      'Verify the entire conversation history, moods, titles, tags, and summaries are restored from Firestore.'
    ],
    expectedResult: 'All data is faithfully persisted in Cloud Firestore and restored without data loss.'
  },
  {
    id: 'TC-06',
    category: 'Data Isolation & Multi-tenant Security',
    title: 'Cross-Tenant Access Prevention',
    icon: ShieldCheck,
    steps: [
      'Sign in as User A and create an entry titled "Secret Project Alpha".',
      'Sign out and sign in as User B (or guest session).',
      'Verify that User B\'s history list does not display "Secret Project Alpha".',
      'Attempt direct Firestore read to User A\'s path.',
      'Verify Firestore security rules reject the request with permission-denied.'
    ],
    expectedResult: 'User B only sees their own entries. User A data remains strictly isolated and inaccessible.'
  },
  {
    id: 'TC-07',
    category: 'History & Management',
    title: 'Search, Filter, Tagging & Deletion Flow',
    icon: Tag,
    steps: [
      'Type a keyword into the history search bar (e.g., "priorities").',
      'Filter entries by mode chip (Reflection, Brainstorm, Summary).',
      'Filter by mood (e.g., "Insightful").',
      'Select an entry and click "Delete Reflection".',
      'Confirm the modal deletion prompt and observe instant deletion from Firestore and UI.'
    ],
    expectedResult: 'Entries filter accurately in real time; deleted entries are purged from Firestore.'
  },
  {
    id: 'TC-08',
    category: 'Resilience & Fallback',
    title: 'Gemini Model Fallback Ladder & Error Recovery',
    icon: PlayCircle,
    steps: [
      'Submit an entry when upstream Gemini 3.6 Flash experiences high load or error.',
      'Verify server intercepts the error and falls back seamlessly to Gemini 3.1 Flash Lite / Flash Latest.',
      'Verify the UI never crashes and displays the model used in the response footer.'
    ],
    expectedResult: 'Zero crashes; fallback model delivers generation response seamlessly.'
  }
];

export const TestingWalkthroughModal: React.FC<TestingWalkthroughModalProps> = ({ isOpen, onClose }) => {
  const [completedTests, setCompletedTests] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const toggleTest = (id: string) => {
    setCompletedTests(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(completedTests).filter(Boolean).length;

  return (
    <div id="walkthrough-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl overflow-y-auto">
      <div id="walkthrough-modal-content" className="relative w-full max-w-4xl glass-panel-elevated rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto font-sans-ui border border-white/15">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/10 border border-amber-400/25 text-amber-400 flex items-center justify-center backdrop-blur-md">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-white">
                  Interactive Functional Stability & Test Walkthrough
                </h2>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/12 text-amber-300 backdrop-blur-md">
                  {completedCount}/{TEST_CASES.length} Verified
                </span>
              </div>
              <p className="text-xs text-slate-400">
                End-to-end walkthrough test scripts covering every user interaction and system workflow
              </p>
            </div>
          </div>
          <button
            id="btn-close-walkthrough-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors border border-transparent hover:border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/[0.06] rounded-full h-2 overflow-hidden border border-white/5">
          <div 
            className="bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 h-full transition-all duration-300 shadow-sm"
            style={{ width: `${(completedCount / TEST_CASES.length) * 100}%` }}
          />
        </div>

        {/* Test Cases List */}
        <div className="space-y-4">
          {TEST_CASES.map((tc) => {
            const Icon = tc.icon;
            const isDone = !!completedTests[tc.id];

            return (
              <div 
                key={tc.id} 
                id={`test-case-${tc.id.toLowerCase()}`}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isDone 
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-slate-200 backdrop-blur-md' 
                    : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/10 text-slate-300 backdrop-blur-md'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                      isDone ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-white/[0.06] text-slate-400 border-white/10'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-lg bg-white/[0.08] text-amber-300 border border-white/10">
                          {tc.id}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          {tc.category}
                        </span>
                        <h4 className="text-sm font-semibold text-white">
                          {tc.title}
                        </h4>
                      </div>

                      {/* Steps List */}
                      <div className="pt-2">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                          Test Steps:
                        </p>
                        <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1 pl-1">
                          {tc.steps.map((step, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Expected Result */}
                      <div className="pt-2 text-xs">
                        <span className="font-semibold text-amber-300">Expected Result: </span>
                        <span className="text-slate-300">{tc.expectedResult}</span>
                      </div>
                    </div>
                  </div>

                  {/* Toggle Verification Checkbox */}
                  <button
                    id={`toggle-test-${tc.id.toLowerCase()}`}
                    onClick={() => toggleTest(tc.id)}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      isDone
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-md shadow-emerald-500/20'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border-white/10'
                    }`}
                  >
                    <CheckCircle className={`w-3.5 h-3.5 ${isDone ? 'fill-slate-950 text-emerald-400' : ''}`} />
                    <span>{isDone ? 'Verified' : 'Mark Verified'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 hover:text-white text-xs font-semibold border border-white/10 backdrop-blur-md transition-all shadow-sm"
          >
            Close Test Walkthrough
          </button>
        </div>
      </div>
    </div>
  );
};
