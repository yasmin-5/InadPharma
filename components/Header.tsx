

import React, { useState, useRef, useEffect } from 'react';
import { TaskList, ViewMode, DueDateFilter } from '../types';
import { Icon } from './common/Icon';
import { CURRENT_USER_ID } from '../constants';
import { useLanguage } from '../context/LanguageContext';
import { useAppContext } from '../context/AppContext';
import { ActivePage } from '../App';


interface HeaderProps {
  currentList: TaskList | null;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  dueDateFilter: DueDateFilter;
  setDueDateFilter: (filter: DueDateFilter) => void;
  onGenerateTasks: () => void;
  activePage: ActivePage;
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentList, viewMode, setViewMode, dueDateFilter, setDueDateFilter, onGenerateTasks, activePage, onMenuClick }) => {
  const [isViewDropdownOpen, setViewDropdownOpen] = useState(false);
  const [isFilterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const viewDropdownRef = useRef<HTMLDivElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const { state } = useAppContext();
  const currentUser = state.users[CURRENT_USER_ID];
  const { t } = useLanguage();
  
  const VIEW_MODES: { id: ViewMode; name: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', name: t('views.dashboard'), icon: <Icon type="layoutDashboard" className="w-4 h-4 me-2" /> },
    { id: 'board', name: t('views.board'), icon: <Icon type="layoutGrid" className="w-4 h-4 me-2" /> },
    { id: 'table', name: t('views.table'), icon: <Icon type="table" className="w-4 h-4 me-2" /> },
    { id: 'calendar', name: t('views.calendar'), icon: <Icon type="calendar" className="w-4 h-4 me-2" /> },
    { id: 'mindmap', name: t('views.mindmap'), icon: <Icon type="brainCircuit" className="w-4 h-4 me-2" /> },
    { id: 'gantt', name: t('views.gantt'), icon: <Icon type="barChart3" className="w-4 h-4 me-2" /> },
    { id: 'timeline', name: t('views.timeline'), icon: <Icon type="gitBranch" className="w-4 h-4 me-2" /> },
    { id: 'workload', name: t('views.workload'), icon: <Icon type="users" className="w-4 h-4 me-2" /> },
];

  const FILTER_OPTIONS: { id: DueDateFilter; name: string }[] = [
    { id: 'all', name: t('header.filters.all') },
    { id: 'overdue', name: t('header.filters.overdue') },
    { id: 'today', name: t('header.filters.today') },
    { id: 'week', name: t('header.filters.week') },
    { id: 'none', name: t('header.filters.none') },
  ];

  const currentView = VIEW_MODES.find(v => v.id === viewMode);
  const currentFilter = FILTER_OPTIONS.find(f => f.id === dueDateFilter);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (viewDropdownRef.current && !viewDropdownRef.current.contains(event.target as Node)) {
        setViewDropdownOpen(false);
      }
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target as Node)) {
        setFilterDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getHeaderContent = () => {
      switch (activePage) {
          case 'profile':
              return { title: 'My Profile', subtitle: 'Manage your personal information.' };
          case 'people':
              return { title: 'People & Teams', subtitle: 'Manage users and team assignments.' };
          case 'list':
              return { title: currentList?.name || 'Tasks', subtitle: currentList ? t('header.manageTasks') : 'Select a project' };
          case 'projects':
          default:
              return { title: 'Projects Overview', subtitle: 'Select a project to get started' };
      }
  };
  const { title, subtitle } = getHeaderContent();

  return (
    <header className="flex-shrink-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700/50 p-4 flex items-center justify-between transition-colors duration-300">
      <div className="flex items-center">
        <button onClick={onMenuClick} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden me-2" aria-label="Open sidebar">
            <Icon type="menu" />
        </button>
        <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-4 flex-wrap justify-end">
        {currentUser.role === 'Admin' && activePage === 'list' && (
            <button
                onClick={onGenerateTasks}
                className="flex items-center space-x-2 bg-purple-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
            >
                <Icon type="sparkles" className="w-4 h-4" />
                <span className="hidden sm:inline">{t('header.generateTasks')}</span>
            </button>
        )}

        {activePage === 'list' && <>
          <div className="relative" ref={filterDropdownRef}>
            <button
              onClick={() => setFilterDropdownOpen(!isFilterDropdownOpen)}
              className="flex items-center space-x-2 bg-gray-200 dark:bg-gray-800 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              aria-haspopup="true"
              aria-expanded={isFilterDropdownOpen}
            >
              <Icon type="filter" className="w-4 h-4" />
              <span className="hidden sm:inline">{currentFilter?.name}</span>
              <Icon type="chevronDown" className={`w-4 h-4 transition-transform ${isFilterDropdownOpen ? 'rotate-180' : ''} hidden sm:inline`} />
            </button>
            {isFilterDropdownOpen && (
              <div className="absolute end-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 animate-fadeIn">
                <ul className="p-2">
                  {FILTER_OPTIONS.map((filter) => (
                    <li key={filter.id}>
                      <button
                        onClick={() => {
                          setDueDateFilter(filter.id);
                          setFilterDropdownOpen(false);
                        }}
                        className={`w-full flex items-center px-3 py-2 text-sm rounded-md transition-colors text-start ${
                          dueDateFilter === filter.id
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {filter.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="relative" ref={viewDropdownRef}>
            <button
              onClick={() => setViewDropdownOpen(!isViewDropdownOpen)}
              className="flex items-center space-x-2 bg-gray-200 dark:bg-gray-800 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              aria-haspopup="true"
              aria-expanded={isViewDropdownOpen}
            >
              {currentView?.icon}
              <span className="hidden sm:inline">{currentView?.name}</span>
              <Icon type="chevronDown" className={`w-4 h-4 transition-transform ${isViewDropdownOpen ? 'rotate-180' : ''} hidden sm:inline`} />
            </button>
            {isViewDropdownOpen && (
              <div className="absolute end-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 animate-fadeIn">
                <ul className="p-2">
                  {VIEW_MODES.map((mode) => (
                    <li key={mode.id}>
                      <button
                        onClick={() => {
                          setViewMode(mode.id);
                          setViewDropdownOpen(false);
                        }}
                        className={`w-full flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                          viewMode === mode.id
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {mode.icon}
                        {mode.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>}
      </div>
    </header>
  );
};

export default Header;
