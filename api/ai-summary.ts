/**
 * Vercel Edge Function — self-contained (no relative imports).
 * Relative ../server imports break on Vercel with FUNCTION_INVOCATION_FAILED.
 */
export const config = {
  runtime: 'edge',
};

type Priority = 'low' | 'medium' | 'high';

type Task = {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  completed?: boolean;
};

const GEMINI_MODEL = 'gemini-2.5-flash';

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'Content-Type': 'application/json; charset=utf-8'},
  });
}

function isOverdue(dateString: string | undefined, completed: boolean | undefined): boolean {
  if (completed || !dateString) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = dateString.split('-');
  if (parts.length !== 3) return false;
  const target = new Date(
    Number.parseInt(parts[0], 10),
    Number.parseInt(parts[1], 10) - 1,
    Number.parseInt(parts[2], 10),
  );
  target.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

function computeStats(tasks: Task[]) {
  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);
  return {
    activeCount: activeTasks.length,
    highPriorityCount: activeTasks.filter((t) => t.priority === 'high').length,
    overdueCount: activeTasks.filter((t) => isOverdue(t.dueDate, t.completed)).length,
    completedThisWeekCount: completedTasks.length,
  };
}

function extractJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

function extractGeminiText(payload: unknown): string {
  const candidates = (payload as {candidates?: Array<{content?: {parts?: Array<{text?: string}>}}>})
    ?.candidates;
  const parts = candidates?.[0]?.content?.parts ?? [];
  return parts.map((part) => part.text ?? '').join('').trim();
}

async function generateSummary(tasks: Task[]) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is missing. Set it in Vercel → Settings → Environment Variables, then Redeploy.',
    );
  }

  const stats = computeStats(tasks);
  const taskPayload = tasks.map((t) => ({
    title: t.title,
    description: t.description,
    priority: t.priority,
    dueDate: t.dueDate,
    completed: Boolean(t.completed),
    overdue: isOverdue(t.dueDate, t.completed),
  }));

  const prompt = `You are a concise productivity coach for a task manager called Apex.
Analyze the user's tasks and return ONLY valid JSON (no markdown) with this shape:
{
  "headline": "short 2-4 word headline",
  "narrative": "2-3 sentences of actionable insight",
  "topFocus": "exact title of the single most important active task, or null if none"
}

Rules:
- Be specific: reference real task titles when useful.
- Prefer overdue and high-priority active work for topFocus.
- Keep narrative under 60 words.
- Do not invent tasks that are not listed.

Tasks JSON:
${JSON.stringify(taskPayload)}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const geminiResponse = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      contents: [{role: 'user', parts: [{text: prompt}]}],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  const raw = await geminiResponse.text();
  let payload: unknown = {};
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error(`Gemini returned non-JSON (${geminiResponse.status}): ${raw.slice(0, 180)}`);
  }

  if (!geminiResponse.ok) {
    const apiError =
      (payload as {error?: {message?: string}})?.error?.message ||
      raw.slice(0, 180) ||
      `HTTP ${geminiResponse.status}`;
    throw new Error(`Gemini API error: ${apiError}`);
  }

  const text = extractGeminiText(payload);
  const parsed = extractJsonObject(text);
  if (!parsed) {
    throw new Error('Gemini returned an unparseable response');
  }

  const headline =
    typeof parsed.headline === 'string' && parsed.headline.trim()
      ? parsed.headline.trim()
      : 'Workload Intelligence';
  const narrative =
    typeof parsed.narrative === 'string' && parsed.narrative.trim()
      ? parsed.narrative.trim()
      : 'Unable to synthesize a narrative for the current task list.';
  const topFocus =
    typeof parsed.topFocus === 'string' && parsed.topFocus.trim()
      ? parsed.topFocus.trim()
      : undefined;

  const timeString = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});

  return {
    headline,
    narrative,
    topFocus,
    stats,
    lastUpdated: `Gemini | refreshed at ${timeString}`,
  };
}

export default async function handler(request: Request): Promise<Response> {
  try {
    if (request.method === 'OPTIONS') {
      return new Response(null, {status: 204});
    }

    if (request.method !== 'POST') {
      return json(405, {error: 'Method not allowed'});
    }

    let body: {tasks?: Task[]} = {};
    try {
      body = (await request.json()) as {tasks?: Task[]};
    } catch {
      body = {};
    }

    const tasks = Array.isArray(body.tasks) ? body.tasks : [];
    const summary = await generateSummary(tasks);
    return json(200, summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI summary failed';
    console.error('[ai-summary]', message);
    return json(500, {error: message});
  }
}
