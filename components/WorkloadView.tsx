

import React from 'react';
import { Task, TaskStatus, User } from '../types';
import Avatar from './common/Avatar';
import { useAppContext } from '../context/AppContext';

interface WorkloadViewProps {
  tasks: Task[];
}

const WorkloadView: React.FC<WorkloadViewProps> = ({ tasks }) => {
  const { state } = useAppContext();
  // FIX: Explicitly type `user` as `User` to fix type inference errors.
  const tasksByUser = Object.values(state.users).map((user: User) => {
    const assignedTasks = tasks.filter(t => t.assignees.some(a => a.id === user.id));
    const tasksByStatus = assignedTasks.reduce((acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
    }, {} as Record<TaskStatus, number>);
    
    return {
      user,
      totalTasks: assignedTasks.length,
      tasksByStatus,
    };
  }).sort((a,b) => b.totalTasks - a.totalTasks);
  
  const maxTasks = Math.max(...tasksByUser.map(u => u.totalTasks), 5);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
      {tasksByUser.map(({ user, totalTasks, tasksByStatus }) => (
        <div key={user.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center mb-4">
            <Avatar user={user} />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{user.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{totalTasks} tasks assigned</p>
            </div>
          </div>
          
          <div className="space-y-3">
             <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
               <div className="bg-purple-600 h-4 rounded-full" style={{ width: `${(totalTasks / maxTasks) * 100}%` }}></div>
             </div>
             <div className="text-xs text-gray-600 dark:text-gray-400 flex justify-between">
                <span>{tasksByStatus[TaskStatus.Todo] || 0} To Do</span>
                <span>{tasksByStatus[TaskStatus.InProgress] || 0} In Progress</span>
                <span>{tasksByStatus[TaskStatus.Done] || 0} Done</span>
             </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WorkloadView;