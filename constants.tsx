

import React from 'react';
import { AppState, TaskPriority, TaskStatus, User, Team, DocumentType, Department } from './types';
import { Icon } from './components/common/Icon';

const initialUsers: Record<string, User> = {
  'user-1': { id: 'user-1', name: 'Alex Johnson', email: 'alex@inadprojects.flow', avatarUrl: 'https://picsum.photos/seed/alex/40/40', role: 'Admin' },
  'user-2': { id: 'user-2', name: 'Maria Garcia', email: 'maria@inadprojects.flow', avatarUrl: 'https://picsum.photos/seed/maria/40/40', role: 'Member' },
  'user-3': { id: 'user-3', name: 'James Smith', email: 'james@inadprojects.flow', avatarUrl: 'https://picsum.photos/seed/james/40/40', role: 'Member' },
  'user-4': { id: 'user-4', name: 'Li Wei', email: 'li@inadprojects.flow', avatarUrl: 'https://picsum.photos/seed/li/40/40', role: 'Member' },
};

export const CURRENT_USER_ID = 'user-1';

export const TEAMS: Team[] = [
    { id: 'team-1', name: 'Engineering', memberIds: ['user-3', 'user-4'] },
    { id: 'team-2', name: 'Product & Design', memberIds: ['user-1', 'user-2'] },
];

export const DEPARTMENTS: Department[] = [
    { id: 'dept-1', name: 'Engineering', color: 'bg-blue-500' },
    { id: 'dept-2', name: 'Product', color: 'bg-purple-500' },
    { id: 'dept-3', name: 'Marketing', color: 'bg-pink-500' },
];

export const INITIAL_STATE: AppState = {
  users: initialUsers,
  tasks: {
    'task-1': {
      id: 'task-1', listId: 'list-1', title: 'Design the new landing page',
      description: 'Create a Figma mockup for the new homepage, focusing on user engagement and conversion.',
      status: TaskStatus.InProgress, priority: TaskPriority.Urgent, 
      startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-1'], initialUsers['user-2']],
      comments: [{ id: 'comment-1', author: initialUsers['user-3'], text: "Let's make sure to include the new branding guidelines.", timestamp: new Date().toISOString() }],
      attachments: [
        { id: 'doc-1', name: 'Branding Guidelines', type: DocumentType.GoogleDoc, url: 'https://docs.google.com' },
        { id: 'doc-2', name: 'Initial Wireframes', type: DocumentType.Image, url: 'https://figma.com' },
      ],
      location: { latitude: 37.7749, longitude: -122.4194, address: '1355 Market St, San Francisco, CA' },
      dependencies: [],
      subtasks: ['task-9'],
      departmentId: 'dept-2'
    },
    'task-2': {
      id: 'task-2', listId: 'list-1', title: 'Develop user authentication',
      description: 'Implement JWT-based authentication for the backend API.',
      status: TaskStatus.InProgress, priority: TaskPriority.High, 
      startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-3']],
      comments: [],
      attachments: [],
      dependencies: ['task-1'],
      subtasks: [],
      departmentId: 'dept-1'
    },
    'task-3': {
      id: 'task-3', listId: 'list-1', title: 'Setup CI/CD pipeline',
      description: 'Configure GitHub Actions to automate testing and deployment.',
      status: TaskStatus.Todo, priority: TaskPriority.High, 
      startDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-3'], initialUsers['user-4']],
      comments: [],
      attachments: [],
      dependencies: ['task-2'],
      subtasks: [],
      departmentId: 'dept-1'
    },
    'task-4': {
      id: 'task-4', listId: 'list-1', title: 'Write API documentation',
      description: 'Use Swagger/OpenAPI to document all API endpoints.',
      status: TaskStatus.Backlog, priority: TaskPriority.Normal, 
      startDate: null,
      dueDate: null,
      assignees: [initialUsers['user-4']],
      comments: [],
      attachments: [
          { id: 'doc-3', name: 'API Style Guide', type: DocumentType.PDF, url: '#' }
      ],
      dependencies: [],
      subtasks: [],
    },
    'task-5': {
      id: 'task-5', listId: 'list-2', title: 'Plan Q3 marketing campaign',
      description: 'Outline the strategy for the upcoming quarter\'s marketing initiatives.',
      status: TaskStatus.Done, priority: TaskPriority.High, 
      startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-2']],
      comments: [],
      attachments: [
          { id: 'doc-4', name: 'Campaign Brief', type: DocumentType.GoogleDoc, url: 'https://docs.google.com' },
          { id: 'doc-5', name: 'Budget Spreadsheet', type: DocumentType.GoogleSheet, url: 'https://sheets.google.com' }
      ],
      location: { latitude: 37.7941, longitude: -122.4008, address: 'One Ferry Building, San Francisco, CA' },
      dependencies: [],
      subtasks: [],
      departmentId: 'dept-3'
    },
    'task-6': {
      id: 'task-6', listId: 'list-2', title: 'Research competitors',
      description: 'Analyze the top 5 competitors and document their strengths and weaknesses.',
      status: TaskStatus.Todo, priority: TaskPriority.Normal, 
      startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-1'], initialUsers['user-2']],
      comments: [],
      attachments: [],
      dependencies: ['task-5'],
      subtasks: [],
    },
    'task-7': {
      id: 'task-7', listId: 'list-3', title: 'Fix login page bug',
      description: 'Users are reporting being unable to login with special characters in their password.',
      status: TaskStatus.InProgress, priority: TaskPriority.Urgent, 
      startDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-3']],
      comments: [{id: 'c-2', author: initialUsers['user-1'], text: "I've replicated this. It seems to be an encoding issue.", timestamp: new Date().toISOString()}],
      attachments: [],
      location: { latitude: 37.7599, longitude: -122.4148, address: 'Dolores Park, San Francisco, CA' },
      dependencies: [],
      subtasks: [],
    },
     'task-8': {
      id: 'task-8', listId: 'list-1', title: 'Onboard new designer',
      description: 'Prepare onboarding materials and schedule intro meetings.',
      status: TaskStatus.Done, priority: TaskPriority.Normal, 
      startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: null,
      assignees: [initialUsers['user-1']],
      comments: [],
      attachments: [],
      dependencies: [],
      subtasks: [],
    },
    'task-9': {
      id: 'task-9', parentId: 'task-1', listId: 'list-1', title: 'Create initial wireframes',
      description: 'Low-fidelity wireframes for the main user flows.',
      status: TaskStatus.Done, priority: TaskPriority.Urgent, 
      startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      assignees: [initialUsers['user-2']],
      comments: [],
      attachments: [],
      dependencies: [],
      subtasks: [],
    },
  },
  spaces: [
    {
      id: 'space-1', name: 'Project Phoenix', icon: <Icon type="zap" />,
      lists: [
        { id: 'list-1', name: 'Engineering', tasks: ['task-1', 'task-9', 'task-2', 'task-3', 'task-4', 'task-8'] },
        { id: 'list-2', name: 'Marketing', tasks: ['task-5', 'task-6'] },
      ],
      departmentId: 'dept-1'
    },
    {
      id: 'space-2', name: 'Support', icon: <Icon type="lifeBuoy" />,
      lists: [
        { id: 'list-3', name: 'Bug Reports', tasks: ['task-7'] },
      ],
    },
  ],
  teams: TEAMS,
  departments: DEPARTMENTS,
};

export const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.Backlog]: 'bg-gray-200 text-gray-700 border border-gray-300 dark:bg-gray-600/20 dark:text-gray-300 dark:border-gray-600',
  [TaskStatus.Todo]: 'bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/50',
  [TaskStatus.InProgress]: 'bg-yellow-100 text-yellow-700 border border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-300 dark:border-yellow-500/50',
  [TaskStatus.Done]: 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-500/20 dark:text-green-300 dark:border-green-500/50',
};

export const PRIORITY_COLORS: Record<TaskPriority, { bg: string, text: string, icon: React.ReactNode }> = {
  [TaskPriority.Urgent]: { bg: 'bg-red-100 dark:bg-red-500/20', text: 'text-red-700 dark:text-red-300', icon: <Icon type="chevronsUp" className="text-red-500 dark:text-red-400" /> },
  [TaskPriority.High]: { bg: 'bg-orange-100 dark:bg-orange-500/20', text: 'text-orange-700 dark:text-orange-300', icon: <Icon type="chevronUp" className="text-orange-500 dark:text-orange-400" /> },
  [TaskPriority.Normal]: { bg: 'bg-blue-100 dark:bg-blue-500/20', text: 'text-blue-700 dark:text-blue-300', icon: <Icon type="equal" className="text-blue-500 dark:text-blue-400" /> },
  [TaskPriority.Low]: { bg: 'bg-green-100 dark:bg-green-500/20', text: 'text-green-700 dark:text-green-300', icon: <Icon type="chevronDown" className="text-green-500 dark:text-green-400" /> },
};

export const STATUS_OPTIONS = Object.values(TaskStatus);
export const PRIORITY_OPTIONS = Object.values(TaskPriority);