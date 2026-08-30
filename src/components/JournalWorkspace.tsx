import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Sparkles, 
  Send, 
  Compass, 
  FileText, 
  MessageSquare, 
  RefreshCw, 
  Save, 
  Copy, 
  Check, 
  Trash2, 
  Download, 
  Tag as TagIcon, 
  Smile,
  AlertCircle,
  Lightbulb,
  Cpu
} from 'lucide-react';
import { JournalInteraction, JournalMode, JournalMood, ChatTurn, UserProfile } from '../types';

interface JournalWorkspaceProps {
  entry: JournalInteraction;
  user: UserProfile;
  onUpdateEntry: (updated: JournalInteraction) => void;
  onSaveToFirestore: (entryToSave: JournalInteraction) => Promise<void>;
  onDeleteEntry: (entryId: string) => void;
  isSaving: boolean;
  saveError: string | null;
}

const MODES: Array<{ id: JournalMode; label: string; icon: React.ElementType; desc: string }> = [
  { id: 'reflection', label: 'Mindful Reflection', icon: Sparkles, desc: 'Empathetic mirroring and guided self-inquiry' },
  { id: 'brainstorm', label: 'Brainstorm', icon: Compass, desc: 'Divergent thinking, multi-angle strategies & action steps' },
  { id: 'summary', label: 'Synthesis & Summary', icon: FileText, desc: 'Executive takeaways, cognitive themes & commitments' },
  { id: 'chat', label: 'Open Dialogue', icon: MessageSquare, desc: 'Interactive continuous conversation with Gemini' }
];

const MOODS: Array<{ id: JournalMood; label: string; emoji: string }> = [
  { id: 'insightful', label: 'Insightful', emoji: '💡' },
  { id: 'calm', label: 'Calm & Centered', emoji: '🌿' },
  { id: 'creative', label: 'Creative', emoji: '🎨' },
  { id: 'seeking-clarity', label: 'Seeking Clarity', emoji: '🔍' },
  { id: 'gratitude', label: 'Gratitude', emoji: '✨' },
  { id: 'goal-oriented', label: 'Goal Oriented', emoji: '🎯' }
];

const PROMPT_STARTERS: Record<JournalMode, string[]> = {
  reflection: [
    'Help me unpack why I felt hesitant about a recent decision...',
    'What might be a hidden assumption in the way I am approaching this situation?',
    'I want to reflect on a moment of unexpected progress today...'
  ],
  brainstorm: [
    'Brainstorm 4 creative angles to solve a communication bottleneck in my team...',
    'What are some unconventional ways to organize my weekly creative deep work?',
    'Generate 3 actionable steps to test this hypothesis quickly...'
  ],
  summary: [
    'Synthesize our discussion into core essence, cognitive themes, and 3 commitments.',
    'Extract the top 3 actionable principles from this reflection.',
    'Highlight the emotional shifts and breakthroughs in this entry.'
  ],
  chat: [
    'Can you ask me 2 provocative questions to challenge my thinking?',
    'How would you reframe this problem from a first-principles perspective?',
    'What would a thoughtful mentor advise me to do next?'
  ]
};

export const JournalWorkspace: React.FC<JournalWorkspaceProps> = ({
  entry,
  user,
  onUpdateEntry,
  onSaveToFirestore,
  onDeleteEntry,
  isSaving,
  saveError
}) => {
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [lastModelUsed, setLastModelUsed] = useState<string | null>(null);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entry.turns, isGenerating]);

  // Handle Mode Change
  const handleModeChange = (mode: JournalMode) => {
    const updated: JournalInteraction = {
      ...entry,
      mode,
      updatedAt: Date.now()
    };
    onUpdateEntry(updated);
    onSaveToFirestore(updated);
  };

  // Handle Mood Change
  const handleMoodChange = (mood: JournalMood) => {
    const updated: JournalInteraction = {
      ...entry,
      mood,
      updatedAt: Date.now()
    };
    onUpdateEntry(updated);
    onSaveToFirestore(updated);
  };

  // Handle Title Change
  const handleTitleChange = (title: string) => {
    const updated: JournalInteraction = {
      ...entry,
      title,
      updatedAt: Date.now()
    };
    onUpdateEntry(updated);
  };

  const handleTitleBlur = () => {
    onSaveToFirestore(entry);
  };

  // Auto-generate Title & Tags via Gemini
  const handleAutoGenerateMeta = async () => {
    if (!entry.initialPrompt && entry.turns.length === 0) return;
    try {
      const promptToUse = entry.initialPrompt || entry.turns[0]?.content || '';
      const response = await fetch('/api/gemini/meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptToUse })
      });
      const data = await response.json();
      if (data.success && data.title) {
        const updated: JournalInteraction = {
          ...entry,
          title: data.title,
          tags: Array.from(new Set([...entry.tags, ...(data.tags || [])])),
          updatedAt: Date.now()
        };
        onUpdateEntry(updated);
        onSaveToFirestore(updated);
      }
    } catch (err) {
      console.warn('Failed to auto-generate meta:', err);
    }
  };

  // Send turn to Gemini API
  const handleSendPrompt = async (textToSend?: string) => {
    const prompt = (textToSend || inputText).trim();
    if (!prompt || isGenerating) return;

    setGenerationError(null);
    setIsGenerating(true);

    const userTurn: ChatTurn = {
      id: `turn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      role: 'user',
      content: prompt,
      timestamp: Date.now()
    };

    // Prepare new turns list
    const updatedTurns = [...entry.turns, userTurn];
    const isFirstPrompt = !entry.initialPrompt;
    
    // Tentatively update state so user sees their input immediately
    const tentativeEntry: JournalInteraction = {
      ...entry,
      initialPrompt: isFirstPrompt ? prompt : entry.initialPrompt,
      turns: updatedTurns,
      updatedAt: Date.now()
    };
    onUpdateEntry(tentativeEntry);
    setInputText('');

    try {
      // Determine endpoint based on mode
      const endpoint = entry.mode === 'brainstorm' 
        ? '/api/gemini/brainstorm' 
        : entry.mode === 'summary' 
          ? '/api/gemini/summarize' 
          : '/api/gemini/reflect';

      const historyPayload = updatedTurns.slice(0, -1).map(t => ({
        role: t.role,
        content: t.content
      }));

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          history: historyPayload,
          mood: entry.mood,
          title: entry.title
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to receive response from Gemini AI');
      }

      setLastModelUsed(data.modelUsed || 'gemini-3.6-flash');

      const modelTurn: ChatTurn = {
        id: `turn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        role: 'model',
        content: data.text,
        timestamp: Date.now()
      };

      const finalTurns = [...updatedTurns, modelTurn];
      const finalEntry: JournalInteraction = {
        ...tentativeEntry,
        turns: finalTurns,
        updatedAt: Date.now()
      };

      onUpdateEntry(finalEntry);
      await onSaveToFirestore(finalEntry);

      // If it's the very first prompt and title is default, auto-generate title
      if (isFirstPrompt && (entry.title === 'New Reflection' || entry.title === 'Untitled Reflection')) {
        handleAutoGenerateMeta();
      }
    } catch (err: any) {
      console.error('Error generating Gemini response:', err);
      setGenerationError(err?.message || 'Failed to generate response. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate Executive Summary
  const handleGenerateSummary = async () => {
    if (entry.turns.length === 0 && !entry.initialPrompt) return;
    setIsSummarizing(true);
    setGenerationError(null);

    try {
      const res = await fetch('/api/gemini/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: entry.initialPrompt,
          history: entry.turns.map(t => ({ role: t.role, content: t.content }))
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate summary');
      }

      const updated: JournalInteraction = {
        ...entry,
        summary: data.text,
        updatedAt: Date.now()
      };

      onUpdateEntry(updated);
      await onSaveToFirestore(updated);
    } catch (err: any) {
      console.error('Summary generation error:', err);
      setGenerationError(err?.message || 'Could not create summary');
    } finally {
      setIsSummarizing(false);
    }
  };

  // Tag Management
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const clean = newTagInput.trim().replace(/^#/, '');
      if (clean && !entry.tags.includes(clean)) {
        const updated: JournalInteraction = {
          ...entry,
          tags: [...entry.tags, clean],
          updatedAt: Date.now()
        };
        onUpdateEntry(updated);
        onSaveToFirestore(updated);
      }
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updated: JournalInteraction = {
      ...entry,
      tags: entry.tags.filter(t => t !== tagToRemove),
      updatedAt: Date.now()
    };
    onUpdateEntry(updated);
    onSaveToFirestore(updated);
  };

  // Copy text helper
  const handleCopyText = (text: string, turnId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTurnId(turnId);
    setTimeout(() => setCopiedTurnId(null), 2000);
  };

  // Export as Markdown
  const handleExportMarkdown = () => {
    let md = `# ${entry.title || 'Journal Entry'}\n\n`;
    md += `**Date:** ${new Date(entry.createdAt).toLocaleString()}\n`;
    md += `**Mode:** ${entry.mode}\n`;
    md += `**Mood:** ${entry.mood}\n`;
    if (entry.tags?.length) md += `**Tags:** ${entry.tags.map(t => `#${t}`).join(' ')}\n\n`;
    md += `---\n\n`;

    if (entry.summary) {
      md += `## Executive Summary & Syntheses\n\n${entry.summary}\n\n---\n\n`;
    }

    md += `## Dialogue & Reflections\n\n`;
    entry.turns.forEach((turn, idx) => {
      const speaker = turn.role === 'user' ? 'Me' : 'Gemini AI';
      md += `### ${speaker} (${new Date(turn.timestamp).toLocaleTimeString()})\n\n${turn.content}\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(entry.title || 'journal-entry').toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main id="journal-workspace-container" className="flex-1 flex flex-col h-[calc(100vh-65px)] bg-transparent overflow-hidden relative font-sans-ui">
      {/* Top Workspace Header */}
      <section aria-label="Journal session controls" className="border-b border-white/10 bg-slate-950/40 backdrop-blur-2xl px-4 sm:px-6 py-3 space-y-3 shrink-0 transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Title input */}
          <div className="flex-1 flex items-center gap-2">
            <input
              id="input-entry-title"
              type="text"
              value={entry.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              onBlur={handleTitleBlur}
              placeholder="Give your reflection a title..."
              className="font-serif-journal text-lg sm:text-xl font-bold text-white bg-transparent border-b border-transparent hover:border-white/20 focus:border-amber-400 focus:outline-none w-full transition-colors py-0.5"
            />
            <button
              id="btn-auto-title"
              onClick={handleAutoGenerateMeta}
              disabled={entry.turns.length === 0}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-medium bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-amber-300 border border-white/10 backdrop-blur-md transition-all shrink-0 disabled:opacity-40"
              title="Auto-generate title & tags with Gemini"
            >
              Auto-Title
            </button>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-generate-summary"
              onClick={handleGenerateSummary}
              disabled={isSummarizing || entry.turns.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.07] hover:bg-white/[0.14] text-amber-300 border border-white/12 backdrop-blur-md transition-all disabled:opacity-40 shadow-sm"
              title="Synthesize into executive summary"
            >
              {isSummarizing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
              <span>{isSummarizing ? 'Synthesizing...' : 'Summarize'}</span>
            </button>

            <button
              id="btn-export-markdown"
              onClick={handleExportMarkdown}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/[0.08] transition-colors border border-transparent hover:border-white/10"
              title="Export as Markdown"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              id="btn-manual-save"
              onClick={() => onSaveToFirestore(entry)}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border border-white/10 backdrop-blur-md transition-all disabled:opacity-50"
              title="Force sync to Firestore"
            >
              <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-pulse text-amber-400' : 'text-emerald-400'}`} />
              <span className="hidden sm:inline">Save</span>
            </button>

            <button
              id="btn-delete-current-entry"
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
                  onDeleteEntry(entry.id);
                }
              }}
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 transition-colors border border-transparent hover:border-rose-500/30"
              title="Delete this entry"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Selector & Mood Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
          {/* Modes */}
          <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-2xl border border-white/10 backdrop-blur-xl">
            {MODES.map((m) => {
              const Icon = m.icon;
              const isSelected = entry.mode === m.id;
              return (
                <button
                  key={m.id}
                  id={`mode-select-${m.id}`}
                  onClick={() => handleModeChange(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-all ${
                    isSelected
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30 shadow-md shadow-amber-500/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]'
                  }`}
                  title={m.desc}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mood Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px] hidden md:inline">Mood:</span>
            <select
              id="select-entry-mood"
              value={entry.mood}
              onChange={(e) => handleMoodChange(e.target.value as JournalMood)}
              className="bg-white/[0.06] border border-white/10 text-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-amber-400 capitalize backdrop-blur-md"
            >
              {MOODS.map(m => (
                <option key={m.id} value={m.id} className="bg-slate-900 text-slate-100">
                  {m.emoji} {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tags Row */}
        <div className="flex items-center gap-2 flex-wrap text-xs pt-1">
          <TagIcon className="w-3.5 h-3.5 text-slate-400" />
          {entry.tags.map(tag => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/[0.06] text-slate-300 border border-white/10 text-[11px] backdrop-blur-md"
            >
              #{tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="hover:text-rose-400 ml-0.5"
              >
                ×
              </button>
            </span>
          ))}
          <input
            id="input-add-tag"
            type="text"
            value={newTagInput}
            onChange={(e) => setNewTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="+ tag (press enter)"
            className="bg-transparent text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none px-2 py-0.5 border border-dashed border-white/15 hover:border-white/30 rounded-lg"
          />
        </div>
      </section>

      {/* Main Conversation & Journal Stream */}
      <div id="conversation-stream" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Executive Summary Card (if generated) */}
        {entry.summary && (
          <div id="executive-summary-card" className="p-6 rounded-3xl glass-panel-elevated border border-amber-400/30 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center border border-amber-400/30">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="font-serif-journal text-lg font-semibold text-amber-200">
                  Executive Summary & Reflection Digest
                </h3>
              </div>
              <span className="text-[10px] uppercase font-mono px-2.5 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/25 backdrop-blur-md">
                Synthesized by Gemini
              </span>
            </div>
            <div className="text-slate-200 text-xs sm:text-sm leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{entry.summary}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* Empty state / Welcome prompt starter if no turns */}
        {entry.turns.length === 0 && (
          <div id="empty-journal-state" className="max-w-xl mx-auto text-center py-10 space-y-6">
            <div className="w-16 h-16 rounded-3xl glass-panel-elevated text-amber-400 flex items-center justify-center mx-auto">
              <Lightbulb className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif-journal text-2xl sm:text-3xl font-semibold text-white drop-shadow-sm">
                Begin Your Reflection
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
                Write down what is on your mind. Gemini 3.6 Flash will reflect back, explore blind spots, or help you brainstorm solutions.
              </p>
            </div>

            {/* Quick Starters */}
            <div className="space-y-2.5 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Recommended Prompts for {entry.mode.toUpperCase()}:
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {PROMPT_STARTERS[entry.mode]?.map((starter, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendPrompt(starter)}
                    className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber-400/40 text-slate-200 hover:text-amber-200 text-xs text-left transition-all flex items-center justify-between group backdrop-blur-md shadow-sm"
                  >
                    <span className="font-serif-journal italic leading-relaxed">"{starter}"</span>
                    <Send className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Conversation Turns */}
        {entry.turns.map((turn) => {
          const isUser = turn.role === 'user';
          const isCopied = copiedTurnId === turn.id;

          return (
            <div
              key={turn.id}
              id={`chat-turn-${turn.id}`}
              className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {/* Model Avatar */}
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20 mt-1 border border-amber-300/30">
                  <Sparkles className="w-4 h-4 fill-slate-950" />
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`relative max-w-2xl rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed backdrop-blur-2xl shadow-xl ${
                  isUser
                    ? 'bg-amber-500/15 border border-amber-400/30 text-white rounded-br-sm shadow-amber-950/20'
                    : 'bg-white/[0.06] border border-white/12 text-slate-100 rounded-bl-sm shadow-black/30'
                }`}
              >
                {/* Header inside bubble */}
                <div className="flex items-center justify-between gap-4 mb-2.5 pb-2 border-b border-white/10 text-[10px] text-slate-400">
                  <span className="font-semibold uppercase tracking-wider text-slate-200">
                    {isUser ? (user.displayName || 'You') : 'Gemini AI'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>
                      {new Date(turn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {!isUser && (
                      <button
                        onClick={() => handleCopyText(turn.content, turn.id)}
                        className="p-1 rounded-lg hover:bg-white/[0.08] text-slate-400 hover:text-white transition-colors"
                        title="Copy to clipboard"
                      >
                        {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Bubble Content */}
                {isUser ? (
                  <p className="font-serif-journal whitespace-pre-wrap text-white text-sm sm:text-base leading-relaxed">
                    {turn.content}
                  </p>
                ) : (
                  <div className="prose prose-invert prose-slate max-w-none text-xs sm:text-sm leading-relaxed space-y-2">
                    <ReactMarkdown>{turn.content}</ReactMarkdown>
                  </div>
                )}
              </div>

              {/* User Avatar */}
              {isUser && (
                <div className="w-8 h-8 rounded-full bg-white/[0.1] border border-white/20 text-slate-200 flex items-center justify-center shrink-0 text-xs font-semibold mt-1 backdrop-blur-md">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    user.displayName?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Thinking / Generating Indicator */}
        {isGenerating && (
          <div id="generating-indicator" className="flex gap-3 items-start justify-start animate-fade-in">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 backdrop-blur-md">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="glass-panel rounded-2xl px-4 py-3 text-xs text-slate-200 flex items-center gap-2 shadow-lg">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
              <span>Gemini 3.6 Flash is reflecting on your thoughts...</span>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {(generationError || saveError) && (
          <div id="workspace-error-banner" className="p-4 rounded-2xl bg-rose-950/60 backdrop-blur-xl border border-rose-800/80 text-rose-200 text-xs flex items-start justify-between gap-3 shadow-xl">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <p className="font-semibold text-rose-100">Operation Error</p>
                <p className="text-[11px] text-rose-200/90 leading-relaxed">{generationError || saveError}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setGenerationError(null);
                if (saveError) onSaveToFirestore(entry);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-900/80 hover:bg-rose-800 border border-rose-700 text-xs font-semibold transition-all shadow-sm shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Composer Bar */}
      <footer id="workspace-composer-footer" className="border-t border-white/10 bg-slate-950/50 backdrop-blur-2xl p-3 sm:p-4 shrink-0 transition-all">
        <div className="max-w-4xl mx-auto space-y-2">
          <div className="relative flex items-end gap-2 bg-white/[0.06] backdrop-blur-2xl border border-white/15 rounded-2xl p-2.5 focus-within:border-amber-400/70 focus-within:ring-1 focus-within:ring-amber-400/40 transition-all shadow-2xl">
            <textarea
              id="textarea-journal-prompt"
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendPrompt();
                }
              }}
              placeholder={
                entry.turns.length === 0
                  ? "Write down your journal thoughts, reflections, or brainstorming topic (Press Enter to send)..."
                  : "Follow up with another thought, question, or reflection..."
              }
              rows={2}
              className="w-full bg-transparent text-white placeholder-slate-400 text-xs sm:text-sm font-serif-journal resize-none p-2 focus:outline-none max-h-36 overflow-y-auto"
            />

            <button
              id="btn-send-prompt"
              onClick={() => handleSendPrompt()}
              disabled={!inputText.trim() || isGenerating}
              className="p-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-amber-500/25 shrink-0 active:scale-95 border border-amber-300/30"
              title="Send to Gemini"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-sans-ui">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              <span>Model: {lastModelUsed || 'gemini-3.6-flash'} with Auto-Fallback</span>
            </span>
            <span className="hidden sm:inline text-slate-500">
              Shift + Enter for new line • Enter to send
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
};
