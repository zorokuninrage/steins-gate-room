import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LoreSource {
  title: string;
  url: string;
}

interface LoreRequestBody {
  sceneId?: unknown;
  sceneName?: unknown;
  location?: unknown;
  query?: unknown;
}

function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 2048) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function collectCitations(node: unknown, seen: Map<string, LoreSource>, depth = 0): void {
  if (!node || depth > 8) return;
  if (Array.isArray(node)) {
    for (const item of node) collectCitations(item, seen, depth + 1);
    return;
  }
  if (typeof node !== 'object') return;

  const rec = node as Record<string, unknown>;
  if (rec.type === 'url_citation' && isSafeHttpUrl(rec.url)) {
    const url = rec.url;
    if (!seen.has(url)) {
      const title =
        typeof rec.title === 'string' && rec.title.trim().length > 0
          ? rec.title.trim()
          : new URL(url).hostname;
      seen.set(url, { title, url });
    }
  }

  for (const val of Object.values(rec)) {
    if (val && typeof val === 'object') {
      collectCitations(val, seen, depth + 1);
    }
  }
}

function extractText(interaction: Record<string, unknown>): string {
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim().length > 0) {
    return interaction.output_text.trim();
  }
  const outputs = interaction.outputs;
  if (Array.isArray(outputs)) {
    const chunks: string[] = [];
    for (const part of outputs) {
      if (part && typeof part === 'object') {
        const p = part as Record<string, unknown>;
        if (p.type === 'text' && typeof p.text === 'string') {
          chunks.push(p.text);
        }
      }
    }
    return chunks.join('\n').trim();
  }
  return '';
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT ?? 3000);

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, searchGroundingConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/steinsgate-lore', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Secrets to enable live Google Search grounding.',
      });
      return;
    }

    const body = (req.body ?? {}) as LoreRequestBody;
    const sceneName = typeof body.sceneName === 'string' ? body.sceneName.trim().slice(0, 120) : 'Akihabara Electric Town';
    const location = typeof body.location === 'string' ? body.location.trim().slice(0, 160) : 'Chiyoda, Tokyo';
    const customQuery = typeof body.query === 'string' ? body.query.trim().slice(0, 260) : '';

    const prompt = customQuery
      ? `Context: Steins;Gate 3D Akihabara studio — currently viewing "${sceneName}" (${location}).\nUser question: ${customQuery}\nUse Google Search to give accurate real-world Akihabara Tokyo details and Steins;Gate canon facts in 3 to 5 concise, information-rich bullet points.`
      : `Give a concise architectural and Steins;Gate canon field dossier for "${sceneName}" (${location}) in Akihabara, Tokyo. Use Google Search to include: (1) its real-life Akihabara Tokyo counterpart/address or architectural heritage (especially 2010 era), (2) key Steins;Gate plot significance, and (3) one authentic visual or street-level detail fans recognize. Keep it crisp (3 to 4 short bullet points, plain text without markdown tables).`;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are an Akihabara urban historian and Steins;Gate (2009 visual novel / 2011 anime) location researcher. Always ground facts with Google Search. Be accurate, vivid, and concise (under 160 words).',
        input: prompt,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const rawInteraction = interaction as unknown as Record<string, unknown>;
      const text = extractText(rawInteraction);
      const sourceMap = new Map<string, LoreSource>();
      collectCitations(rawInteraction.outputs, sourceMap);
      collectCitations(rawInteraction.steps, sourceMap);

      if (!text) {
        res.status(502).json({ error: 'Gemini returned an empty response for this search query.' });
        return;
      }

      res.json({
        text,
        sources: Array.from(sourceMap.values()).slice(0, 6),
        model: 'gemini-helium',
        grounded: true,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to query Gemini Google Search grounding.';
      console.error('[api/steinsgate-lore] error:', err);
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Steins;Gate Akihabara Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
