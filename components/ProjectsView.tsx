

import React, { useMemo } from 'react';
import { Space, Task, TaskStatus, User } from '../types';
import { useAppContext } from '../context/AppContext';
import { Icon } from './common/Icon';
import { format, isPast, differenceInDays } from 'date-fns';
import Avatar from './common/Avatar';

interface ProjectsViewProps {
  setSelectedListId: (listId: string | null) => void;
  onAddProject: () => void;
}

const ProjectCard: React.FC<{ space: Space, onSelect: () => void }> = ({ space, onSelect }) => {
    const { state } = useAppContext();

    const { progress, latestDueDate, teamMembers, dueDateStatus, dueDateLabel, dueDateValue } = useMemo(() => {
        const spaceTaskIds = new Set(space.lists.flatMap(l => l.tasks));
        const spaceTasks = Array.from(spaceTaskIds).map(id => state.tasks[id]).filter(Boolean);

        if (spaceTasks.length === 0) {
            return { progress: 0, latestDueDate: null, teamMembers: [], dueDateStatus: 'onTrack', dueDateLabel: 'Due Date', dueDateValue: 'No due date' };
        }

        const doneTasks = spaceTasks.filter(t => t.status === TaskStatus.Done).length;
        const progress = Math.round((doneTasks / spaceTasks.length) * 100);

        const dueDates = spaceTasks.map(t => t.dueDate ? new Date(t.dueDate).getTime() : 0).filter(d => d > 0);
        const latestDueDate = dueDates.length > 0 ? new Date(Math.max(...dueDates)) : null;

        const members = new Map<string, User>();
        spaceTasks.forEach(task => {
            task.assignees.forEach(user => {
                if (!members.has(user.id)) {
                    members.set(user.id, user);
                }
            });
        });
        const teamMembers = Array.from(members.values());

        const allTasksDone = progress === 100;
        let dueDateStatus = 'onTrack';
        let dueDateLabel = 'Due Date';
        let dueDateValue = latestDueDate ? format(latestDueDate, 'MMM d, yyyy') : 'No due date';

        if (latestDueDate && !allTasksDone) {
            const now = new Date();
            if (isPast(latestDueDate)) {
                dueDateStatus = 'overdue';
                dueDateLabel = 'Overdue';
            } else {
                const daysUntilDue = differenceInDays(latestDueDate, now);
                if (daysUntilDue <= 7) {
                    dueDateStatus = 'dueSoon';
                    dueDateLabel = 'Due Soon';
                }
            }
        }

        return { progress, latestDueDate, teamMembers, dueDateStatus, dueDateLabel, dueDateValue };
    }, [space, state.tasks]);

    const getStatusStyles = (status: string, hasDueDate: boolean) => {
        switch (status) {
            case 'overdue':
                return {
                    border: 'border-red-500 dark:border-red-500',
                    text: 'text-red-600 dark:text-red-400',
                    icon: <Icon type="alert-triangle" className="w-5 h-5" />
                };
            case 'dueSoon':
                return {
                    border: 'border-orange-400 dark:border-orange-400',
                    text: 'text-orange-600 dark:text-orange-400',
                    icon: <Icon type="clock" className="w-5 h-5" />
                };
            default:
                 return {
                    border: 'border-gray-200 dark:border-gray-700',
                    text: 'text-gray-500 dark:text-gray-400',
                    icon: hasDueDate ? <Icon type="calendarDays" className="w-5 h-5" /> : null
                };
        }
    };
    
    const statusStyles = getStatusStyles(dueDateStatus, !!latestDueDate);


    return (
        <div 
            onClick={onSelect}
            className={`bg-white dark:bg-gray-800 rounded-lg border p-6 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${statusStyles.border}`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <div className="bg-purple-100 dark:bg-purple-900/50 p-2 rounded-lg me-3">
                       {space.icon}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{space.name}</h3>
                </div>
                {space.departmentId && state.departments.find(d => d.id === space.departmentId) && (
                     <span className={`px-2 py-1 text-xs font-semibold rounded-full ${state.departments.find(d => d.id === space.departmentId)?.color} text-white`}>
                        {state.departments.find(d => d.id === space.departmentId)?.name}
                    </span>
                )}
            </div>
            
            <div className="mb-4">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Progress</span>
                    <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <div className="flex items-center justify-between text-sm">
                 <div className="flex items-center space-x-2">
                    {statusStyles.icon && <div className={statusStyles.text}>{statusStyles.icon}</div>}
                    <div>
                        <p className="text-gray-500 dark:text-gray-400">{dueDateLabel}</p>
                        <p className={`font-semibold ${dueDateStatus !== 'onTrack' ? statusStyles.text : 'text-gray-800 dark:text-gray-200'}`}>
                            {dueDateValue}
                        </p>
                    </div>
                </div>
                 <div className="flex -space-x-2">
                    {teamMembers.slice(0, 4).map(user => <Avatar key={user.id} user={user} />)}
                    {teamMembers.length > 4 && <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-semibold border-2 border-white dark:border-gray-800">+{teamMembers.length - 4}</div>}
                </div>
            </div>
        </div>
    );
};

const ProjectsView: React.FC<ProjectsViewProps> = ({ setSelectedListId, onAddProject }) => {
    const { state } = useAppContext();

    const handleSelectProject = (space: Space) => {
        if (space.lists.length > 0) {
            setSelectedListId(space.lists[0].id);
        }
    };

    return (
        <div className="animate-fadeIn">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">All Projects</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {state.spaces.map(space => (
                    <ProjectCard 
                        key={space.id} 
                        space={space} 
                        onSelect={() => handleSelectProject(space)} 
                    />
                ))}
                <div 
                    onClick={onAddProject}
                    className="bg-gray-50 dark:bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 p-6 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-purple-500 transition-all duration-300 flex flex-col items-center justify-center"
                >
                    <Icon type="plus" className="w-10 h-10 text-gray-400 dark:text-gray-500 mb-2" />
                    <h3 className="text-lg font-bold text-gray-600 dark:text-gray-400">Add New Project</h3>
                </div>
            </div>
        </div>
    );
};

export default ProjectsView;
