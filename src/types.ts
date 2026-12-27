export type Priority = 'low' | 'medium' | 'high';

export type SmartView = 'inbox' | 'today' | 'upcoming' | 'starred' | 'completed';

export type SortOption = 'manual' | 'dueDate' | 'priority' | 'title' | 'createdAt';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  starred: boolean;
  priority: Priority;
  dueDate: string | null;
  projectId: string;
  subtasks: Subtask[];
  createdAt: string;
  completedAt: string | null;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export type ActiveView =
  | { type: 'smart'; id: SmartView }
  | { type: 'project'; id: string };
