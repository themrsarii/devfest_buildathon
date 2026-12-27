import { Project, Task } from '../types';

const formatDateOffset = (days: number): string => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const INITIAL_PROJECTS: Project[] = [
  { id: 'personal', name: 'Personal', color: '#0f766e' },
  { id: 'work', name: 'Work', color: '#2563eb' },
  { id: 'errands', name: 'Errands', color: '#d97706' },
  { id: 'reading', name: 'Reading', color: '#7c3aed' },
];

export const PROJECT_COLORS = [
  '#0f766e',
  '#2563eb',
  '#d97706',
  '#7c3aed',
  '#e11d48',
  '#059669',
  '#4f46e5',
  '#57534e',
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Finalize Q2 product roadmap slides',
    notes: 'Double-check timeline estimates with engineering and highlight the onboarding improvements.',
    completed: false,
    starred: true,
    priority: 'high',
    dueDate: formatDateOffset(0),
    projectId: 'work',
    subtasks: [
      { id: 'sub-1', title: 'Update milestone dates', completed: true },
      { id: 'sub-2', title: 'Export summary chart', completed: false },
      { id: 'sub-3', title: 'Share draft with Maya for review', completed: false },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    completedAt: null,
  },
  {
    id: 'task-2',
    title: 'Pick up fresh groceries for dinner',
    notes: 'Lemons, basil, cherry tomatoes, sourdough loaf, and olive oil.',
    completed: false,
    starred: false,
    priority: 'medium',
    dueDate: formatDateOffset(0),
    projectId: 'errands',
    subtasks: [
      { id: 'sub-4', title: 'Fresh basil and tomatoes', completed: false },
      { id: 'sub-5', title: 'Sourdough from bakery', completed: false },
    ],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    completedAt: null,
  },
  {
    id: 'task-3',
    title: 'Book annual dental checkup',
    notes: 'Prefer an early morning slot on Tuesday or Thursday.',
    completed: false,
    starred: false,
    priority: 'low',
    dueDate: formatDateOffset(2),
    projectId: 'personal',
    subtasks: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    completedAt: null,
  },
  {
    id: 'task-4',
    title: 'Read chapters 4–5 of The Design of Everyday Things',
    notes: 'Take quick notes on affordances and signifiers for the team workshop.',
    completed: false,
    starred: true,
    priority: 'medium',
    dueDate: formatDateOffset(4),
    projectId: 'reading',
    subtasks: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    completedAt: null,
  },
  {
    id: 'task-5',
    title: 'Reply to client feedback email',
    notes: 'Confirm the revised color tokens and schedule the handoff call.',
    completed: false,
    starred: false,
    priority: 'high',
    dueDate: formatDateOffset(-1),
    projectId: 'work',
    subtasks: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    completedAt: null,
  },
  {
    id: 'task-6',
    title: 'Morning 5km run along the park loop',
    notes: 'Easy recovery pace, remember to stretch afterwards.',
    completed: true,
    starred: false,
    priority: 'low',
    dueDate: formatDateOffset(0),
    projectId: 'personal',
    subtasks: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];
