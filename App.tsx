

import React, { useState, useMemo } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BoardView from './components/BoardView';
import TableView from './components/TableView';
import TaskModal from './components/TaskModal';
import { ViewMode, DueDateFilter, TaskStatus } from './types';
import DashboardView from './components/DashboardView';
import CalendarView from './components/CalendarView';
import GanttView from './components/GanttView';
import TimelineView from './components/TimelineView';
import WorkloadView from './components/WorkloadView';
import MindMapView from './components/MapView';
import GenerateTasksModal from './components/GenerateTasksModal';
import { LanguageProvider } from './context/LanguageContext';
import { isToday, isThisWeek, isPast, parseISO } from 'date-fns';
import ProjectsView from './components/ProjectsView';
import BottomActionBar from './components/BottomActionBar';
import ActionModal from './components/ActionModal';
import AddProjectModal from './components/AddProjectModal';
import ProfileView from './components/ProfileView';
import PeopleView from './components/PeopleView';

export type ActionModalType = 'team' | 'subtask' | 'form' | 'document' | 'department' | 'user' | 'task' | 'create-team';
export type ActivePage = 'projects' | 'list' | 'profile' | 'people';

const MainContent = () => {
    const { state } = useAppContext();
    const [selectedListId, setSelectedListId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<ViewMode>('board');
    const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [isGenerateModalOpen, setGenerateModalOpen] = useState(false);
    const [activeModal, setActiveModal] = useState<ActionModalType | null>(null);
    const [modalContext, setModalContext] = useState<any>(null);
    const [isAddProjectModalOpen, setAddProjectModalOpen] = useState(false);
    const [activePage, setActivePage] = useState<ActivePage>('projects');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    const handleSelectList = (listId: string | null) => {
        setSelectedListId(listId);
        setActivePage(listId ? 'list' : 'projects');
        setSidebarOpen(false); // Close sidebar on selection
    };
    
    const handleOpenModal = (modalType: ActionModalType, context: any = null) => {
        setActiveModal(modalType);
        setModalContext(context);
    };

    const handleSelectProfile = () => {
        setSelectedListId(null);
        setActivePage('profile');
        setSidebarOpen(false);
    };

    const handleSelectPeople = () => {
        setSelectedListId(null);
        setActivePage('people');
        setSidebarOpen(false);
    };

    const { currentList, tasksForList } = useMemo(() => {
        if (!selectedListId) return { currentList: null, tasksForList: [] };

        const list = state.spaces.flatMap(s => s.lists).find(l => l.id === selectedListId) || null;
        let tasks = list ? list.tasks.map(taskId => state.tasks[taskId]).filter(Boolean) : [];

        if (dueDateFilter !== 'all') {
            tasks = tasks.filter(task => {
                if (!task.dueDate) {
                    return dueDateFilter === 'none';
                }
                const dueDate = parseISO(task.dueDate);
                switch (dueDateFilter) {
                    case 'overdue':
                        return isPast(dueDate) && task.status !== TaskStatus.Done;
                    case 'today':
                        return isToday(dueDate);
                    case 'week':
                        return isThisWeek(dueDate, { weekStartsOn: 1 }); // Monday start
                    case 'none':
                        return false;
                    default:
                        return true;
                }
            });
        }

        return { currentList: list, tasksForList: tasks };
    }, [selectedListId, state.spaces, state.tasks, dueDateFilter]);
    
    const renderPage = () => {
        switch(activePage) {
            case 'profile':
                return <ProfileView />;
            case 'people':
                return <PeopleView onAddUser={() => handleOpenModal('user')} />;
            case 'list':
                 if (!selectedListId || !currentList) {
                    // Fallback to projects view if list is not found
                    return <ProjectsView setSelectedListId={handleSelectList} onAddProject={() => setAddProjectModalOpen(true)} />;
                }
                switch(viewMode) {
                    case 'dashboard':
                        return <DashboardView tasks={tasksForList} onTaskClick={setSelectedTaskId} />;
                    case 'board':
                        return <BoardView tasks={tasksForList} listId={selectedListId} onTaskClick={setSelectedTaskId} />;
                    case 'table':
                        return <TableView tasks={tasksForList} onTaskClick={setSelectedTaskId} />;
                    case 'calendar':
                        return <CalendarView tasks={tasksForList} onTaskClick={setSelectedTaskId} />;
                    case 'gantt':
                        return <GanttView tasks={tasksForList} onTaskClick={setSelectedTaskId} />;
                    case 'timeline':
                        return <TimelineView tasks={tasksForList} onTaskClick={setSelectedTaskId} />;
                    case 'workload':
                        return <WorkloadView tasks={tasksForList} />;
                    case 'mindmap':
                        return <MindMapView tasks={tasksForList} list={currentList} onTaskClick={setSelectedTaskId} />;
                    default:
                        return <BoardView tasks={tasksForList} listId={selectedListId} onTaskClick={setSelectedTaskId} />;
                }
            case 'projects':
            default:
                return <ProjectsView setSelectedListId={handleSelectList} onAddProject={() => setAddProjectModalOpen(true)} />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans transition-colors duration-300">
             {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                ></div>
            )}
            <Sidebar 
                selectedListId={selectedListId} 
                setSelectedListId={handleSelectList} 
                onSelectProfile={handleSelectProfile}
                onSelectPeople={handleSelectPeople}
                onOpenModal={handleOpenModal}
                activePage={activePage}
                isMobileOpen={isSidebarOpen}
                onMobileClose={() => setSidebarOpen(false)}
            />
            <div className="flex-1 flex flex-col overflow-hidden relative">
                <Header 
                    currentList={currentList} 
                    viewMode={viewMode} 
                    setViewMode={setViewMode}
                    dueDateFilter={dueDateFilter}
                    setDueDateFilter={setDueDateFilter}
                    onGenerateTasks={() => setGenerateModalOpen(true)}
                    activePage={activePage}
                    onMenuClick={() => setSidebarOpen(true)}
                />
                <main className="flex-1 overflow-x-auto overflow-y-auto p-4 sm:p-6 bg-gray-50 dark:bg-gray-800/50 transition-colors duration-300">
                    {renderPage()}
                </main>
                <BottomActionBar onButtonClick={handleOpenModal} />
            </div>
            {selectedTaskId && (
                <TaskModal 
                    taskId={selectedTaskId} 
                    onClose={() => setSelectedTaskId(null)} 
                />
            )}
            {isGenerateModalOpen && (
                <GenerateTasksModal
                    listId={selectedListId || ''}
                    onClose={() => setGenerateModalOpen(false)}
                />
            )}
            {activeModal && (
                <ActionModal
                    modalType={activeModal}
                    modalContext={modalContext}
                    onClose={() => setActiveModal(null)}
                />
            )}
            {isAddProjectModalOpen && (
                <AddProjectModal
                    onClose={() => setAddProjectModalOpen(false)}
                />
            )}
        </div>
    );
};


const App = () => {
    return (
        <ThemeProvider>
            <NotificationProvider>
                <AppProvider>
                    <LanguageProvider>
                        <MainContent />
                    </LanguageProvider>
                </AppProvider>
            </NotificationProvider>
        </ThemeProvider>
    );
};

export default App;
