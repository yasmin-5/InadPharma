import React from 'react';
import { Task, TaskStatus } from '../types';
// FIX: Import PRIORITY_COLORS and CURRENT_USER_ID, and remove USERS which is not exported from constants.
import { STATUS_COLORS, PRIORITY_COLORS, CURRENT_USER_ID } from '../constants';
import { isPast } from 'date-fns';
import { useLanguage } from '../context/LanguageContext';

interface DashboardViewProps {
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
}

const StatCard: React.FC<{ title: string; value: number | string, className?: string }> = ({ title, value, className }) => (
  <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">{title}</h3>
    <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
  </div>
);

const ProgressBar: React.FC<{ color: string, value: number, max: number }> = ({ color, value, max }) => (
    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
        <div className={`${color} h-2.5 rounded-full`} style={{ width: `${(value / max) * 100}%` }}></div>
    </div>
);


const DashboardView: React.FC<DashboardViewProps> = ({ tasks, onTaskClick }) => {
  const { t } = useLanguage();
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === TaskStatus.Done).length;
  const inProgressTasks = tasks.filter(t => t.status === TaskStatus.InProgress).length;
  const overdueTasks = tasks.filter(t => t.dueDate && isPast(new Date(t.dueDate)) && t.status !== TaskStatus.Done).length;
  
  const tasksByStatus = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<TaskStatus, number>);

  const myTasks = tasks.filter(t => t.assignees.some(a => a.id === CURRENT_USER_ID) && t.status !== TaskStatus.Done)
    .slice(0, 5);


  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t('dashboard.totalTasks')} value={totalTasks} />
        <StatCard title={t('dashboard.inProgress')} value={inProgressTasks} />
        <StatCard title={t('dashboard.completed')} value={completedTasks} />
        <StatCard title={t('dashboard.overdue')} value={overdueTasks} className={overdueTasks > 0 ? 'bg-red-50 dark:bg-red-900/50 border-red-200 dark:border-red-800' : ''} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{t('dashboard.tasksByStatus')}</h3>
           <div className="space-y-4">
            {Object.entries(tasksByStatus).map(([status, count]) => (
                <div key={status}>
                    <div className="flex justify-between mb-1">
                        <span className="text-base font-medium text-gray-700 dark:text-gray-300">{status}</span>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{count} / {totalTasks}</span>
                    </div>
                    <ProgressBar 
                        color={STATUS_COLORS[status as TaskStatus].replace(/text-\w+-\d+/g, '').replace('border', '').replace(/border-\w+-\d+/g, '')}
                        value={count}
                        max={totalTasks}
                    />
                </div>
            ))}
           </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{t('dashboard.upcomingTasks')}</h3>
            <ul className="space-y-3">
              {myTasks.length > 0 ? myTasks.map(task => (
                <li key={task.id} onClick={() => onTaskClick(task.id)} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700/50 cursor-pointer">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{task.title}</span>
                  <span className={`${PRIORITY_COLORS[task.priority].bg} ${PRIORITY_COLORS[task.priority].text} text-xs font-semibold px-2 py-0.5 rounded-full`}>{task.priority}</span>
                </li>
              )) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('dashboard.noUpcomingTasks')}</p>
              )}
            </ul>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;