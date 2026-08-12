import type {VercelRequest, VercelResponse} from '@vercel/node';
import {generateGeminiSummary} from '../server/generateSummary';
import type {Task} from '../src/types';

// Hobby plan max is 10s.
export const config = {
  maxDuration: 10,
};

function sendJson(res: VercelResponse, status: number, body: unknown) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(status).send(JSON.stringify(body));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    if (req.method !== 'POST') {
      sendJson(res, 405, {error: 'Method not allowed'});
      return;
    }

    let body: unknown = req.body;
    if (typeof body === 'string') {
      body = body ? JSON.parse(body) : {};
    }
    if (!body || typeof body !== 'object') {
      body = {};
    }

    const tasks = Array.isArray((body as {tasks?: unknown}).tasks)
      ? ((body as {tasks: Task[]}).tasks)
      : [];

    const summary = await generateGeminiSummary(tasks);
    sendJson(res, 200, summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI summary failed';
    console.error('[ai-summary]', message);
    sendJson(res, 500, {error: message});
  }
}
