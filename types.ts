

import React from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: 'Admin' | 'Member';
}

export enum TaskPriority {
  Urgent = 'Urgent',
  High = 'High',
  Normal = 'Normal',
  Low = 'Low',
}

export enum TaskStatus {
  Backlog = 'Backlog',
  Todo = 'To Do',
  InProgress = 'In Progress',
  Done = 'Done',
}

export interface Comment {
  id: string;
  author: User;
  text: string;
  timestamp: string;
}

export type ViewMode = 'dashboard' | 'board' | 'table' | 'calendar' | 'gantt' | 'timeline' | 'workload' | 'mindmap';
export type DueDateFilter = 'all' | 'overdue' | 'today' | 'week' | 'none';

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

export enum DocumentType {
    GoogleDoc = 'Google Doc',
    GoogleSheet = 'Google Sheet',
    PDF = 'PDF',
    Image = 'Image',
    Link = 'Link',
}

export interface Document {
    id: string;
    name: string;
    type: DocumentType;
    url: string;
}

export interface Department {
    id: string;
    name: string;
    color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string | null;
  dueDate: string | null;
  assignees: User[];
  comments: Comment[];
  attachments: Document[];
  listId: string;
  location?: Location;
  dependencies?: string[];
  parentId?: string;
  subtasks?: string[];
  departmentId?: string;
}

export interface TaskList {
  id: string;
  name: string;
  tasks: string[]; // array of task IDs
}

export interface Space {
  id: string;
  name: string;
  icon: React.ReactNode;
  lists: TaskList[];
  description?: string;
  charterUrl?: string;
  assetsUrl?: string;
  departmentId?: string;
}

export interface Team {
    id: string;
    name: string;
    memberIds: string[];
}

export type AppState = {
  users: Record<string, User>;
  spaces: Space[];
  tasks: Record<string, Task>;
  teams: Team[];
  departments: Department[];
};