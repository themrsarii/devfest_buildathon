import { useState, FormEvent } from 'react';
import {
  Inbox,
  Sun,
  Calendar,
  Star,
  CheckCircle2,
  Plus,
  X,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ActiveView, Project, SmartView, Task } from '../types';
import { isToday, isUpcoming, isOverdue } from '../utils/dates';
import { PROJECT_COLORS } from '../data/initialData';

interface SidebarProps {
  tasks: Task[];
  projects: Project[];
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onAddProject: (name: string, color: string) => void;
  onDeleteProject: (projectId: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  tasks,
  projects,
  activeView,
  onSelectView,
  onAddProject,
  onDeleteProject,
  isOpen,
  onClose,
}: SidebarProps) {
  const [addingProject, setAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectColor, setNewProjectColor] = useState(PROJECT_COLORS[0]);

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const completionRate = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const smartItems: {
    id: SmartView;
    label: string;
    icon: typeof Inbox;
    count: number;
    accent: string;
  }[] = [
    {
      id: 'inbox',
      label: 'All Tasks',
      icon: Inbox,
      count: activeTasks.length,
      accent: 'text-teal-700',
    },
    {
      id: 'today',
      label: 'Today',
      icon: Sun,
      count: activeTasks.filter((t) => isToday(t.dueDate) || isOverdue(t.dueDate)).length,
      accent: 'text-amber-600',
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: Calendar,
      count: activeTasks.filter((t) => isUpcoming(t.dueDate)).length,
      accent: 'text-blue-600',
    },
    {
      id: 'starred',
      label: 'Important',
      icon: Star,
      count: activeTasks.filter((t) => t.starred).length,
      accent: 'text-rose-600',
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: CheckCircle2,
      count: completedCount,
      accent: 'text-emerald-600',
    },
  ];

  const handleCreateProject = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    onAddProject(trimmed, newProjectColor);
    setNewProjectName('');
    setNewProjectColor(PROJECT_COLORS[(projects.length + 1) % PROJECT_COLORS.length]);
    setAddingProject(false);
  };

  const isActiveSmart = (id: SmartView) => activeView.type === 'smart' && activeView.id === id;
  const isActiveProject = (id: string) => activeView.type === 'project' && activeView.id === id;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#f2f0ea] border-r border-stone-200/80">
      <div className="flex items-center justify-between px-5 pt-6 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-stone-900">Clarity</div>
            <div className="text-[11px] text-stone-500">Personal Workspace</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/70 hover:text-stone-800 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <nav className="space-y-0.5" aria-label="Views">
          {smartItems.map((item) => {
            const Icon = item.icon;
            const active = isActiveSmart(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView({ type: 'smart', id: item.id });
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'bg-white font-medium text-stone-900 shadow-sm ring-1 ring-stone-200/70'
                    : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? item.accent : 'text-stone-400'}`} />
                  {item.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    active
                      ? 'bg-stone-100 text-stone-700'
                      : 'text-stone-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-7">
          <div className="flex items-center justify-between px-3 pb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Projects
            </span>
            <button
              type="button"
              onClick={() => setAddingProject((prev) => !prev)}
              className="rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-200/70 hover:text-stone-700"
              title="New project"
              aria-label="New project"
            >
              {addingProject ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            </button>
          </div>

          {addingProject && (
            <form
              onSubmit={handleCreateProject}
              className="mb-2 rounded-xl bg-white p-3 shadow-sm ring-1 ring-stone-200"
            >
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Project name..."
                autoFocus
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
              <div className="mt-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {PROJECT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewProjectColor(color)}
                      className={`h-4 w-4 rounded-full transition-transform ${
                        newProjectColor === color ? 'scale-110 ring-2 ring-stone-400 ring-offset-1' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Select color ${color}`}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={!newProjectName.trim()}
                className="mt-2.5 w-full rounded-lg bg-stone-900 py-1.5 text-xs font-medium text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add Project
              </button>
            </form>
          )}

          <div className="space-y-0.5">
            {projects.map((project) => {
              const count = activeTasks.filter((t) => t.projectId === project.id).length;
              const active = isActiveProject(project.id);
              return (
                <div
                  key={project.id}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                    active
                      ? 'bg-white font-medium text-stone-900 shadow-sm ring-1 ring-stone-200/70'
                      : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectView({ type: 'project', id: project.id });
                      onClose();
                    }}
                    className="flex flex-1 items-center gap-2.5 truncate text-left"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="truncate">{project.name}</span>
                  </button>
                  <div className="flex items-center gap-1">
                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        className="hidden rounded p-0.5 text-stone-400 hover:bg-stone-200 hover:text-rose-600 group-hover:block"
                        title="Delete project"
                        aria-label={`Delete ${project.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                        active ? 'bg-stone-100 text-stone-700' : 'text-stone-400'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-stone-200/80 p-4">
        <div className="rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-stone-200/70">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-stone-700">Overall Progress</span>
            <span className="font-semibold tabular-nums text-teal-700">{completionRate}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-stone-500">
            {completedCount} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'} done
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/30 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-72 max-w-[82vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
