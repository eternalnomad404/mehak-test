import React from 'react';
import { Plus } from 'lucide-react';

interface PageHeadingProps {
  onNewTaskClick: () => void;
  activeCount: number;
}

export const PageHeading: React.FC<PageHeadingProps> = ({ onNewTaskClick, activeCount }) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between py-2">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            My Tasks
          </h1>
          <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {activeCount} active
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Stay on top of what needs to get done.
        </p>
      </div>

      <button
        onClick={onNewTaskClick}
        type="button"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-xs hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 active:scale-[0.98] transition-all cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>New Task</span>
      </button>
    </div>
  );
};
