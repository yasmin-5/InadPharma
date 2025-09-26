import React from 'react';
import { Task } from '../types';
import { add, differenceInDays, format, startOfToday } from 'date-fns';
import { PRIORITY_COLORS } from '../constants';

interface GanttViewProps {
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
}

const GanttView: React.FC<GanttViewProps> = ({ tasks, onTaskClick }) => {
  const today = startOfToday();
  const startDate = add(today, { days: -7 });
  const endDate = add(today, { days: 30 });
  const totalDays = differenceInDays(endDate, startDate) + 1;
  const dayWidth = 50;

  const tasksWithDates = tasks.filter(t => t.startDate && t.dueDate).sort((a,b) => new Date(a.startDate!).getTime() - new Date(b.startDate!).getTime());

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden animate-fadeIn">
      <div className="flex" style={{ width: `${dayWidth * totalDays + 250}px` }}>
        {/* Task List Sidebar */}
        <div className="w-[250px] border-r border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="h-16 flex items-center px-4 bg-gray-50 dark:bg-gray-700/50 font-semibold text-gray-700 dark:text-gray-300">Task Name</div>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {tasksWithDates.map(task => (
              <li key={task.id} className="h-12 flex items-center px-4 text-sm truncate text-gray-800 dark:text-gray-200">
                {task.title}
              </li>
            ))}
          </ul>
        </div>
        
        {/* Timeline */}
        <div className="flex-1">
          {/* Date Header */}
          <div className="flex bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10">
            {Array.from({ length: totalDays }).map((_, i) => {
              const date = add(startDate, { days: i });
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              return (
                <div key={i} className={`h-16 flex flex-col items-center justify-center border-r border-gray-200 dark:border-gray-700 ${isWeekend ? 'bg-gray-100 dark:bg-gray-700' : ''}`} style={{ width: `${dayWidth}px` }}>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{format(date, 'EEE')}</span>
                  <span className="text-lg font-semibold text-gray-800 dark:text-gray-200">{format(date, 'd')}</span>
                </div>
              );
            })}
          </div>
          
          {/* Task Bars */}
          <div className="relative">
            {tasksWithDates.map((task, index) => {
              const taskStart = new Date(task.startDate!);
              const taskEnd = new Date(task.dueDate!);
              const offset = differenceInDays(taskStart, startDate);
              const duration = differenceInDays(taskEnd, taskStart) + 1;

              if (offset < -duration || offset >= totalDays) return null;
              
              const priorityColor = PRIORITY_COLORS[task.priority].bg.replace('bg-', '').replace('-100', '-500').replace('/20', '');

              return (
                <div 
                  key={task.id}
                  onClick={() => onTaskClick(task.id)}
                  className="h-12 absolute flex items-center border-y border-gray-200 dark:border-gray-700 w-full" 
                  style={{ top: `${index * 48}px` }}
                >
                  <div
                    title={task.title}
                    className="h-8 rounded-md absolute cursor-pointer flex items-center px-2"
                    style={{
                      left: `${Math.max(offset, 0) * dayWidth + 4}px`,
                      width: `${(duration - Math.max(0, -offset)) * dayWidth - 8}px`,
                      backgroundColor: `var(--color-${priorityColor})`
                    }}
                  >
                    <span className="text-xs font-medium text-white truncate">{task.title}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttView;