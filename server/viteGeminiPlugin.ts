import type {Plugin} from 'vite';
import type {IncomingMessage, ServerResponse} from 'node:http';
import {generateGeminiSummary} from './generateSummary';
import type {Task} from '../src/types';

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

/** Local-only /api/ai-summary for `npm run dev` (Vercel uses api/ai-summary.ts Edge function). */
export function viteGeminiPlugin(): Plugin {
  return {
    name: 'vite-gemini-ai-summary',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/ai-summary')) {
          next();
          return;
        }

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          sendJson(res, 405, {error: 'Method not allowed'});
          return;
        }

        try {
          const raw = await readBody(req);
          const payload = raw ? (JSON.parse(raw) as {tasks?: Task[]}) : {};
          const tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
          const summary = await generateGeminiSummary(tasks);
          sendJson(res, 200, summary);
        } catch (error) {
          const message = error instanceof Error ? error.message : 'AI summary failed';
          console.error('[ai-summary]', message);
          sendJson(res, 500, {error: message});
        }
      });
    },
  };
}
