import { Task } from '../types';
import { getRelativeISO } from '../utils/dateUtils';

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Finalize Q3 project proposal',
    description: 'Review the final sections and send the proposal to the leadership team.',
    priority: 'high',
    dueDate: getRelativeISO(0), // Today
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'task-2',
    title: 'Prepare presentation slides',
    description: 'Finish the final five slides for tomorrow\'s executive product review presentation.',
    priority: 'high',
    dueDate: getRelativeISO(1), // Tomorrow
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(),
  },
  {
    id: 'task-3',
    title: 'Review analytics dashboard',
    description: 'Check weekly user acquisition, trial conversions, and retention cohort metrics.',
    priority: 'medium',
    dueDate: getRelativeISO(2), // Aug 14 / in 2 days
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'task-4',
    title: 'Reply to pending client emails',
    description: 'Respond to the remaining high-priority enterprise integration inquiries from this week.',
    priority: 'medium',
    dueDate: getRelativeISO(3), // Aug 15 / in 3 days
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'task-5',
    title: 'Update project documentation',
    description: 'Bring the developer API guides and component architecture documentation up to date.',
    priority: 'low',
    dueDate: getRelativeISO(5), // Aug 17 / in 5 days
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'task-6',
    title: 'Complete database cleanup',
    description: 'Remove outdated staging records and verify index health across all tables.',
    priority: 'low',
    dueDate: getRelativeISO(6), // Aug 18
    completed: true,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 'task-7',
    title: 'Resolve payment gateway webhook issue',
    description: 'Investigate intermittent timeout responses on production subscription callbacks.',
    priority: 'high',
    dueDate: getRelativeISO(-1), // Yesterday (Overdue)
    completed: false,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'task-8',
    title: 'Refactor authentication state hook',
    description: 'Streamline OAuth token refresh handling and eliminate redundant re-render triggers.',
    priority: 'medium',
    dueDate: getRelativeISO(-2), // 2 days ago
    completed: true,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
];
