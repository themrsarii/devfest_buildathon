import { useEffect, useState, FormEvent } from 'react';
import {
  X,
  Plus,
  Check,
  Trash2,
  Calendar,
  Flag,
  Star,
} from 'lucide-react';
import { Priority, Project, Subtask, Task } from '../types';

interface TaskModalProps {
  task: Task | null;
  projects: Project[];
  onClose: () => void;
  onSave: (updated: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskModal({ task, projects, onClose, onSave, onDelete }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('low');
  const [dueDate, setDueDate] = useState<string>('');
  const [projectId, setProjectId] = useState('');
  const [starred, setStarred] = useState(false);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setNotes(task.notes);
      setPriority(task.priority);
      setDueDate(task.dueDate ?? '');
      setProjectId(task.projectId);
      setStarred(task.starred);
      setSubtasks(task.subtasks);
      setNewSubtask('');
    }
  }, [task]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (task) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task) return null;

  const handleAddSubtask = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: trimmed, completed: false },
    ]);
    setNewSubtask('');
  };

  const toggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const deleteSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    onSave({
      ...task,
      title: trimmedTitle,
      notes: notes.trim(),
      priority,
      dueDate: dueDate || null,
      projectId,
      starred,
      subtasks,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-stone-900/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-stone-200"
        role="dialog"
        aria-modal="true"
        aria-label="Edit task"
      >
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Task Details
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setStarred((prev) => !prev)}
              className={`rounded-lg p-1.5 transition-colors ${
                starred ? 'text-amber-500 hover:bg-amber-50' : 'text-stone-400 hover:bg-stone-100'
              }`}
              aria-label="Toggle important"
            >
              <Star className={`h-4 w-4 ${starred ? 'fill-amber-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete(task.id);
                onClose();
              }}
              className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              aria-label="Delete task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
              aria-label="Close dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              className="w-full border-0 bg-transparent text-lg font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none"
            />
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes, links, or details..."
              rows={3}
              className="mt-2 w-full resize-none rounded-xl border border-stone-200 bg-stone-50/60 px-3 py-2.5 text-sm text-stone-700 placeholder:text-stone-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                <Calendar className="h-3 w-3" />
                Due Date
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-800 focus:border-teal-600 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                <Flag className="h-3 w-3" />
                Priority
              </span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Project
              </span>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-stone-800 focus:border-teal-600 focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Subtasks
              </span>
              {subtasks.length > 0 && (
                <span className="text-[11px] text-stone-500">
                  {subtasks.filter((s) => s.completed).length}/{subtasks.length} done
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center gap-2.5 rounded-xl border border-stone-100 bg-stone-50/70 px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleSubtask(sub.id)}
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      sub.completed
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-stone-300 bg-white text-transparent hover:border-teal-600'
                    }`}
                    aria-label="Toggle subtask"
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      sub.completed ? 'text-stone-400 line-through' : 'text-stone-700'
                    }`}
                  >
                    {sub.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSubtask(sub.id)}
                    className="rounded p-1 text-stone-400 hover:bg-stone-200/70 hover:text-rose-600"
                    aria-label="Remove subtask"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="mt-2 flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a checklist step..."
                className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newSubtask.trim()}
                className="inline-flex items-center gap-1 rounded-xl bg-stone-100 px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-200 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-stone-100 bg-stone-50/70 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-200/70"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim()}
            className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-teal-800 disabled:opacity-40"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
