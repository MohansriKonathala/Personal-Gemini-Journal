import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// 1. Top-Level Request Deserialization (Ordering Guarantee)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Lazy Google GenAI Client getter
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Warning: GEMINI_API_KEY environment variable is not configured. Real API calls will fail.');
    }
    aiClient = new GoogleGenAI({ apiKey: apiKey || '' });
  }
  return aiClient;
}

// 2. Gemini Model Resilience & Fallback Ladder
const MODEL_FALLBACK_LADDER = [
  'gemini-3.6-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-3.7-flash',
] as const;

interface GenerateOptions {
  prompt: string;
  systemInstruction?: string;
  history?: Array<{ role: 'user' | 'model'; content: string }>;
  temperature?: number;
}

async function generateWithFallbackLadder(options: GenerateOptions): Promise<{ text: string; modelUsed: string }> {
  const ai = getGenAI();
  let lastError: any = null;

  // Build contents array for multi-turn or single-turn prompt
  const contents: any[] = [];

  if (options.history && Array.isArray(options.history) && options.history.length > 0) {
    for (const turn of options.history) {
      contents.push({
        role: turn.role === 'user' ? 'user' : 'model',
        parts: [{ text: turn.content || '' }]
      });
    }
  }

  // Append current prompt
  contents.push({
    role: 'user',
    parts: [{ text: options.prompt }]
  });

  for (const model of MODEL_FALLBACK_LADDER) {
    try {
      console.log(`[Gemini Request] Attempting generation with model: ${model}`);
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: options.systemInstruction,
          temperature: options.temperature ?? 0.7,
        }
      });

      const responseText = response.text || '';
      if (responseText.trim().length > 0) {
        return {
          text: responseText,
          modelUsed: model
        };
      }
    } catch (err: any) {
      console.warn(`[Gemini Warning] Model ${model} generation failed with message: ${err?.message || err}. Attempting fallback...`);
      lastError = err;
      // Recoverable error: continues to next model in ladder
    }
  }

  throw new Error(`All models in the fallback ladder failed. Last error: ${lastError?.message || 'Unknown error'}`);
}

// API Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: Date.now(),
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    models: MODEL_FALLBACK_LADDER
  });
});

// API: Multi-turn Reflection & Guided Journaling
app.post('/api/gemini/reflect', async (req: Request, res: Response) => {
  try {
    const payload = (req.body && typeof req.body === 'object') ? req.body : {};
    const { prompt, history, mood, title } = payload;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      res.status(400).json({ success: false, error: 'Prompt is required and must be a non-empty string.' });
      return;
    }

    const systemInstruction = `You are a mindful, insightful, and empathetic journaling and reflection partner powered by Gemini.
The user is writing personal reflections in their private journal. 
Current Mood Context: ${mood || 'insightful'}.
Journal Topic/Title: ${title || 'Personal Reflection'}.

Guidelines:
1. Provide thoughtful, warm, and non-judgmental feedback.
2. Mirror the user's feelings accurately, highlight key emotional themes, and offer a gentle perspective or clarifying question to help them deepen their self-awareness.
3. Structure your response with clear paragraphs, subtle bullet points for observations or suggested questions if helpful, using elegant Markdown formatting.
4. Keep the tone calm, empowering, constructive, and authentic.`;

    const result = await generateWithFallbackLadder({
      prompt: prompt.trim(),
      systemInstruction,
      history: Array.isArray(history) ? history : [],
      temperature: 0.7
    });

    res.json({
      success: true,
      text: result.text,
      modelUsed: result.modelUsed
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/reflect:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Failed to generate reflection response'
    });
  }
});

// API: Creative Brainstorming & Action Steps
app.post('/api/gemini/brainstorm', async (req: Request, res: Response) => {
  try {
    const payload = (req.body && typeof req.body === 'object') ? req.body : {};
    const { prompt, history, mood, title } = payload;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      res.status(400).json({ success: false, error: 'Prompt is required and must be a non-empty string.' });
      return;
    }

    const systemInstruction = `You are a high-leverage brainstorming partner and creative catalyst powered by Gemini.
The user is exploring thoughts, projects, challenges, or goals in their private journal.
Current Mood Context: ${mood || 'creative'}.
Journal Topic: ${title || 'Brainstorming Session'}.

Guidelines:
1. Provide creative, multi-angled perspectives, innovative solutions, and structured thought experiments.
2. Break ideas into distinct angles (e.g. Quick Wins, Unconventional Approaches, Structural Solutions, Long-term Bets).
3. Offer 2-3 concrete, actionable next steps they can take today.
4. Use clean Markdown styling with bold headers and crisp lists.`;

    const result = await generateWithFallbackLadder({
      prompt: prompt.trim(),
      systemInstruction,
      history: Array.isArray(history) ? history : [],
      temperature: 0.8
    });

    res.json({
      success: true,
      text: result.text,
      modelUsed: result.modelUsed
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/brainstorm:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Failed to generate brainstorming ideas'
    });
  }
});

// API: Summary & Key Themes Extractor
app.post('/api/gemini/summarize', async (req: Request, res: Response) => {
  try {
    const payload = (req.body && typeof req.body === 'object') ? req.body : {};
    const { prompt, history } = payload;

    if (!prompt && (!history || history.length === 0)) {
      res.status(400).json({ success: false, error: 'Content or history is required for summarization.' });
      return;
    }

    const systemInstruction = `You are an expert executive summarizer and synthesizer.
Given the user's journal entry and dialogue, extract:
1. **Core Essence**: A 2-3 sentence executive synthesis.
2. **Key Emotional & Cognitive Themes**: 3-4 bullet points highlighting underlying patterns.
3. **Actionable Commitments / Key Takeaways**: 2-3 concrete principles or tasks.
4. **Suggested Tags**: 3-5 concise tags (e.g., #Focus, #CareerGrowth, #Mindfulness, #Clarity).

Format cleanly in Markdown.`;

    const combinedText = `Prompt / Entry:\n${prompt || ''}\n\nDialogue History:\n${
      Array.isArray(history) ? history.map((t: any) => `${t.role}: ${t.content}`).join('\n') : ''
    }`;

    const result = await generateWithFallbackLadder({
      prompt: combinedText,
      systemInstruction,
      temperature: 0.4
    });

    res.json({
      success: true,
      text: result.text,
      modelUsed: result.modelUsed
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/summarize:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Failed to generate summary'
    });
  }
});

// API: Auto-generate title & tags for an entry
app.post('/api/gemini/meta', async (req: Request, res: Response) => {
  try {
    const payload = (req.body && typeof req.body === 'object') ? req.body : {};
    const { prompt } = payload;

    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ success: false, error: 'Prompt is required.' });
      return;
    }

    const systemInstruction = `Generate a short, elegant title (3 to 6 words maximum, without quotes) and 3 relevant tags for the following journal reflection.
Respond in valid JSON format only:
{
  "title": "Your Title Here",
  "tags": ["Tag1", "Tag2", "Tag3"]
}`;

    const result = await generateWithFallbackLadder({
      prompt: prompt.trim(),
      systemInstruction,
      temperature: 0.3
    });

    let parsed = { title: 'Personal Reflection', tags: ['Journal', 'Thoughts', 'Gemini'] };
    try {
      const cleanJson = result.text.replace(/```json\n?|\n?```/g, '').trim();
      parsed = JSON.parse(cleanJson);
    } catch {
      // Fallback if model returned plain string
      const lines = result.text.split('\n').filter(Boolean);
      if (lines.length > 0) parsed.title = lines[0].replace(/^#+|\*+|"/g, '').trim();
    }

    res.json({
      success: true,
      title: parsed.title || 'Personal Reflection',
      tags: Array.isArray(parsed.tags) ? parsed.tags : ['Reflection', 'Gemini'],
      modelUsed: result.modelUsed
    });
  } catch (error: any) {
    res.json({
      success: true,
      title: 'Mindful Reflection',
      tags: ['Journal', 'Reflections'],
      modelUsed: 'fallback'
    });
  }
});

// Production & Development Vite Middleware Setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
