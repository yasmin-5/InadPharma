import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { useAppContext } from '../context/AppContext';
import TaskCard from './TaskCard';
import { STATUS_OPTIONS } from '../constants';
import { useLanguage } from '../context/LanguageContext';

interface BoardViewProps {
  tasks: Task[];
  listId: string;
  onTaskClick: (taskId: string) => void;
}

const BoardColumn: React.FC<{
  status: TaskStatus;
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
  onDrop: (status: TaskStatus, index: number) => void;
}> = ({ status, tasks, onTaskClick, onDrop }) => {
  const [isOver, setIsOver] = useState(false);
  const { t } = useLanguage();

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(false);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(false);
    const dropIndex = tasks.length;
    onDrop(status, dropIndex);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-[280px] sm:w-[320px] flex-shrink-0 rounded-lg p-2 transition-colors duration-300 ${isOver ? 'bg-gray-200 dark:bg-gray-700/50' : ''}`}
    >
      <div className="flex items-center justify-between px-2 py-1 mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-gray-200">{status}</h3>
        <span className="text-sm bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full px-2 py-0.5">{tasks.length}</span>
      </div>
      <div className="space-y-3 h-full">
        {tasks.map((task, index) => (
          <TaskCard key={task.id} task={task} index={index} onTaskClick={onTaskClick} />
        ))}
         {tasks.length === 0 && <div className="h-20 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center text-sm text-gray-500">{t('boardView.dropHint')}</div>}
      </div>
    </div>
  );
};

const BoardView: React.FC<BoardViewProps> = ({ tasks, listId, onTaskClick }) => {
  const { dispatch } = useAppContext();

  const handleDrop = (taskId: string, oldIndex: number, oldStatus: TaskStatus) => (newStatus: TaskStatus, newIndex: number) => {
    if (taskId) {
        dispatch({
            type: 'MOVE_TASK',
            payload: {
                taskId,
                newStatus,
                newIndex,
                oldListId: listId
            },
        });
    }
  };

  const tasksByStatus = STATUS_OPTIONS.reduce((acc, status) => {
    acc[status] = tasks.filter(task => task.status === status).sort((a,b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
    return acc;
  }, {} as Record<TaskStatus, Task[]>);

  return (
    <div className="flex space-x-4 h-full overflow-x-auto pb-4">
      {STATUS_OPTIONS.map(status => (
        <BoardColumn
          key={status}
          status={status}
          tasks={tasksByStatus[status]}
          onTaskClick={onTaskClick}
          onDrop={handleDrop(
              (window as any).draggedItem?.id, 
              (window as any).draggedItem?.index, 
              (window as any).draggedItem?.status
          )}
        />
      ))}
    </div>
  );
};

export default BoardView;
