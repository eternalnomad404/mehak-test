import React from 'react';
import { Task } from '../types';
import { TaskItem } from './TaskItem';
import { EmptyState } from './EmptyState';

interface TaskListProps {
  tasks: Task[];
  isSearchOrFilterActive: boolean;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
  onNewTaskClick: () => void;
  onResetFilters: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isSearchOrFilterActive,
  onToggleComplete,
  onEdit,
  onDeleteRequest,
  onNewTaskClick,
  onResetFilters,
}) => {
  if (tasks.length === 0) {
    return (
      <EmptyState
        isSearchOrFilterActive={isSearchOrFilterActive}
        onNewTaskClick={onNewTaskClick}
        onResetFilters={onResetFilters}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDeleteRequest={onDeleteRequest}
        />
      ))}
    </div>
  );
};
