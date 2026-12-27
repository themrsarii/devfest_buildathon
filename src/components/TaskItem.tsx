import {
  Check,
  Calendar,
  Star,
  Trash2,
  ListChecks,
  Flag,
  AlertCircle,
} from 'lucide-react';
import { Priority, Project, Task } from '../types';
import { formatDueDate, isOverdue, isToday } from '../utils/dates';

interface TaskItemProps {
  task: Task;
  project?: Project;
  onToggle: (id: string) => void;
  onToggleStar: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_STYLES: Record<Priority, { label: string; dot: string; text: string; ring: string }> = {
  high: {
    label: 'High',
    dot: 'text-rose-600',
    text: 'text-rose-700 bg-rose-50 ring-rose-200/70',
    ring: 'border-rose-400 hover:border-rose-500',
  },
  medium: {
    label: 'Medium',
    dot: 'text-amber-600',
    text: 'text-amber-700 bg-amber-50 ring-amber-200/70',
    ring: 'border-amber-400 hover:border-amber-500',
  },
  low: {
    label: 'Low',
    dot: 'text-stone-400',
    text: 'text-stone-600 bg-stone-100 ring-stone-200/70',
    ring: 'border-stone-300 hover:border-teal-600',
  },
};

export function TaskItem({
  task,
  project,
  onToggle,
  onToggleStar,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const overdue = !task.completed && isOverdue(task.dueDate);
  const dueToday = !task.completed && isToday(task.dueDate);
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const priorityStyle = PRIORITY_STYLES[task.priority];

  return (
    <div
      className={`group flex items-start gap-3.5 rounded-2xl border bg-white px-4 py-3.5 transition-all ${
        task.completed
          ? 'border-stone-200/70 bg-stone-50/70 opacity-75'
          : 'border-stone-200/90 shadow-[0_1px_2px_rgba(28,25,23,0.03)] hover:border-stone-300 hover:shadow-[0_4px_12px_rgba(28,25,23,0.05)]'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.75px] transition-all ${
          task.completed
            ? 'border-teal-600 bg-teal-600 text-white'
            : `${priorityStyle.ring} bg-white text-transparent hover:bg-stone-50`
        }`}
        aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
      >
        <Check className="h-3 w-3 stroke-[3]" />
      </button>

      <button
        type="button"
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 text-left focus:outline-none"
      >
        <div
          className={`text-[15px] font-medium leading-snug transition-colors ${
            task.completed ? 'text-stone-400 line-through' : 'text-stone-900'
          }`}
        >
          {task.title}
        </div>

        {task.notes && (
          <p className="mt-1 line-clamp-1 text-xs text-stone-500">{task.notes}</p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${
                overdue
                  ? 'bg-rose-50 text-rose-700 ring-rose-200/80'
                  : dueToday
                    ? 'bg-teal-50 text-teal-700 ring-teal-200/80'
                    : 'bg-stone-50 text-stone-600 ring-stone-200/70'
              }`}
            >
              {overdue ? (
                <AlertCircle className="h-3 w-3" />
              ) : (
                <Calendar className="h-3 w-3" />
              )}
              {formatDueDate(task.dueDate)}
            </span>
          )}

          {task.priority !== 'low' && !task.completed && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${priorityStyle.text}`}
            >
              <Flag className="h-2.5 w-2.5" />
              {priorityStyle.label}
            </span>
          )}

          {project && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-50 px-2 py-0.5 font-medium text-stone-600 ring-1 ring-inset ring-stone-200/70">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              {project.name}
            </span>
          )}

          {task.subtasks.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-stone-500">
              <ListChecks className="h-3 w-3" />
              {completedSubtasks}/{task.subtasks.length}
            </span>
          )}
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={() => onToggleStar(task.id)}
          className={`rounded-lg p-1.5 transition-colors ${
            task.starred
              ? 'text-amber-500 hover:bg-amber-50'
              : 'text-stone-300 hover:bg-stone-100 hover:text-stone-600 lg:opacity-0 lg:group-hover:opacity-100'
          }`}
          aria-label={task.starred ? 'Remove from important' : 'Mark as important'}
        >
          <Star className={`h-4 w-4 ${task.starred ? 'fill-amber-400' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="rounded-lg p-1.5 text-stone-300 transition-colors hover:bg-rose-50 hover:text-rose-600 lg:opacity-0 lg:group-hover:opacity-100"
          aria-label="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
