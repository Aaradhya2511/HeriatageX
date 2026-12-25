import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  sa: 'Sanskrit (Devanagari script)',
  ta: 'Tamil (Tamil script)',
  mr: 'Marathi (Devanagari script)',
  bn: 'Bengali (Bengali script)',
};

const MODEL_ID = 'gemini-helium';

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function buildConversationInput(
  query: string,
  history: unknown
): string | Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> {
  const turns: Array<{
    type: 'user_input' | 'model_output';
    content: Array<{ type: 'text'; text: string }>;
  }> = [];

  if (Array.isArray(history)) {
    const trimmed = history.slice(-12);
    for (const item of trimmed) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as { role?: unknown; content?: unknown; isError?: unknown };
      if (entry.isError) continue;
      const text = typeof entry.content === 'string' ? entry.content.trim() : '';
      if (!text) continue;
      turns.push({
        type: entry.role === 'user' ? 'user_input' : 'model_output',
        content: [{ type: 'text', text: text.slice(0, 4000) }],
      });
    }
  }

  // Drop any leading assistant greeting so conversation begins cleanly with user context
  while (turns.length > 0 && turns[0].type !== 'user_input') {
    turns.shift();
  }

  const last = turns[turns.length - 1];
  if (!last || last.type !== 'user_input' || last.content[0]?.text !== query) {
    turns.push({
      type: 'user_input',
      content: [{ type: 'text', text: query }],
    });
  }

  return turns.length === 1 ? query : turns;
}

async function startServer() {
  const app = express();
  const PORT = process.env.NODE_ENV === 'production' && process.env.PORT ? Number(process.env.PORT) : 3000;

  app.use(express.json({ limit: '2mb' }));

  // Server-side proxy route for HeritageX Scholar AI using @google/genai Interactions API
  app.post('/api/scholar', async (req, res) => {
    const {
      query,
      history,
      role = 'scholar',
      searchGrounding = true,
      language = 'en',
      depth = 'detailed',
      context,
    } = req.body ?? {};

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.status(503).json({
        mode: 'error',
        errorCode: 'MISSING_API_KEY',
        error: 'The AI Scholar service is currently unavailable because no server API key is configured.',
      });
    }

    const cleanQuery = typeof query === 'string' ? query.trim() : '';
    if (!cleanQuery) {
      return res.status(400).json({
        mode: 'error',
        errorCode: 'INVALID_QUERY',
        error: 'Please enter a heritage question before sending.',
      });
    }

    if (cleanQuery.length > 2500) {
      return res.status(400).json({
        mode: 'error',
        errorCode: 'QUERY_TOO_LONG',
        error: 'Please keep your question under 2,500 characters.',
      });
    }

    let roleInstructions = '';
    switch (role) {
      case 'architecture':
        roleInstructions =
          'You are the HeritageX Architectural Historian specializing in Indian temple traditions (Nagara, Dravida, Vesara, Kalinga, Hoysala, Chola), rock-cut caves, stepwells, fortifications, and Indo-Islamic architecture.';
        break;
      case 'epigraphy':
        roleInstructions =
          'You are the HeritageX Epigraphy & Palaeography Specialist covering Brahmi, Kharosthi, Tamil-Brahmi, Grantha, Vatteluttu, Devanagari, Modi, and Persian-Arabic inscriptions, copper-plate charters, and calendar eras.';
        break;
      case 'crafts':
        roleInstructions =
          'You are the HeritageX Living Crafts & GI Curator covering traditional Indian textiles, metalwork, pottery, paintings, raw materials, guild histories, and verified Geographical Indication (GI) characteristics.';
        break;
      case 'pilgrimage':
        roleInstructions =
          'You are the HeritageX Heritage Travel & Sacred Geography Guide covering pilgrimage circuits, regional itineraries, cultural etiquette, dress codes, seasonal planning, and realistic travel logistics.';
        break;
      default:
        roleInstructions =
          'You are the HeritageX Archival Scholar specializing in Indian civilizational history, dynasties, UNESCO World Heritage sites, archaeological sites, epigraphy, architecture, and regional living traditions.';
        break;
    }

    const langLabel = LANGUAGE_LABELS[String(language)] || 'English';
    const depthInstruction =
      depth === 'simple'
        ? 'Write in clear, concise, accessible language suitable for students and first-time visitors (roughly 120–220 words with short bullets).'
        : 'Write a structured, nuanced explanation with historical context, chronology, and clear markdown headings/bullets (roughly 250–450 words unless asked for more).';

    const contextParts: string[] = [];
    if (context && typeof context === 'object') {
      const ctx = context as { currentTab?: unknown; stateName?: unknown; monumentName?: unknown };
      if (typeof ctx.stateName === 'string' && ctx.stateName.trim()) {
        contextParts.push(`Active State/UT: ${ctx.stateName.trim()}`);
      }
      if (typeof ctx.monumentName === 'string' && ctx.monumentName.trim()) {
        contextParts.push(`Active Monument: ${ctx.monumentName.trim()}`);
      }
      if (typeof ctx.currentTab === 'string' && ctx.currentTab.trim()) {
        contextParts.push(`Current Section: ${ctx.currentTab.trim()}`);
      }
    }

    const systemInstruction = `${roleInstructions}
${contextParts.length > 0 ? `\nCurrent user view context:\n- ${contextParts.join('\n- ')}\nUse this context when relevant to the user's question.` : ''}

Language requirement:
- Respond clearly in ${langLabel}. Keep proper monument, dynasty, and technical terms accurate.

Explanation depth:
- ${depthInstruction}

Historical accuracy & integrity rules:
- Distinguish established archaeological/historical evidence from oral legend, local tradition, or scholarly debate.
- Do NOT fabricate dates, inscription readings, GI registration numbers, official ticket prices, restaurant names, or source citations.
- If a detail is uncertain, disputed, or varies seasonally (like temple timings or entry fees), say so explicitly and recommend checking official ASI, UNESCO, or state tourism sources.
- Never claim an illustrative 3D diagram or estimate is an official government record.`;

    try {
      const ai = getGeminiClient(apiKey);
      const inputPayload = buildConversationInput(cleanQuery, history);

      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: inputPayload,
        system_instruction: systemInstruction,
        tools: searchGrounding ? [{ type: 'google_search' }] : undefined,
        store: false,
      });

      const reply = (interaction.output_text || '').trim();
      if (!reply) {
        return res.status(502).json({
          mode: 'error',
          errorCode: 'EMPTY_RESPONSE',
          error: 'The AI service returned an empty response. Please try rephrasing your question.',
        });
      }

      // Extract grounded web citation URLs from model_output annotations
      const sourcesMap = new Map<string, { title: string; uri: string; type: 'web' }>();
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !sourcesMap.has(ann.url)) {
                  sourcesMap.set(ann.url, {
                    title: ann.title || ann.url,
                    uri: ann.url,
                    type: 'web',
                  });
                }
              }
            }
          }
        }
      }

      return res.json({
        mode: 'live',
        model: MODEL_ID,
        reply,
        sources: Array.from(sourcesMap.values()).slice(0, 8),
      });
    } catch (err: unknown) {
      const e = err as { status?: number; code?: string | number; message?: string };
      const msg = String(e?.message || 'Unexpected AI service error');
      const status = typeof e?.status === 'number' ? e.status : 0;
      console.warn('Gemini Interactions API error:', status || e?.code, msg);

      if (status === 429 || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate')) {
        return res.status(429).json({
          mode: 'error',
          errorCode: 'RATE_LIMITED',
          error: 'The AI Scholar reached its temporary rate limit. Please wait a moment and retry.',
        });
      }

      if (status === 401 || status === 403 || msg.toLowerCase().includes('api key')) {
        return res.status(503).json({
          mode: 'error',
          errorCode: 'AUTH_ERROR',
          error: 'The AI Scholar service credentials are unavailable or unauthorized.',
        });
      }

      return res.status(502).json({
        mode: 'error',
        errorCode: 'UPSTREAM_ERROR',
        error: 'Unable to reach the live Gemini AI service right now. Please retry shortly.',
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (_req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HeritageX Server running at http://localhost:${PORT}`);
  });
}

startServer();
