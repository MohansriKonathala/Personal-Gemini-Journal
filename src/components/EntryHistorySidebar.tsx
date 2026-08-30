import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  MessageSquare, 
  Sparkles, 
  Compass, 
  FileText, 
  Calendar, 
  Tag, 
  Filter, 
  ChevronRight,
  Smile,
  Check
} from 'lucide-react';
import { JournalInteraction, JournalMode, JournalMood } from '../types';

interface EntryHistorySidebarProps {
  entries: JournalInteraction[];
  activeEntryId: string | null;
  onSelectEntry: (entry: JournalInteraction) => void;
  onNewEntry: () => void;
  onDeleteEntry: (entryId: string, e: React.MouseEvent) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const MODE_ICONS: Record<JournalMode, React.ElementType> = {
  reflection: Sparkles,
  brainstorm: Compass,
  summary: FileText,
  chat: MessageSquare
};

const MODE_LABELS: Record<JournalMode, string> = {
  reflection: 'Reflection',
  brainstorm: 'Brainstorm',
  summary: 'Summary',
  chat: 'Dialogue'
};

const MOOD_COLORS: Record<JournalMood, string> = {
  insightful: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  calm: 'bg-teal-500/10 text-teal-300 border-teal-500/25',
  creative: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
  'seeking-clarity': 'bg-sky-500/10 text-sky-300 border-sky-500/25',
  gratitude: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
  'goal-oriented': 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
};

export const EntryHistorySidebar: React.FC<EntryHistorySidebarProps> = ({
  entries,
  activeEntryId,
  onSelectEntry,
  onNewEntry,
  onDeleteEntry,
  isOpenMobile,
  onCloseMobile
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModeFilter, setSelectedModeFilter] = useState<string>('all');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>('all');

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      // Search query filter (matches title, initialPrompt, or tags)
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery = !q || 
        (entry.title && entry.title.toLowerCase().includes(q)) ||
        (entry.initialPrompt && entry.initialPrompt.toLowerCase().includes(q)) ||
        (entry.tags && entry.tags.some(t => t.toLowerCase().includes(q))) ||
        (entry.turns && entry.turns.some(turn => turn.content.toLowerCase().includes(q)));

      // Mode filter
      const matchesMode = selectedModeFilter === 'all' || entry.mode === selectedModeFilter;

      // Mood filter
      const matchesMood = selectedMoodFilter === 'all' || entry.mood === selectedMoodFilter;

      return matchesQuery && matchesMode && matchesMood;
    });
  }, [entries, searchQuery, selectedModeFilter, selectedMoodFilter]);

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-950/40 backdrop-blur-2xl border-r border-white/10 text-slate-200 font-sans-ui">
      {/* Top Header: New Reflection Button */}
      <div className="p-4 border-b border-white/10 space-y-3">
        <button
          id="btn-new-reflection"
          onClick={() => {
            onNewEntry();
            if (isOpenMobile) onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all active:scale-[0.99] border border-amber-300/30"
        >
          <Plus className="w-4 h-4" />
          <span>New Journal Entry</span>
        </button>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="input-search-history"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries, tags, thoughts..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/40 backdrop-blur-md transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-200"
            >
              ×
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
          <button
            onClick={() => setSelectedModeFilter('all')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 ${
              selectedModeFilter === 'all'
                ? 'bg-amber-400/20 text-amber-300 font-medium border border-amber-400/30 shadow-sm'
                : 'bg-white/[0.05] text-slate-400 hover:text-slate-200 hover:bg-white/[0.08] border border-white/5'
            }`}
          >
            All ({entries.length})
          </button>
          <button
            onClick={() => setSelectedModeFilter('reflection')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 ${
              selectedModeFilter === 'reflection'
                ? 'bg-amber-400/20 text-amber-300 font-medium border border-amber-400/30 shadow-sm'
                : 'bg-white/[0.05] text-slate-400 hover:text-slate-200 hover:bg-white/[0.08] border border-white/5'
            }`}
          >
            Reflect
          </button>
          <button
            onClick={() => setSelectedModeFilter('brainstorm')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 ${
              selectedModeFilter === 'brainstorm'
                ? 'bg-amber-400/20 text-amber-300 font-medium border border-amber-400/30 shadow-sm'
                : 'bg-white/[0.05] text-slate-400 hover:text-slate-200 hover:bg-white/[0.08] border border-white/5'
            }`}
          >
            Brainstorm
          </button>
          <button
            onClick={() => setSelectedModeFilter('summary')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 ${
              selectedModeFilter === 'summary'
                ? 'bg-amber-400/20 text-amber-300 font-medium border border-amber-400/30 shadow-sm'
                : 'bg-white/[0.05] text-slate-400 hover:text-slate-200 hover:bg-white/[0.08] border border-white/5'
            }`}
          >
            Summary
          </button>
        </div>
      </div>

      {/* Entries List */}
      <div id="journal-history-list" className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 px-4 text-slate-400 space-y-2">
            <Calendar className="w-8 h-8 mx-auto text-slate-600 stroke-1" />
            <p className="text-xs font-medium">No journal entries found</p>
            <p className="text-[11px] text-slate-500">
              {searchQuery ? 'Try clearing your search query or filters' : 'Start your first mindful dialogue with Gemini'}
            </p>
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const isActive = activeEntryId === entry.id;
            const ModeIcon = MODE_ICONS[entry.mode] || Sparkles;
            const moodColor = MOOD_COLORS[entry.mood] || 'bg-white/[0.05] text-slate-300';

            return (
              <div
                key={entry.id}
                id={`history-entry-item-${entry.id}`}
                onClick={() => {
                  onSelectEntry(entry);
                  if (isOpenMobile) onCloseMobile();
                }}
                className={`group relative p-3.5 rounded-2xl cursor-pointer border transition-all duration-200 ${
                  isActive
                    ? 'bg-white/[0.1] border-amber-400/40 shadow-xl shadow-black/30 backdrop-blur-xl ring-1 ring-amber-400/20'
                    : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.08] hover:border-white/15 backdrop-blur-md'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="p-1.5 rounded-lg bg-white/[0.08] text-amber-400 shrink-0 border border-white/10">
                      <ModeIcon className="w-3 h-3" />
                    </span>
                    <h3 className="font-semibold text-xs text-slate-100 truncate">
                      {entry.title || 'Untitled Reflection'}
                    </h3>
                  </div>

                  {/* Delete Button */}
                  <button
                    id={`btn-delete-entry-${entry.id}`}
                    onClick={(e) => onDeleteEntry(entry.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 transition-all border border-transparent hover:border-rose-500/30"
                    title="Delete Entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Preview text snippet */}
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1.5 font-serif-journal italic leading-relaxed">
                  {entry.initialPrompt || (entry.turns && entry.turns[0]?.content) || 'Empty entry'}
                </p>

                {/* Metadata row */}
                <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-white/[0.08] text-[10px]">
                  <span className="text-slate-400 font-mono">
                    {formatDate(entry.updatedAt || entry.createdAt)}
                  </span>

                  <div className="flex items-center gap-1">
                    {entry.mood && (
                      <span className={`px-1.5 py-0.5 rounded-md border capitalize backdrop-blur-md ${moodColor}`}>
                        {entry.mood.replace('-', ' ')}
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] text-slate-400 border border-white/5">
                      {entry.turns?.length || 0} turns
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer info */}
      <div className="p-3 border-t border-white/10 text-[10px] text-slate-400 text-center flex items-center justify-between">
        <span>Firestore Isolated</span>
        <span className="font-mono">{entries.length} Total</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside id="desktop-history-sidebar" className="hidden md:block w-72 lg:w-80 h-[calc(100vh-65px)] shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div id="mobile-history-drawer-overlay" className="md:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-xl flex">
          <div className="w-4/5 max-w-xs h-full bg-slate-950 shadow-2xl">
            {sidebarContent}
          </div>
          <div className="flex-1 h-full" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
