export type Priority = 'low' | 'medium' | 'high';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type SortOption = 'dueDate' | 'priority' | 'title' | 'createdAt';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string; // "YYYY-MM-DD"
  completed: boolean;
  createdAt: string;
}

export interface AISummaryStats {
  activeCount: number;
  highPriorityCount: number;
  overdueCount: number;
  completedThisWeekCount: number;
}

export interface AISummaryData {
  headline: string;
  narrative: string;
  topFocus?: string;
  stats: AISummaryStats;
  lastUpdated: string;
}
