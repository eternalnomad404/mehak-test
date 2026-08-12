import { useState, useEffect, useMemo, useRef } from 'react';
import { Task, TaskStatusFilter, Priority, SortOption, AISummaryData } from './types';
import { INITIAL_TASKS } from './data/initialTasks';
import { fetchAISummary, generateLocalAISummary } from './utils/aiSummary';
import { Header } from './components/Header';
import { PageHeading } from './components/PageHeading';
import { AISummaryCard } from './components/AISummaryCard';
import { TaskFilters } from './components/TaskFilters';
import { TaskList } from './components/TaskList';
import { TaskModal } from './components/TaskModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { RotateCcw } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'apex_tasks_prototype_v1';

export default function App() {
  // Initialize state from LocalStorage or Fallback to initial dummy data
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_TASKS;
  });

  // Filter & Search States
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [searchQuery, setSearchQuery] = useState('');

  // AI Summary (Gemini via /api/ai-summary)
  const [aiSummary, setAiSummary] = useState<AISummaryData>(() => generateLocalAISummary(tasks, 0));
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const aiRequestId = useRef(0);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  // Sync tasks to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks state:', e);
    }
  }, [tasks]);

  // Fetch Gemini summary when tasks change or user refreshes
  useEffect(() => {
    const requestId = ++aiRequestId.current;
    const timer = window.setTimeout(async () => {
      setAiLoading(true);
      setAiError(null);
      try {
        const summary = await fetchAISummary(tasks);
        if (aiRequestId.current === requestId) {
          setAiSummary(summary);
        }
      } catch (error) {
        if (aiRequestId.current === requestId) {
          const message = error instanceof Error ? error.message : 'Failed to load AI summary';
          setAiError(message);
          setAiSummary(generateLocalAISummary(tasks, refreshIndex));
        }
      } finally {
        if (aiRequestId.current === requestId) {
          setAiLoading(false);
        }
      }
    }, refreshIndex === 0 ? 0 : 150);

    return () => window.clearTimeout(timer);
  }, [tasks, refreshIndex]);

  const handleRefreshAISummary = () => {
    setRefreshIndex((prev) => prev + 1);
  };

  // Task Mutations
  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleSaveTask = (
    taskData: Omit<Task, 'id' | 'completed' | 'createdAt'>,
    editingTaskId?: string
  ) => {
    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((t) => (t.id === editingTaskId ? { ...t, ...taskData } : t))
      );
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        ...taskData,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    }
  };

  const handleDeleteConfirm = () => {
    if (deletingTask) {
      setTasks((prev) => prev.filter((t) => t.id !== deletingTask.id));
      setDeletingTask(null);
    }
  };

  const handleResetToDemoData = () => {
    if (window.confirm('Reset workspace tasks to default demo data?')) {
      setTasks(INITIAL_TASKS);
      setSearchQuery('');
      setStatusFilter('all');
      setPriorityFilter('all');
    }
  };

  // Tab count stats
  const allCount = tasks.length;
  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  // Filter & Sort tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        // Status filter
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;

        // Priority filter
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const titleMatch = task.title.toLowerCase().includes(q);
          const descMatch = (task.description || '').toLowerCase().includes(q);
          if (!titleMatch && !descMatch) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate') {
          return (a.dueDate || '').localeCompare(b.dueDate || '');
        }
        if (sortBy === 'priority') {
          const priorityWeights = { high: 1, medium: 2, low: 3 };
          return priorityWeights[a.priority] - priorityWeights[b.priority];
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === 'createdAt') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return 0;
      });
  }, [tasks, statusFilter, priorityFilter, searchQuery, sortBy]);

  const isSearchOrFilterActive =
    searchQuery.trim().length > 0 || priorityFilter !== 'all' || statusFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
  };

  return (
    <div className="min-h-screen bg-zinc-50/80 text-zinc-900 font-sans antialiased dark:bg-zinc-950 dark:text-zinc-100 flex flex-col selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-900">
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNewTaskClick={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Heading & Main Action */}
        <PageHeading
          activeCount={activeCount}
          onNewTaskClick={() => {
            setEditingTask(null);
            setIsTaskModalOpen(true);
          }}
        />

        {/* AI-Generated Summary Card */}
        <AISummaryCard
          summary={aiSummary}
          onRefresh={handleRefreshAISummary}
          isLoading={aiLoading}
          error={aiError}
        />

        {/* Task Filter Toolbar */}
        <TaskFilters
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          allCount={allCount}
          activeCount={activeCount}
          completedCount={completedCount}
        />

        {/* Task List / Cards */}
        <TaskList
          tasks={filteredTasks}
          isSearchOrFilterActive={isSearchOrFilterActive}
          onToggleComplete={handleToggleComplete}
          onEdit={(task) => {
            setEditingTask(task);
            setIsTaskModalOpen(true);
          }}
          onDeleteRequest={(task) => {
            setDeletingTask(task);
            setIsDeleteModalOpen(true);
          }}
          onNewTaskClick={() => {
            setEditingTask(null);
            setIsTaskModalOpen(true);
          }}
          onResetFilters={handleResetFilters}
        />
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-200/60 bg-white/50 py-6 dark:border-zinc-800/60 dark:bg-zinc-950/50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8 text-xs text-zinc-400 dark:text-zinc-500">
          <div>
            Apex Tasks Prototype • AI-Ready Frontend Architecture
          </div>
          <button
            type="button"
            onClick={handleResetToDemoData}
            className="inline-flex items-center gap-1 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
            title="Reset default tasks"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset demo data</span>
          </button>
        </div>
      </footer>

      {/* Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        task={deletingTask}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingTask(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
