import React, { useState, useMemo } from 'react';
import { format, isPast, isToday } from 'date-fns';
// Fix: Import `Comment`, `Document`, and `Location` types. The `Task` type depends on these, and they conflict with global DOM types.
// This ensures TypeScript correctly resolves the `Task` interface, a common source of spread operator errors.
import { Task, TaskStatus, User, Comment, Document, Location, TaskPriority } from '../types';
import { PRIORITY_COLORS, STATUS_COLORS } from '../constants';
import Avatar from './common/Avatar';
import Tag from './common/Tag';
import { Icon } from './common/Icon';
import { useAppContext } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

interface TableViewProps {
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
}

type SortKey = keyof Task | 'assignees';
type DisplayTask = Task & { level: number };

const TableView: React.FC<TableViewProps> = ({ tasks, onTaskClick }) => {
  const { state } = useAppContext();
  const { t } = useLanguage();
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' } | null>({ key: 'dueDate', direction: 'ascending' });

  const hierarchicalTasks = useMemo(() => {
    const taskMap = new Map(tasks.map(task => [task.id, task]));
    const childrenMap = new Map<string, string[]>();
    const rootTasks: Task[] = [];

    for (const task of tasks) {
      if (task.parentId && taskMap.has(task.parentId)) {
        const children = childrenMap.get(task.parentId) || [];
        children.push(task.id);
        childrenMap.set(task.parentId, children);
      } else {
        rootTasks.push(task);
      }
    }

    if (sortConfig !== null) {
      rootTasks.sort((a, b) => {
        let aValue, bValue;
        if (sortConfig.key === 'assignees') {
          aValue = a.assignees.length;
          bValue = b.assignees.length;
        } else {
          aValue = a[sortConfig.key as keyof Task];
          bValue = b[sortConfig.key as keyof Task];
        }
        if (aValue === null) return 1;
        if (bValue === null) return -1;
        if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }

    const result: DisplayTask[] = [];
    const traverse = (taskId: string, level: number) => {
      const task = taskMap.get(taskId);
      if (task) {
        // FIX: Explicitly cast `task` to `Task` to resolve a type inference issue with the spread operator.
        // The compiler sometimes fails to resolve complex types correctly during spreading, even with a type guard.
        result.push({ ...(task as Task), level });
        const children = childrenMap.get(taskId) || [];
        children.forEach(childId => traverse(childId, level + 1));
      }
    };

    rootTasks.forEach(task => traverse(task.id, 0));
    return result;

  }, [tasks, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIcon = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <Icon type="chevronDown" className="w-3 h-3 ms-1 opacity-0 group-hover:opacity-50" />;
    }
    return sortConfig.direction === 'ascending' ? 
      <Icon type="chevronUp" className="w-3 h-3 ms-1" /> : 
      <Icon type="chevronDown" className="w-3 h-3 ms-1" />;
  };

  const headers: { key: SortKey; label: string }[] = [
      { key: 'title', label: t('tableView.task') },
      { key: 'assignees', label: t('tableView.assignees') },
      { key: 'status', label: t('tableView.status') },
      { key: 'priority', label: t('tableView.priority') },
      { key: 'dueDate', label: t('tableView.dueDate') },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto transition-colors duration-300">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700/50">
          <tr>
            {headers.map(({ key, label }) => (
                <th key={key} scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <button onClick={() => requestSort(key)} className="group flex items-center">
                        {label}
                        {getSortIcon(key)}
                    </button>
                </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {hierarchicalTasks.map(task => {
            const isBlocked = task.dependencies?.some(depId => {
                const depTask = state.tasks[depId];
                return depTask && depTask.status !== TaskStatus.Done;
            });

            const dueDate = task.dueDate ? new Date(task.dueDate) : null;
            let dueDateColor = 'text-gray-500 dark:text-gray-400';

            if (dueDate && task.status !== TaskStatus.Done) {
                if (isPast(dueDate) && !isToday(dueDate)) {
                    dueDateColor = 'text-red-500 dark:text-red-400 font-semibold';
                } else if (isToday(dueDate)) {
                    dueDateColor = 'text-orange-500 dark:text-orange-400 font-semibold';
                }
            }

            return (
                <tr key={task.id} onClick={() => onTaskClick(task.id)} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center" style={{ paddingInlineStart: `${task.level * 24}px` }}>
                       {task.level > 0 && <Icon type="cornerDownRight" className="w-4 h-4 me-2 text-gray-400 dark:text-gray-500" />}
                       {isBlocked && <div title="Blocked"><Icon type="lock" className="w-4 h-4 me-2 text-gray-400 dark:text-gray-500" /></div>}
                       <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{task.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex -space-x-2">
                      {task.assignees.map((user: User) => (
                        <Avatar key={user.id} user={user} />
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Tag className={STATUS_COLORS[task.status]}>{task.status}</Tag>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Tag className={`${PRIORITY_COLORS[task.priority].bg} ${PRIORITY_COLORS[task.priority].text} flex items-center`}>
                        {PRIORITY_COLORS[task.priority].icon}
                        <span className="ms-1.5">{task.priority}</span>
                    </Tag>
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${dueDateColor}`}>
                    {dueDate ? format(dueDate, 'MMM d, yyyy') : t('tableView.noDueDate')}
                  </td>
                </tr>
            );
        })}
        </tbody>
      </table>
    </div>
  );
};

export default TableView;
