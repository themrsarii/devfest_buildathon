import { useEffect, useMemo, useState, FormEvent } from 'react';
import {
  Menu,
  Plus,
  Search,
  X,
  ArrowUpDown,
  Calendar,
  Flag,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { ActiveView, Priority, Project, SortOption, Task } from './types';
import { INITIAL_PROJECTS, INITIAL_TASKS } from './data/initialData';
import { getTodayISO, isOverdue, isToday, isUpcoming } from './utils/dates';
import { Sidebar } from './components/Sidebar';
import { TaskItem } from './components/TaskItem';
import { TaskModal } from './components/TaskModal';
import { EmptyState } from './components/EmptyState';

const TASKS_STORAGE_KEY = 'clarity-tasks-v1';
const PROJECTS_STORAGE_KEY = 'clarity-projects-v1';

const PRIORITY_RANK: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [activeView, setActiveView] = useState<ActiveView>({ type: 'smart', id: 'inbox' });
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [quickTitle, setQuickTitle] = useState('');
  const [quickDueDate, setQuickDueDate] = useState<string>('');
  const [quickPriority, setQuickPriority] = useState<Priority>('low');
  const [quickProjectId, setQuickProjectId] = useState<string>(projects[0]?.id ?? 'personal');

  const [deletedTask, setDeletedTask] = useState<Task | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects]);

  useEffect(() => {
    if (activeView.type === 'project') {
      setQuickProjectId(activeView.id);
    } else if (!projects.some((p) => p.id === quickProjectId)) {
      setQuickProjectId(projects[0]?.id ?? 'personal');
    }
  }, [activeView, projects, quickProjectId]);

  useEffect(() => {
    if (!deletedTask) return;
    const timer = window.setTimeout(() => setDeletedTask(null), 5000);
    return () => window.clearTimeout(timer);
  }, [deletedTask]);

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const viewMeta = useMemo(() => {
    if (activeView.type === 'project') {
      const project = projectMap.get(activeView.id);
      return {
        title: project?.name ?? 'Project',
        subtitle: 'Tasks organized in this project',
        color: project?.color ?? '#0f766e',
      };
    }
    switch (activeView.id) {
      case 'today':
        return {
          title: 'Today',
          subtitle: new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          }),
          color: '#d97706',
        };
      case 'upcoming':
        return {
          title: 'Upcoming',
          subtitle: 'Scheduled for tomorrow and beyond',
          color: '#2563eb',
        };
      case 'starred':
        return {
          title: 'Important',
          subtitle: 'Your starred, high-focus items',
          color: '#e11d48',
        };
      case 'completed':
        return {
          title: 'Completed',
          subtitle: 'Review what you have accomplished',
          color: '#059669',
        };
      case 'inbox':
      default:
        return {
          title: 'All Tasks',
          subtitle: 'Stay clear on everything ahead',
          color: '#0f766e',
        };
    }
  }, [activeView, projectMap]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = tasks.filter((task) => {
      if (activeView.type === 'project') {
        if (task.projectId !== activeView.id || task.completed) return false;
      } else {
        switch (activeView.id) {
          case 'inbox':
            if (task.completed) return false;
            break;
          case 'today':
            if (task.completed || (!isToday(task.dueDate) && !isOverdue(task.dueDate))) return false;
            break;
          case 'upcoming':
            if (task.completed || !isUpcoming(task.dueDate)) return false;
            break;
          case 'starred':
            if (task.completed || !task.starred) return false;
            break;
          case 'completed':
            if (!task.completed) return false;
            break;
        }
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      if (query) {
        const haystack = `${task.title} ${task.notes} ${projectMap.get(task.projectId)?.name ?? ''}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (a.starred !== b.starred && activeView.type !== 'smart') {
        return a.starred ? -1 : 1;
      }
      switch (sortBy) {
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        case 'priority':
          return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        case 'title':
          return a.title.localeCompare(b.title);
        case 'createdAt':
          return b.createdAt.localeCompare(a.createdAt);
        case 'manual':
        default:
          return 0;
      }
    });
  }, [tasks, activeView, priorityFilter, searchQuery, sortBy, projectMap]);

  const handleQuickAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;

    const defaultDue =
      quickDueDate ||
      (activeView.type === 'smart' && activeView.id === 'today' ? getTodayISO() : null);

    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      notes: '',
      completed: false,
      starred: activeView.type === 'smart' && activeView.id === 'starred',
      priority: quickPriority,
      dueDate: defaultDue,
      projectId: quickProjectId || projects[0]?.id || 'personal',
      subtasks: [],
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    setTasks((prev) => [newTask, ...prev]);
    setQuickTitle('');
    setQuickDueDate('');
    setQuickPriority('low');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: !task.completed ? new Date().toISOString() : null,
            }
          : task
      )
    );
  };

  const handleToggleStar = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, starred: !task.starred } : task))
    );
  };

  const handleSaveTask = (updated: Task) => {
    setTasks((prev) => prev.map((task) => (task.id === updated.id ? updated : task)));
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    setDeletedTask(target);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUndoDelete = () => {
    if (!deletedTask) return;
    setTasks((prev) => [deletedTask, ...prev]);
    setDeletedTask(null);
  };

  const handleAddProject = (name: string, color: string) => {
    const id = `proj-${Date.now()}`;
    setProjects((prev) => [...prev, { id, name, color }]);
    setActiveView({ type: 'project', id });
  };

  const handleDeleteProject = (projectId: string) => {
    if (projects.length <= 1) return;
    const fallbackId = projects.find((p) => p.id !== projectId)?.id ?? 'personal';
    setTasks((prev) =>
      prev.map((t) => (t.projectId === projectId ? { ...t, projectId: fallbackId } : t))
    );
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (activeView.type === 'project' && activeView.id === projectId) {
      setActiveView({ type: 'smart', id: 'inbox' });
    }
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  const showQuickAdd = !(activeView.type === 'smart' && activeView.id === 'completed');
  const completedInView = tasks.filter((t) => t.completed).length;

  return (
    <div className="flex min-h-screen bg-[#f7f6f2] text-stone-900">
      <Sidebar
        tasks={tasks}
        projects={projects}
        activeView={activeView}
        onSelectView={setActiveView}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-[#f7f6f2]/90 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-stone-200 bg-white p-2 text-stone-600 shadow-sm hover:bg-stone-50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  {activeView.type === 'project' && (
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: viewMeta.color }}
                    />
                  )}
                  <h1 className="truncate text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">
                    {viewMeta.title}
                  </h1>
                  <span className="rounded-full bg-stone-200/70 px-2.5 py-0.5 text-xs font-medium tabular-nums text-stone-600">
                    {filteredTasks.length}
                  </span>
                </div>
                <p className="truncate text-xs text-stone-500 sm:text-sm">{viewMeta.subtitle}</p>
              </div>
            </div>

            {activeView.type === 'smart' && activeView.id === 'completed' && completedInView > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                className="shrink-0 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 shadow-sm transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                Clear All
              </button>
            )}
          </div>
        </header>

        <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-8">
          {showQuickAdd && (
            <form
              onSubmit={handleQuickAdd}
              className="mb-6 rounded-2xl border border-stone-200/90 bg-white p-3 shadow-sm transition-all focus-within:border-teal-600/70 focus-within:ring-4 focus-within:ring-teal-600/10"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                  <Plus className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder={`Add a task to ${viewMeta.title}...`}
                  className="min-w-0 flex-1 bg-transparent py-1 text-[15px] text-stone-900 placeholder:text-stone-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!quickTitle.trim()}
                  className="shrink-0 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Add
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2.5 pl-9">
                <label className="inline-flex items-center gap-1 rounded-lg bg-stone-50 px-2 py-1 text-xs text-stone-600 ring-1 ring-inset ring-stone-200/80">
                  <Calendar className="h-3 w-3 text-stone-400" />
                  <input
                    type="date"
                    value={quickDueDate}
                    onChange={(e) => setQuickDueDate(e.target.value)}
                    className="bg-transparent text-xs text-stone-700 focus:outline-none"
                    aria-label="Due date"
                  />
                </label>

                <label className="inline-flex items-center gap-1 rounded-lg bg-stone-50 px-2 py-1 text-xs text-stone-600 ring-1 ring-inset ring-stone-200/80">
                  <Flag className="h-3 w-3 text-stone-400" />
                  <select
                    value={quickPriority}
                    onChange={(e) => setQuickPriority(e.target.value as Priority)}
                    className="bg-transparent text-xs text-stone-700 focus:outline-none"
                    aria-label="Priority"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>

                <select
                  value={quickProjectId}
                  onChange={(e) => setQuickProjectId(e.target.value)}
                  className="rounded-lg bg-stone-50 px-2 py-1 text-xs text-stone-700 ring-1 ring-inset ring-stone-200/80 focus:outline-none"
                  aria-label="Project"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </form>
          )}

          <div className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full rounded-xl border border-stone-200/90 bg-white py-2 pl-9 pr-8 text-sm text-stone-800 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-stone-200/90 bg-white p-0.5">
                {(['all', 'high', 'medium', 'low'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriorityFilter(level)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                      priorityFilter === level
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-2.5 py-1.5 text-xs text-stone-600">
                <ArrowUpDown className="h-3.5 w-3.5 text-stone-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent font-medium text-stone-700 focus:outline-none"
                  aria-label="Sort tasks"
                >
                  <option value="dueDate">Due Date</option>
                  <option value="priority">Priority</option>
                  <option value="title">Title</option>
                  <option value="createdAt">Newest</option>
                </select>
              </label>
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <EmptyState
              title={
                searchQuery || priorityFilter !== 'all'
                  ? 'No matching tasks'
                  : activeView.type === 'smart' && activeView.id === 'completed'
                    ? 'No completed tasks yet'
                    : 'You are all caught up'
              }
              description={
                searchQuery || priorityFilter !== 'all'
                  ? 'Try adjusting your search query or clearing the priority filter.'
                  : activeView.type === 'smart' && activeView.id === 'completed'
                    ? 'Tasks you check off will appear here so you can review your progress.'
                    : 'Add a new task above to keep your day moving smoothly.'
              }
            />
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  project={projectMap.get(task.projectId)}
                  onToggle={handleToggleTask}
                  onToggleStar={handleToggleStar}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <TaskModal
        task={editingTask}
        projects={projects}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      {deletedTask && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-stone-900 px-4 py-3 text-sm text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-teal-400" />
          <span className="max-w-[200px] truncate">Deleted "{deletedTask.title}"</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            <RotateCcw className="h-3 w-3" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => setDeletedTask(null)}
            className="rounded p-0.5 text-stone-400 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
