

import React from 'react';
import { format } from 'date-fns';
import { useAppContext } from '../context/AppContext';
import { Space, Team } from '../types';
import { Icon } from './common/Icon';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { ActionModalType, ActivePage } from '../App';
import { CURRENT_USER_ID } from '../constants';

interface SidebarProps {
  selectedListId: string | null;
  setSelectedListId: (id: string | null) => void;
  onSelectProfile: () => void;
  onSelectPeople: () => void;
  onOpenModal: (modalType: ActionModalType, context?: any) => void;
  activePage: ActivePage;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedListId, setSelectedListId, onSelectProfile, onSelectPeople, onOpenModal, activePage, isMobileOpen, onMobileClose }) => {
  const { state } = useAppContext();
  const { theme, toggleTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const currentUser = state.users[CURRENT_USER_ID];

  const handleExport = () => {
    if (!selectedListId) {
        alert("Please select a list to export.");
        return;
    }
    const list = state.spaces.flatMap(s => s.lists).find(l => l.id === selectedListId);
    if (!list) {
        alert("Could not find the selected list.");
        return;
    }
    const tasks = list.tasks.map(taskId => state.tasks[taskId]).filter(Boolean);

    if (tasks.length === 0) {
        alert("The selected list has no tasks to export.");
        return;
    }

    const formatCsvCell = (value: any) => {
        if (value === null || value === undefined) return '';
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            const escapedValue = stringValue.replace(/"/g, '""');
            return `"${escapedValue}"`;
        }
        return stringValue;
    };

    const headers = ['ID', 'Title', 'Description', 'Status', 'Priority', 'Start Date', 'Due Date', 'Assignees'];
    
    const rows = tasks.map(task => [
        formatCsvCell(task.id),
        formatCsvCell(task.title),
        formatCsvCell(task.description),
        formatCsvCell(task.status),
        formatCsvCell(task.priority),
        task.startDate ? format(new Date(task.startDate), 'yyyy-MM-dd') : '',
        task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
        formatCsvCell(task.assignees.map(a => a.name).join('; ')),
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileName = `${list.name.replace(/\s/g, '_')}_export.csv`;
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-white dark:bg-gray-900 flex-shrink-0 p-4 border-e border-gray-200 dark:border-gray-700/50 flex flex-col transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:w-64 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
            <div className="bg-purple-600 p-2 rounded-lg me-3">
                <Icon type="zap" className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('sidebar.title')}</h1>
        </div>
         <button onClick={onMobileClose} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden" aria-label="Close sidebar">
            <Icon type="x" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto">
         <div className="mb-4 space-y-1">
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    setSelectedListId(null);
                }}
                className={`flex items-center py-2 px-3 rounded-md text-sm transition-colors duration-200 ${
                    activePage === 'projects'
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white font-medium'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                }`}
            >
                <Icon type="home" className="me-3" />
                Home
            </a>
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    onSelectPeople();
                }}
                className={`flex items-center py-2 px-3 rounded-md text-sm transition-colors duration-200 ${
                    activePage === 'people'
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white font-medium'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                }`}
            >
                <Icon type="users" className="me-3" />
                People
            </a>
        </div>

        {state.spaces.map((space: Space) => (
          <div key={space.id} className="mb-6">
            <h2 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center mb-2">
                {React.cloneElement(space.icon as React.ReactElement<any>, { className: 'text-gray-600 dark:text-gray-400' })}
                <span className="ms-2">{space.name}</span>
            </h2>
            <ul>
              {space.lists.map(list => (
                <li key={list.id}>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedListId(list.id);
                    }}
                    className={`flex items-center py-2 px-3 rounded-md text-sm transition-colors duration-200 ${
                      selectedListId === list.id && activePage === 'list'
                        ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white font-medium'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon type="list" className="me-3" />
                    {list.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="mb-6">
            <h2 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center mb-2">
                <Icon type="users" className="text-gray-600 dark:text-gray-400" />
                <span className="ms-2">{t('sidebar.teams')}</span>
            </h2>
            <ul>
                {state.teams.map((team: Team) => (
                    <li key={team.id} className="mb-4">
                        <div className="flex items-center justify-between mb-2 px-3">
                            <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{team.name}</p>
                            <button onClick={() => onOpenModal('user', { teamId: team.id })} className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700" title={`Add user to ${team.name}`}>
                                <Icon type="user-plus" className="w-4 h-4" />
                            </button>
                        </div>
                        <ul className="space-y-1">
                            {team.memberIds.map(userId => {
                                const user = state.users[userId];
                                if (!user) return null;
                                return (
                                    <li key={user.id} className="flex items-center py-1 px-3 text-sm text-gray-600 dark:text-gray-400">
                                        <img src={user.avatarUrl} alt={user.name} className="w-6 h-6 rounded-full me-3" />
                                        <span>{user.name}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </li>
                ))}
            </ul>
        </div>
      </nav>
       <div className="mt-auto space-y-2 pt-4 border-t border-gray-200 dark:border-gray-700/50">
        <div className="relative">
            <label htmlFor="language-select" className="sr-only">{t('sidebar.language')}</label>
            <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ar')}
                className="flex items-center justify-start w-full p-2 rounded-md text-sm text-gray-500 dark:text-gray-400 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200 transition-colors appearance-none cursor-pointer"
            >
                <option value="en">English</option>
                <option value="ar">العربية</option>
            </select>
        </div>
        <button
            onClick={handleExport}
            className="flex items-center justify-start w-full p-2 rounded-md text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            aria-label="Export current view to a CSV file"
        >
            <Icon type="sheet" className="me-3 text-green-500" />
            <span>{t('sidebar.export')}</span>
        </button>
        <button
            onClick={toggleTheme}
            className="flex items-center justify-start w-full p-2 rounded-md text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? <Icon type="moon" className="me-3" /> : <Icon type="sun" className="me-3" />}
            <span>{theme === 'light' ? t('sidebar.darkMode') : t('sidebar.lightMode')}</span>
        </button>
        <button
          onClick={onSelectProfile}
          className={`w-full flex items-center p-2 rounded-md transition-colors ${activePage === 'profile' ? 'bg-gray-200 dark:bg-gray-700' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
        >
          {currentUser && (
            <>
              <img src={currentUser.avatarUrl} alt="User Avatar" className="w-8 h-8 rounded-full me-3" />
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{currentUser.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser.email}</p>
              </div>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
