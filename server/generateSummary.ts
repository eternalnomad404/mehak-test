import {GoogleGenAI} from '@google/genai';
import type {Task, AISummaryData} from '../src/types';

function isOverdue(dateString: string, completed: boolean): boolean {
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

export async function generateGeminiSummary(tasks: Task[]): Promise<AISummaryData> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set. Add it in .env locally or as a Vercel environment variable.');
  }

  const stats = computeStats(tasks);
  const ai = new GoogleGenAI({apiKey});

  const taskPayload = tasks.map((t) => ({
    title: t.title,
    description: t.description,
    priority: t.priority,
    dueDate: t.dueDate,
    completed: t.completed,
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

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  const text = response.text?.trim() ?? '';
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

  const now = new Date();
  const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});

  return {
    headline,
    narrative,
    topFocus,
    stats,
    lastUpdated: `Gemini | refreshed at ${timeString}`,
  };
}
