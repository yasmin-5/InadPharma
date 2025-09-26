

import React from 'react';
import { Task, User } from '../types';
import { add, differenceInDays, format, startOfToday } from 'date-fns';
import { PRIORITY_COLORS } from '../constants';
import Avatar from './common/Avatar';
import { useAppContext } from '../context/AppContext';

interface TimelineViewProps {
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
}

const TimelineView: React.FC<TimelineViewProps> = ({ tasks, onTaskClick }) => {
  const { state } = useAppContext();
  const today = startOfToday();
  const startDate = add(today, { days: -3 });
  const endDate = add(today, { days: 14 });
  const totalDays = differenceInDays(endDate, startDate) + 1;
  const dayWidth = 60;
  
  // FIX: Explicitly type `user` as `User` to fix type inference errors.
  const tasksByUser = Object.values(state.users).map((user: User) => ({
      user,
      tasks: tasks.filter(t => t.assignees.some(a => a.id === user.id) && t.startDate && t.dueDate)
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto animate-fadeIn">
      <div className="inline-block min-w-full">
        {/* Header */}
        <div className="flex sticky top-0 bg-gray-50 dark:bg-gray-700/50 z-10">
          <div className="w-48 flex-shrink-0 p-4 border-r border-gray-200 dark:border-gray-700 font-semibold text-gray-700 dark:text-gray-300">Assignee</div>
          {Array.from({ length: totalDays }).map((_, i) => {
            const date = add(startDate, { days: i });
            return (
              <div key={i} className="flex-shrink-0 text-center p-2 border-r border-gray-200 dark:border-gray-700" style={{ width: dayWidth }}>
                <div className="text-xs text-gray-500 dark:text-gray-400">{format(date, 'EEE')}</div>
                <div className="font-semibold text-gray-800 dark:text-gray-200">{format(date, 'd')}</div>
              </div>
            );
          })}
        </div>
        
        {/* Rows */}
        {tasksByUser.map(({ user, tasks: userTasks }) => (
          <div key={user.id} className="flex border-t border-gray-200 dark:border-gray-700">
            <div className="w-48 flex-shrink-0 p-4 border-r border-gray-200 dark:border-gray-700 flex items-center">
              <Avatar user={user} />
              <span className="ml-3 text-sm font-medium text-gray-800 dark:text-gray-200">{user.name}</span>
            </div>
            <div className="relative" style={{ width: totalDays * dayWidth }}>
              {userTasks.map((task, index) => {
                const taskStart = new Date(task.startDate!);
                const taskEnd = new Date(task.dueDate!);
                const offset = differenceInDays(taskStart, startDate);
                const duration = differenceInDays(taskEnd, taskStart) + 1;
                
                if (offset < -duration || offset >= totalDays) return null;
                
                const priorityColor = PRIORITY_COLORS[task.priority].bg.replace('bg-', '').replace('-100', '-400').replace('/20', '');

                return (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick(task.id)}
                    title={task.title}
                    className="absolute h-6 top-1/2 -mt-3 rounded cursor-pointer px-2 flex items-center"
                    style={{
                      left: `${Math.max(offset, 0) * dayWidth}px`,
                      width: `${(duration - Math.max(0, -offset)) * dayWidth - 4}px`,
                      backgroundColor: `var(--color-${priorityColor})`,
                      top: `${12 + (index % 4) * 28}px`
                    }}
                  >
                     <span className="text-xs font-medium text-white truncate">{task.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimelineView;