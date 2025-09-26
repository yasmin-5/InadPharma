import React, { useState, useRef, useEffect } from 'react';
import { formatDistanceToNow, isPast, format, isToday, isThisWeek } from 'date-fns';
import { Task, TaskStatus, User } from '../types';
import Avatar from './common/Avatar';
import { Icon } from './common/Icon';
import Tag from './common/Tag';
import { PRIORITY_COLORS } from '../constants';
import { useAppContext } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

interface TaskCardProps {
  task: Task;
  index: number;
  onTaskClick: (taskId: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, index, onTaskClick }) => {
    const { state, dispatch } = useAppContext();
    const { t } = useLanguage();
    const [isDatePickerOpen, setDatePickerOpen] = useState(false);
    const datePickerRef = useRef<HTMLDivElement>(null);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        (window as any).draggedItem = { id: task.id, index, status: task.status };
        e.dataTransfer.effectAllowed = 'move';
    };

    const isBlocked = task.dependencies?.some(depId => {
        const depTask = state.tasks[depId];
        return depTask && depTask.status !== TaskStatus.Done;
    });

    const subtasks = (task.subtasks || []).map(id => state.tasks[id]).filter(Boolean);
    const completedSubtasks = subtasks.filter(st => st.status === TaskStatus.Done).length;

    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const dueDateText = dueDate ? formatDistanceToNow(dueDate, { addSuffix: true }) : null;
    
    let dueDateIcon: React.ReactNode = <Icon type="clock" className="w-4 h-4 me-1" />;
    let dueDateColor = 'text-gray-500 dark:text-gray-400';
    
    if (dueDate && task.status !== TaskStatus.Done) {
        // isPast returns true for today as well, so we need to exclude today for "overdue" status
        if (isPast(dueDate) && !isToday(dueDate)) {
            dueDateIcon = <Icon type="alert-triangle" className="w-4 h-4 me-1" />;
            dueDateColor = 'text-red-500 dark:text-red-400 font-semibold';
        } else if (isToday(dueDate)) {
            dueDateIcon = <Icon type="alert-triangle" className="w-4 h-4 me-1" />;
            dueDateColor = 'text-orange-500 dark:text-orange-400 font-semibold';
        } else if (isThisWeek(dueDate, { weekStartsOn: 1 })) { // Monday start
            dueDateColor = 'text-blue-500 dark:text-blue-400';
        }
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
                setDatePickerOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDueDate = e.target.value ? new Date(e.target.value).toISOString() : null;
        dispatch({ type: 'UPDATE_TASK', payload: { id: task.id, dueDate: newDueDate }});
        setDatePickerOpen(false);
    };


  return (
    <div
      draggable={!task.parentId && !isBlocked}
      onDragStart={handleDragStart}
      onClick={() => onTaskClick(task.id)}
      className={`group bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/80 transition-all duration-200 shadow-sm hover:shadow-md animate-slideIn ${task.parentId ? 'ms-4' : ''} ${isBlocked ? 'opacity-60 cursor-not-allowed hover:shadow-sm' : 'cursor-pointer'}`}
    >
        <div className="flex justify-between items-start mb-2">
            <h4 className="text-base font-medium text-gray-800 dark:text-gray-200 pe-2">{task.title}</h4>
            {isBlocked && (
                <div title={t('taskCard.blockedTooltip')}>
                    <Icon type="lock" className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                </div>
            )}
        </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
            <Tag className={`${PRIORITY_COLORS[task.priority].bg} ${PRIORITY_COLORS[task.priority].text} flex items-center`}>
                {PRIORITY_COLORS[task.priority].icon}
                <span className="ms-1">{task.priority}</span>
            </Tag>
            <div className="relative" ref={datePickerRef}>
                {dueDateText && (
                    <div className={`flex items-center text-xs ${dueDateColor}`}>
                        {dueDateIcon}
                        {dueDateText}
                    </div>
                )}
                
                <button 
                    onClick={(e) => { e.stopPropagation(); setDatePickerOpen(true); }}
                    className="absolute top-1/2 -translate-y-1/2 -end-6 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                    aria-label="Set due date"
                >
                    <Icon type="calendarDays" className="w-4 h-4 text-gray-500" />
                </button>

                {isDatePickerOpen && (
                    <div className="absolute top-full mt-2 start-0 z-20 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700" onClick={e => e.stopPropagation()}>
                        <input
                            type="date"
                            value={task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : ''}
                            onChange={handleDateChange}
                            className="bg-gray-100 dark:bg-gray-700 p-1 rounded-md text-sm border-none focus:ring-2 focus:ring-purple-500"
                            autoFocus
                        />
                    </div>
                )}
            </div>
        </div>
        
        <div className="flex -space-x-2">
          {task.assignees.map((user: User) => (
            <Avatar key={user.id} user={user} />
          ))}
        </div>
      </div>

       {subtasks.length > 0 && (
          <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <Icon type="gitBranch" className="w-4 h-4 me-1.5" />
                  <span>{completedSubtasks} / {subtasks.length}</span>
              </div>
              <div className="w-2/3 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                  <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${(completedSubtasks / subtasks.length) * 100}%` }}></div>
              </div>
          </div>
      )}
    </div>
  );
};

export default TaskCard;
