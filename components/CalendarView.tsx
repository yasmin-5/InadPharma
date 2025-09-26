import React, { useState } from 'react';
import { 
  add, 
  eachDayOfInterval, 
  endOfMonth, 
  endOfWeek, 
  format, 
  isSameDay, 
  isSameMonth, 
  isToday, 
  startOfMonth, 
  startOfWeek 
} from 'date-fns';
import { Task } from '../types';
import { Icon } from './common/Icon';
import { PRIORITY_COLORS } from '../constants';
import { useLanguage } from '../context/LanguageContext';

interface CalendarViewProps {
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onTaskClick }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { t, language } = useLanguage();

  const firstDayCurrentMonth = startOfMonth(currentMonth);

  const days = eachDayOfInterval({
    start: startOfWeek(firstDayCurrentMonth),
    end: endOfWeek(endOfMonth(firstDayCurrentMonth)),
  });

  const previousMonth = () => setCurrentMonth(add(currentMonth, { months: -1 }));
  const nextMonth = () => setCurrentMonth(add(currentMonth, { months: 1 }));
  
  const dayNames = t('calendar.days');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 animate-fadeIn">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
           {new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric' }).format(currentMonth)}
        </h2>
        <div className="flex space-x-2">
          <button onClick={previousMonth} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
            <Icon type="chevronUp" className="-rotate-90 rtl:rotate-90" />
          </button>
          <button onClick={nextMonth} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
             <Icon type="chevronDown" className="-rotate-90 rtl:rotate-90" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">
        {dayNames.map(day => <div key={day}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map(day => (
          <div
            key={day.toString()}
            className={`h-40 border-t border-s border-gray-200 dark:border-gray-700 p-2 overflow-y-auto ${!isSameMonth(day, currentMonth) ? 'bg-gray-50 dark:bg-gray-800/50' : ''}`}
          >
            <time
              dateTime={format(day, 'yyyy-MM-dd')}
              className={`block text-sm font-medium text-center mx-auto mb-2 rounded-full w-7 h-7 leading-7 ${isToday(day) ? 'bg-purple-600 text-white' : isSameMonth(day, currentMonth) ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}
            >
              {format(day, 'd')}
            </time>
            <div className="space-y-1">
              {tasks.filter(task => task.dueDate && isSameDay(new Date(task.dueDate), day)).map(task => (
                <div 
                    key={task.id}
                    onClick={() => onTaskClick(task.id)}
                    className="p-1.5 rounded-md text-xs cursor-pointer text-start"
                    style={{ 
                        backgroundColor: PRIORITY_COLORS[task.priority].bg.split(' ')[0].replace('bg-', 'var(--color-') + ')',
                        color: PRIORITY_COLORS[task.priority].text.split(' ')[0].replace('text-', 'var(--color-') + ')' 
                    }}
                >
                    <p className={`font-semibold ${PRIORITY_COLORS[task.priority].text}`}>{task.title}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarView;