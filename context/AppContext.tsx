

import React, { createContext, useReducer, useContext, ReactNode, useEffect } from 'react';
// FIX: Import the `Comment` type to resolve name collision with the global DOM `Comment` type.
import { AppState, Task, TaskStatus, Comment, Document, User, Space, TaskList, TaskPriority, Department, Team } from '../types';
import { INITIAL_STATE, STATUS_OPTIONS } from '../constants';
import { useNotifications } from './NotificationContext';
import { Icon } from '../components/common/Icon';

type Action =
  | { type: 'MOVE_TASK'; payload: { taskId: string; newStatus: TaskStatus; newIndex: number; oldListId: string; } }
  | { type: 'UPDATE_TASK'; payload: Partial<Task> & { id: string } }
  | { type: 'ADD_COMMENT'; payload: { taskId: string; comment: Comment } }
  | { type: 'ADD_TASK'; payload: { task: Omit<Task, 'id' | 'status' | 'comments' | 'attachments'> & { attachments: Document[], dependencies?: string[] } } }
  | { type: 'ADD_TASKS'; payload: { tasks: (Omit<Task, 'id' | 'status' | 'comments' | 'attachments' | 'dependencies'> & { dependencies?: string[] })[], listId: string } }
  | { type: 'ADD_ATTACHMENT', payload: { taskId: string, attachment: Document } }
  | { type: 'REMOVE_ATTACHMENT', payload: { taskId: string, attachmentId: string } }
  | { type: 'ADD_SPACE', payload: { name: string, description?: string, charterUrl?: string, assetsUrl?: string, departmentId?: string, listNames?: string[] } }
  | { type: 'ADD_SUBTASK', payload: { parentId: string, title: string, assignees: User[], priority: TaskPriority, dueDate: string | null, dependencies?: string[] } }
  | { type: 'REPARENT_TASK', payload: { taskId: string, newParentId: string | null } }
  | { type: 'ADD_DEPARTMENT', payload: { name: string, color: string } }
  | { type: 'ADD_USER', payload: { name: string, email: string, role: 'Admin' | 'Member', teamIds?: string[] } }
  | { type: 'UPDATE_USER', payload: { userId: string, updates: Partial<User> } }
  | { type: 'ADD_TEAM', payload: { name: string, memberIds: string[] } }
  | { type: 'SET_STATE'; payload: AppState };

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'MOVE_TASK': {
        const { taskId, newStatus, newIndex, oldListId } = action.payload;
        
        const newState = { ...state };
        const task = { ...newState.tasks[taskId], status: newStatus };
        newState.tasks[taskId] = task;

        const oldList = newState.spaces
            .flatMap(s => s.lists)
            .find(l => l.id === oldListId);

        if (oldList) {
            const newOldListTasks = oldList.tasks.filter(id => id !== taskId);
            oldList.tasks = newOldListTasks;
        }

        const newList = newState.spaces
            .flatMap(s => s.lists)
            .find(l => l.id === task.listId);
        
        if (newList) {
             const newNewListTasks = [...newList.tasks];
             newNewListTasks.splice(newIndex, 0, taskId);
             newList.tasks = newNewListTasks;
        }

        return newState;
    }
    case 'UPDATE_TASK': {
      const { id, ...updates } = action.payload;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [id]: { ...state.tasks[id], ...updates },
        },
      };
    }
    case 'ADD_COMMENT': {
      const { taskId, comment } = action.payload;
      const task = state.tasks[taskId];
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [taskId]: {
            ...task,
            comments: [...task.comments, comment],
          },
        },
      };
    }
    case 'ADD_TASK': {
        const { task: taskData } = action.payload;
        const newId = `task-${Date.now()}-${Math.random()}`;
        const newTask: Task = {
            ...taskData,
            id: newId,
            status: TaskStatus.Todo,
            comments: [],
            subtasks: [],
        };
        
        const newState = { ...state };
        newState.tasks[newId] = newTask;
        
        const targetList = newState.spaces.flatMap(s => s.lists).find(l => l.id === taskData.listId);
        if (targetList) {
            targetList.tasks.unshift(newId);
        }

        return newState;
    }
    case 'ADD_TASKS': {
        const { tasks, listId } = action.payload;
        const newState = { ...state };
        const newTasks: Record<string, Task> = {};
        const tempIdToNewId: Record<string, string> = {};
        const newTasksWithTempIds = [];

        // First pass: create tasks and map temporary IDs (titles) to new permanent IDs
        for (const taskData of tasks) {
            const newId = `task-${Date.now()}-${Math.random()}`;
            tempIdToNewId[taskData.title] = newId; // Use title as a temporary unique identifier
            const newTask: Task = {
                ...taskData,
                id: newId,
                status: TaskStatus.Todo,
                comments: [],
                attachments: [],
                dependencies: [],
                subtasks: [],
            };
            newTasks[newId] = newTask;
            newTasksWithTempIds.push({ ...taskData, newId });
        }

        // Second pass: resolve dependencies using the mapped IDs
        for (const taskData of newTasksWithTempIds) {
            if (taskData.dependencies && taskData.dependencies.length > 0) {
                const resolvedDependencies = taskData.dependencies
                    .map(depTitle => tempIdToNewId[depTitle])
                    .filter(Boolean); // Filter out any unresolved dependencies
                newTasks[taskData.newId].dependencies = resolvedDependencies;
            }
        }
        
        const newTaskIds = Object.keys(newTasks);
        const targetList = newState.spaces.flatMap(s => s.lists).find(l => l.id === listId);
        if (targetList) {
            targetList.tasks = [...targetList.tasks, ...newTaskIds];
        }
        
        return {
            ...state,
            tasks: { ...state.tasks, ...newTasks }
        };
    }
    case 'ADD_ATTACHMENT': {
        const { taskId, attachment } = action.payload;
        const task = state.tasks[taskId];
        return {
            ...state,
            tasks: {
                ...state.tasks,
                [taskId]: {
                    ...task,
                    attachments: [...task.attachments, attachment]
                }
            }
        };
    }
    case 'REMOVE_ATTACHMENT': {
        const { taskId, attachmentId } = action.payload;
        const task = state.tasks[taskId];
        return {
            ...state,
            tasks: {
                ...state.tasks,
                [taskId]: {
                    ...task,
                    attachments: task.attachments.filter(a => a.id !== attachmentId)
                }
            }
        };
    }
     case 'ADD_SPACE': {
        const { name, description, charterUrl, assetsUrl, departmentId, listNames } = action.payload;
        const newSpaceId = `space-${Date.now()}`;
        
        const initialLists: TaskList[] = (listNames && listNames.length > 0)
            ? listNames.map((listName, index) => ({
                id: `list-${Date.now()}-${index}`,
                name: listName,
                tasks: [],
            }))
            : [{
                id: `list-${Date.now()}-0`,
                name: 'General Tasks',
                tasks: [],
            }];

        const newSpace: Space = {
            id: newSpaceId,
            name,
            icon: <Icon type="zap" />,
            lists: initialLists,
            description,
            charterUrl,
            assetsUrl,
            departmentId,
        };

        return {
            ...state,
            spaces: [...state.spaces, newSpace],
        };
    }
    case 'ADD_SUBTASK': {
        const { parentId, title, assignees, priority, dueDate, dependencies } = action.payload;
        const parentTask = state.tasks[parentId];
        if (!parentTask) return state;

        const newId = `task-${Date.now()}`;
        const newSubtask: Task = {
            id: newId,
            title,
            parentId,
            description: '',
            status: TaskStatus.Todo,
            priority,
            startDate: null,
            dueDate,
            assignees,
            comments: [],
            attachments: [],
            listId: parentTask.listId,
            dependencies: dependencies || [],
            subtasks: [],
        };

        const newState = { ...state };
        newState.tasks[newId] = newSubtask;
        newState.tasks[parentId] = {
            ...parentTask,
            subtasks: [...(parentTask.subtasks || []), newId],
        };

        const targetList = newState.spaces.flatMap(s => s.lists).find(l => l.id === parentTask.listId);
        if (targetList) {
            // Check if subtask is already in the list to avoid duplicates
            if (!targetList.tasks.includes(newId)) {
                const parentIndex = targetList.tasks.indexOf(parentId);
                targetList.tasks.splice(parentIndex + 1, 0, newId);
            }
        }
        return newState;
    }
    case 'REPARENT_TASK': {
        const { taskId, newParentId } = action.payload;
        const newState = { ...state, tasks: { ...state.tasks } };
        const taskToMove = { ...newState.tasks[taskId] };
        if (!taskToMove) return state; // Task not found

        const oldParentId = taskToMove.parentId;

        if (oldParentId === newParentId) return state; // No change

        // Prevent dropping a task on itself or one of its descendants
        if (newParentId) {
            let current = newState.tasks[newParentId];
            while (current) {
                if (current.id === taskId) return state; // invalid move
                current = current.parentId ? newState.tasks[current.parentId] : null;
            }
        }

        // --- Update old parent ---
        if (oldParentId && newState.tasks[oldParentId]) {
            const oldParent = { ...newState.tasks[oldParentId] };
            oldParent.subtasks = (oldParent.subtasks || []).filter(id => id !== taskId);
            newState.tasks[oldParentId] = oldParent;
        }

        // --- Update new parent ---
        if (newParentId && newState.tasks[newParentId]) {
            const newParent = { ...newState.tasks[newParentId] };
            newParent.subtasks = [...(newParent.subtasks || []), taskId];
            newState.tasks[newParentId] = newParent;
        }
        
        // --- Update task itself ---
        taskToMove.parentId = newParentId || undefined;
        newState.tasks[taskId] = taskToMove;

        return newState;
    }
     case 'ADD_DEPARTMENT': {
        const { name, color } = action.payload;
        const newDepartment: Department = {
            id: `dept-${Date.now()}`,
            name,
            color,
        };
        return {
            ...state,
            departments: [...state.departments, newDepartment],
        };
    }
    case 'ADD_USER': {
        const { name, email, role, teamIds } = action.payload;
        const newId = `user-${Date.now()}`;
        const newUser: User = {
            id: newId,
            name,
            email,
            role,
            avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/40/40`,
        };
        
        const newState = {
            ...state,
            users: {
                ...state.users,
                [newId]: newUser,
            },
            teams: state.teams,
        };

        if (teamIds && teamIds.length > 0) {
            const newTeams = state.teams.map(team => {
                if (teamIds.includes(team.id)) {
                    return {
                        ...team,
                        memberIds: [...team.memberIds, newId],
                    };
                }
                return team;
            });
            newState.teams = newTeams;
        }

        return newState;
    }
    case 'UPDATE_USER': {
        const { userId, updates } = action.payload;
        if (!state.users[userId]) return state;
        return {
            ...state,
            users: {
                ...state.users,
                [userId]: { ...state.users[userId], ...updates },
            },
        };
    }
    case 'ADD_TEAM': {
        const { name, memberIds } = action.payload;
        const newTeam: Team = {
            id: `team-${Date.now()}`,
            name,
            memberIds,
        };
        return {
            ...state,
            teams: [...state.teams, newTeam],
        };
    }
    case 'SET_STATE':
        return action.payload;
    default:
      return state;
  }
};

// FIX: Changed component props to use React.PropsWithChildren to resolve type error in App.tsx.
export const AppProvider = ({ children }: React.PropsWithChildren) => {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);
  const { addNotification } = useNotifications();

  useEffect(() => {
    const interval = setInterval(() => {
        const taskIds = Object.keys(state.tasks).filter(id => !state.tasks[id].parentId); // only trigger for top-level tasks
        if (taskIds.length === 0) return;

        const randomTaskId = taskIds[Math.floor(Math.random() * taskIds.length)];
        const task = state.tasks[randomTaskId];
        const randomUser = state.users['user-2']; // Simulate update from another user

        const updateType = Math.random();
        if (updateType < 0.7) { // 70% chance to update status
            const currentStatusIndex = STATUS_OPTIONS.indexOf(task.status);
            if (currentStatusIndex < STATUS_OPTIONS.length -1) {
                const newStatus = STATUS_OPTIONS[currentStatusIndex + 1];
                dispatch({ type: 'UPDATE_TASK', payload: { id: randomTaskId, status: newStatus }});
                addNotification(`${randomUser.name} moved task "${task.title}" to ${newStatus}`);
            }
        } else { // 30% chance to add a comment
            const comment: Comment = {
                id: `comment-${Date.now()}`,
                author: randomUser,
                text: "Just checking in on this one. What's the status?",
                timestamp: new Date().toISOString(),
            };
            dispatch({ type: 'ADD_COMMENT', payload: { taskId: randomTaskId, comment }});
            addNotification(`${randomUser.name} commented on "${task.title}"`);
        }

    }, 25000); // every 25 seconds

    return () => clearInterval(interval);
  }, [state.tasks, state.users, addNotification]);


  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
