export type JournalMode = 'reflection' | 'brainstorm' | 'summary' | 'chat';

export type JournalMood = 'insightful' | 'calm' | 'creative' | 'seeking-clarity' | 'gratitude' | 'goal-oriented';

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface JournalInteraction {
  id: string;
  userId: string;
  title: string;
  mode: JournalMode;
  initialPrompt: string;
  turns: ChatTurn[];
  summary?: string;
  tags: string[];
  mood: JournalMood;
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
}

export interface GeminiApiRequest {
  mode: JournalMode;
  prompt: string;
  history?: Array<{ role: 'user' | 'model'; content: string }>;
  systemInstruction?: string;
  mood?: JournalMood;
  title?: string;
}

export interface GeminiApiResponse {
  success: boolean;
  text: string;
  modelUsed: string;
  generatedTitle?: string;
  suggestedTags?: string[];
  error?: string;
}
