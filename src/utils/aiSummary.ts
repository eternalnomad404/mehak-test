import {Task, AISummaryData} from '../types';
import {isOverdue} from './dateUtils';

/**
 * Local fallback when the Gemini API is unavailable.
 */
export function generateLocalAISummary(tasks: Task[], refreshIndex: number = 0): AISummaryData {
  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const activeCount = activeTasks.length;
  const highPriorityActive = activeTasks.filter((t) => t.priority === 'high');
  const highPriorityCount = highPriorityActive.length;

  const overdueActive = activeTasks.filter((t) => isOverdue(t.dueDate, t.completed));
  const overdueCount = overdueActive.length;

  const completedThisWeekCount = completedTasks.length;

  const topTask = highPriorityActive[0] || activeTasks[0];
  const secondTask = highPriorityActive[1] || activeTasks[1];

  let narrative = '';
  let headline = 'Workload Intelligence';
  let topFocus = topTask ? topTask.title : undefined;

  const mode = refreshIndex % 3;

  if (activeCount === 0) {
    headline = 'All Caught Up';
    narrative = `Excellent progress! You have completed all active tasks in your workspace. You have ${completedThisWeekCount} completed items logged this week. Take a break or create a new task to keep momentum going.`;
    topFocus = undefined;
  } else if (mode === 0) {
    headline = 'Executive Focus';
    let urgencyClause = '';
    if (overdueCount > 0 && highPriorityCount > 0) {
      urgencyClause = `${highPriorityCount} tasks are high priority, while ${overdueCount} item${overdueCount > 1 ? 's are' : ' is'} overdue.`;
    } else if (highPriorityCount > 0) {
      urgencyClause = `${highPriorityCount} task${highPriorityCount > 1 ? 's are' : ' is'} flagged as high priority requiring immediate focus.`;
    } else if (overdueCount > 0) {
      urgencyClause = `${overdueCount} task${overdueCount > 1 ? 's require' : ' requires'} immediate attention due to past-due deadlines.`;
    } else {
      urgencyClause = `Your schedule is well-balanced with no overdue deadlines currently flagged.`;
    }

    let recommendation = '';
    if (topTask && secondTask) {
      recommendation = `Your primary focus should be completing "${topTask.title}" followed by "${secondTask.title}".`;
    } else if (topTask) {
      recommendation = `Your recommended primary focus is completing "${topTask.title}".`;
    } else {
      recommendation = `Review your general backlog to assign next priorities.`;
    }

    narrative = `You currently have ${activeCount} active task${activeCount > 1 ? 's' : ''} across your workspace. ${urgencyClause} ${recommendation}`;
  } else if (mode === 1) {
    headline = 'Priority & Deadline Analysis';
    if (overdueCount > 0) {
      narrative = `Deadline risk detected: ${overdueCount} past-due task${overdueCount > 1 ? 's' : ''} need swift resolution. Address "${topTask?.title || 'critical items'}" first to clear blocker risks before shifting focus to medium-priority items.`;
    } else {
      narrative = `Velocity is strong with 0 overdue items. Concentrating efforts on high-impact deliverables like "${topTask?.title || 'high priority goals'}" will optimize your output for the remainder of the week.`;
    }
  } else {
    headline = 'Productivity & Velocity Summary';
    const completionRate = Math.round((completedThisWeekCount / Math.max(1, tasks.length)) * 100);
    narrative = `Completion rate is currently at ${completionRate}% with ${completedThisWeekCount} tasks finished. Maintaining focus on the ${activeCount} remaining active items will keep your project timeline on track.`;
  }

  const now = new Date();
  const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});

  return {
    headline,
    narrative,
    topFocus,
    stats: {
      activeCount,
      highPriorityCount,
      overdueCount,
      completedThisWeekCount,
    },
    lastUpdated: `Local fallback | ${timeString}`,
  };
}

/** @deprecated Use generateLocalAISummary or fetchAISummary */
export function generateAISummary(tasks: Task[], refreshIndex: number = 0): AISummaryData {
  return generateLocalAISummary(tasks, refreshIndex);
}

export async function fetchAISummary(tasks: Task[]): Promise<AISummaryData> {
  const response = await fetch('/api/ai-summary', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({tasks}),
  });

  const raw = await response.text();
  let data: AISummaryData & {error?: string};
  try {
    data = raw ? (JSON.parse(raw) as AISummaryData & {error?: string}) : ({} as AISummaryData);
  } catch {
    throw new Error(
      raw.trim().slice(0, 220) || `AI summary request failed (${response.status})`,
    );
  }

  if (!response.ok) {
    throw new Error(data.error || `AI summary request failed (${response.status})`);
  }
  return data;
}
