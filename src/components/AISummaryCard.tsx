import React from 'react';
import { Sparkles, RefreshCw, AlertCircle, CheckCircle2, Clock, ListTodo, ArrowUpRight } from 'lucide-react';
import { AISummaryData } from '../types';

interface AISummaryCardProps {
  summary: AISummaryData;
  onRefresh: () => void;
  isLoading?: boolean;
  error?: string | null;
}

export const AISummaryCard: React.FC<AISummaryCardProps> = ({
  summary,
  onRefresh,
  isLoading = false,
  error = null,
}) => {
  const handleRefreshClick = () => {
    if (isLoading) return;
    onRefresh();
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-b from-indigo-50/40 via-white to-white p-5 sm:p-6 shadow-xs dark:border-indigo-950/50 dark:from-indigo-950/20 dark:via-zinc-900/90 dark:to-zinc-900 transition-all">
      {/* Top subtle highlight line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-400 opacity-80" />

      {/* Header section */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              AI Summary
            </h2>
            <span className="hidden sm:inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10 dark:bg-indigo-950/80 dark:text-indigo-300 dark:ring-indigo-400/20">
              {summary.headline}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500 hidden md:inline">
            {summary.lastUpdated}
          </span>
          <button
            onClick={handleRefreshClick}
            type="button"
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200/80 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            title="Re-synthesize task insights with Gemini"
          >
            <RefreshCw className={`h-3 w-3 text-indigo-600 dark:text-indigo-400 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Asking Gemini…' : 'Refresh summary'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          Gemini unavailable — showing local fallback. {error}
        </div>
      )}

      {/* Narrative Paragraph */}
      <div className="py-2">
        <p className={`text-xs sm:text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 font-normal ${isLoading ? 'opacity-60' : ''}`}>
          {summary.narrative}
        </p>
      </div>

      {/* Suggested Top Focus Tag if available */}
      {summary.topFocus && (
        <div className="mt-2.5 mb-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50/80 px-3 py-1.5 text-xs font-medium text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200 border border-indigo-100 dark:border-indigo-900/50 max-w-full">
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <span className="truncate">
            <strong className="font-semibold">Suggested Focus:</strong> {summary.topFocus}
          </span>
        </div>
      )}

      {/* Compact Insights Stats Grid */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
        <div className="flex items-center gap-2.5 rounded-lg bg-zinc-50/80 p-2.5 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/40">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-200/60 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <ListTodo className="h-4 w-4" />
          </div>
          <div>
            <div className="text-base font-semibold leading-none text-zinc-900 dark:text-zinc-100">
              {summary.stats.activeCount}
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
              Active tasks
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-lg bg-amber-50/50 p-2.5 dark:bg-amber-950/20 border border-amber-100/80 dark:border-amber-900/30">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <div className="text-base font-semibold leading-none text-amber-900 dark:text-amber-200">
              {summary.stats.highPriorityCount}
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">
              High priority
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-lg bg-rose-50/50 p-2.5 dark:bg-rose-950/20 border border-rose-100/80 dark:border-rose-900/30">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <div className="text-base font-semibold leading-none text-rose-900 dark:text-rose-200">
              {summary.stats.overdueCount}
            </div>
            <div className="text-[11px] text-rose-700 dark:text-rose-400 mt-1">
              Overdue
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-lg bg-emerald-50/50 p-2.5 dark:bg-emerald-950/20 border border-emerald-100/80 dark:border-emerald-900/30">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <div className="text-base font-semibold leading-none text-emerald-900 dark:text-emerald-200">
              {summary.stats.completedThisWeekCount}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">
              Completed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
