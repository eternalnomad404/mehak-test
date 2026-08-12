import type {VercelRequest, VercelResponse} from '@vercel/node';
import {generateGeminiSummary} from '../server/generateSummary';
import type {Task} from '../src/types';

export const config = {
  maxDuration: 30,
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const tasks = Array.isArray(body?.tasks) ? (body.tasks as Task[]) : [];
    const summary = await generateGeminiSummary(tasks);
    res.status(200).json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI summary failed';
    console.error('[ai-summary]', message);
    res.status(500).json({error: message});
  }
}
