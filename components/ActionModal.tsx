

import React, { useState, useEffect } from 'react';
import { Icon } from './common/Icon';
import { useAppContext } from '../context/AppContext';
import { PRIORITY_OPTIONS, CURRENT_USER_ID } from '../constants';
import { Task, TaskStatus, DocumentType, Team, User, TaskPriority } from '../types';
import { ActionModalType } from '../App';

// MultiSelect helper component
const MultiSelect: React.FC<{
  name: string;
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}> = ({ name, label, options, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (value: string) => {
    const newSelected = selected.includes(value)
      ? selected.filter(item => item !== value)
      : [...selected, value];
    onChange(newSelected);
  };

  return (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <div className="relative">
            <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md border border-gray-300 dark:border-gray-600 text-start">
                <span className="block truncate">
                    {selected.length > 0 ? `${selected.length} selected` : 'Select...'}
                </span>
            </button>
            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-300 dark:border-gray-600 max-h-40 overflow-auto">
                    {options.map(option => (
                        <label key={option.value} className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selected.includes(option.value)}
                                onChange={() => handleSelect(option.value)}
                                className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                            />
                            <span className="ms-3 text-sm text-gray-900 dark:text-gray-200">{option.label}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    </div>
  );
};


interface ActionModalProps {
  modalType: ActionModalType;
  onClose: () => void;
  modalContext?: { teamId?: string };
}

const ActionModal: React.FC<ActionModalProps> = ({ modalType, onClose, modalContext }) => {
    const { state, dispatch } = useAppContext();
    const [formData, setFormData] = useState<any>({
        assignees: [],
        memberIds: [],
        dependencies: [],
        teamIds: [],
    });

    useEffect(() => {
        // Reset form data when modal type changes to avoid stale data
        setFormData({ assignees: [], memberIds: [], dependencies: [], teamIds: [] });
        
        // Pre-fill teamId if context is provided for adding a user
        if (modalType === 'user' && modalContext?.teamId) {
            setFormData(prev => ({ ...prev, teamIds: [modalContext.teamId] }));
        }
    }, [modalType, modalContext]);
    
    const userTasks = Object.values(state.tasks).filter((t: Task) => t.status !== TaskStatus.Done);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleMultiSelectChange = (name: string, value: string[]) => {
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        switch(modalType) {
            case 'task':
                if (formData.title && formData.listId) {
                    const assignees = (formData.assignees || []).map((id: string) => state.users[id]);
                    dispatch({
                        type: 'ADD_TASK',
                        payload: {
                            task: {
                                title: formData.title,
                                description: formData.description || '',
                                listId: formData.listId,
                                assignees: assignees,
                                priority: formData.priority || TaskPriority.Normal,
                                startDate: null,
                                dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
                                dependencies: formData.dependencies || [],
                                attachments: [],
                            }
                        }
                    });
                }
                break;
            case 'create-team':
                if (formData.name) {
                    dispatch({
                        type: 'ADD_TEAM',
                        payload: {
                            name: formData.name,
                            memberIds: formData.memberIds || [],
                        }
                    });
                }
                break;
            case 'team':
                // In a real app, this would dispatch an action to update a team.
                console.log("Team members updated:", formData);
                break;
            case 'subtask':
                 if (formData.parentId && formData.title) {
                    const assignees = (formData.assignees || []).map((id: string) => state.users[id]);
                    dispatch({
                        type: 'ADD_SUBTASK', payload: {
                            parentId: formData.parentId,
                            title: formData.title,
                            assignees: assignees,
                            priority: formData.priority || TaskPriority.Normal,
                            dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
                            dependencies: formData.dependencies || [],
                        }
                    });
                }
                break;
            case 'form':
                console.log("Form created:", formData);
                break;
            case 'document':
                if (formData.taskId && formData.attachmentUrl) {
                    dispatch({
                        type: 'ADD_ATTACHMENT',
                        payload: {
                            taskId: formData.taskId,
                            attachment: {
                                id: `doc-${Date.now()}`,
                                name: formData.attachmentName || 'Attachment',
                                url: formData.attachmentUrl,
                                type: DocumentType.Link
                            }
                        }
                    });
                }
                break;
            case 'department':
                if (formData.name) {
                    dispatch({
                        type: 'ADD_DEPARTMENT',
                        payload: { name: formData.name, color: formData.color || 'bg-gray-500' }
                    });
                }
                break;
            case 'user':
                if (formData.name && formData.email && formData.role) {
                    dispatch({
                        type: 'ADD_USER',
                        payload: { name: formData.name, email: formData.email, role: formData.role, teamIds: formData.teamIds }
                    });
                }
                break;
        }
        onClose();
    };

    const renderFormContent = () => {
        // FIX: Explicitly type `u` as `User` to prevent TypeScript from inferring it as `unknown`.
        const userOptions = Object.values(state.users).map((u: User) => ({ value: u.id, label: u.name }));
        const allTasksOptions = Object.values(state.tasks).map((t: Task) => ({ value: t.id, label: t.title }));
        const teamOptions = state.teams.map((t: Team) => ({ value: t.id, label: t.name }));

        switch(modalType) {
            case 'task': return (
                <>
                    <FormInput name="title" label="Task Title" onChange={handleInputChange} placeholder="What needs to be done?" required />
                    <FormTextarea name="description" label="Description" onChange={handleInputChange} placeholder="Add more details..." />
                    <FormSelect name="listId" label="List" onChange={handleInputChange} required>
                        <option value="">-- Select a list --</option>
                        {state.spaces.map(space => (
                            <optgroup label={space.name} key={space.id}>
                                {space.lists.map(list => <option key={list.id} value={list.id}>{list.name}</option>)}
                            </optgroup>
                        ))}
                    </FormSelect>
                    <MultiSelect name="assignees" label="Assignees" options={userOptions} selected={formData.assignees} onChange={(v) => handleMultiSelectChange('assignees', v)} />
                    <div className="grid grid-cols-2 gap-4">
                        <FormSelect name="priority" label="Priority" onChange={handleInputChange} defaultValue={TaskPriority.Normal}>
                            {PRIORITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </FormSelect>
                        <FormInput name="dueDate" label="Due Date" type="date" onChange={handleInputChange} />
                    </div>
                     <MultiSelect name="dependencies" label="Dependencies" options={allTasksOptions} selected={formData.dependencies} onChange={(v) => handleMultiSelectChange('dependencies', v)} />
                </>
            );
            case 'create-team': return (
                <>
                    <FormInput name="name" label="Team Name" onChange={handleInputChange} placeholder="e.g., Marketing Avengers" required />
                    <MultiSelect name="memberIds" label="Members" options={userOptions} selected={formData.memberIds} onChange={(v) => handleMultiSelectChange('memberIds', v)} />
                </>
            );
            case 'team': return (
                <>
                    <FormSelect name="teamId" label="Select Team" onChange={handleInputChange}>
                       {state.teams.map((t: Team) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </FormSelect>
                    <FormSelect name="userId" label="Add Member" onChange={handleInputChange}>
                        <option value="">-- Select user --</option>
                        {Object.values(state.users).map((u: User) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </FormSelect>
                    <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-4">Invite new users by email (coming soon).</p>
                </>
            );
            case 'subtask': return (
                 <>
                    <FormSelect name="parentId" label="Parent Task" onChange={handleInputChange} required>
                        <option value="">-- Select a task --</option>
                        {userTasks.map((t: Task) => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </FormSelect>
                    <FormInput name="title" label="Subtask Title" onChange={handleInputChange} required />
                    <MultiSelect name="assignees" label="Assignees" options={userOptions} selected={formData.assignees} onChange={(v) => handleMultiSelectChange('assignees', v)} />
                     <div className="grid grid-cols-2 gap-4">
                        <FormSelect name="priority" label="Priority" onChange={handleInputChange} defaultValue={TaskPriority.Normal}>
                            {PRIORITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </FormSelect>
                        <FormInput name="dueDate" label="Due Date" type="date" onChange={handleInputChange} />
                    </div>
                    <MultiSelect name="dependencies" label="Dependencies" options={allTasksOptions} selected={formData.dependencies} onChange={(v) => handleMultiSelectChange('dependencies', v)} />
                 </>
            );
            case 'form': return (
                <>
                    <FormInput name="formName" label="Form Name" onChange={handleInputChange} placeholder="e.g., Customer Feedback" required />
                    <FormTextarea name="formDescription" label="Description" onChange={handleInputChange} />
                    <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-4">Form builder with custom fields (text, dropdowns, etc.) coming soon.</p>
                </>
            );
            case 'document': return (
                 <>
                    <FormSelect name="taskId" label="Attach to Task" onChange={handleInputChange} required>
                        <option value="">-- Select a task --</option>
                        {userTasks.map((t: Task) => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </FormSelect>
                    <FormInput name="attachmentName" label="Document Name" onChange={handleInputChange} placeholder="e.g., Final Proposal.pdf" />
                    <FormInput name="attachmentUrl" label="Document Link" onChange={handleInputChange} placeholder="https://..." required/>
                 </>
            );
             case 'department': return (
                 <>
                    <FormInput name="name" label="Department Name" onChange={handleInputChange} placeholder="e.g., Human Resources" required />
                    <FormSelect name="color" label="Color" onChange={handleInputChange} defaultValue="bg-gray-500">
                        <option value="bg-red-500">Red</option>
                        <option value="bg-blue-500">Blue</option>
                        <option value="bg-green-500">Green</option>
                        <option value="bg-yellow-500">Yellow</option>
                        <option value="bg-indigo-500">Indigo</option>
                    </FormSelect>
                 </>
            );
            case 'user': return (
                <>
                    <FormInput name="name" label="Full Name" onChange={handleInputChange} placeholder="e.g., Jane Doe" required />
                    <FormInput name="email" type="email" label="Email Address" onChange={handleInputChange} placeholder="e.g., jane.doe@example.com" required />
                    <FormSelect name="role" label="Role" onChange={handleInputChange} defaultValue="Member" required>
                        <option value="Member">Member</option>
                        <option value="Admin">Admin</option>
                    </FormSelect>
                     <MultiSelect name="teamIds" label="Add to Teams (Optional)" options={teamOptions} selected={formData.teamIds} onChange={(v) => handleMultiSelectChange('teamIds', v)} />
                </>
            );
        }
    }

    const titles: Record<ActionModalType, string> = {
        task: "Create New Task",
        'create-team': "Create New Team",
        team: "Manage Team",
        subtask: "Add Subtask",
        form: "Create a Form",
        document: "Upload Document",
        department: "Add Department",
        user: "Add New User"
    };
    
    const icons: Record<ActionModalType, React.ReactNode> = {
        task: <Icon type="filePlus" className="text-purple-500" />,
        'create-team': <Icon type="user-plus" className="text-cyan-500" />,
        team: <Icon type="users" className="text-purple-500" />,
        subtask: <Icon type="gitBranch" className="text-blue-500" />,
        form: <Icon type="clipboard-list" className="text-green-500" />,
        document: <Icon type="upload-cloud" className="text-orange-500" />,
        department: <Icon type="building-2" className="text-indigo-500" />,
        user: <Icon type="user-plus" className="text-green-500" />,
    };

    return (
         <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center animate-fadeIn" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-lg flex flex-col animate-slideIn" onClick={e => e.stopPropagation()}>
                <header className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        {icons[modalType]}
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{titles[modalType]}</h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Icon type="x" />
                    </button>
                </header>
                <form onSubmit={handleSubmit}>
                    <main className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                        {renderFormContent()}
                    </main>
                    <footer className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg font-semibold text-sm">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold text-sm hover:bg-purple-700">Submit</button>
                    </footer>
                </form>
            </div>
        </div>
    );
};

// Helper components for form inputs
const FormInput: React.FC<any> = ({ label, ...props }) => (
    <div>
        <label htmlFor={props.id || props.name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <input {...props} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-300 dark:border-gray-600" />
    </div>
);
const FormTextarea: React.FC<any> = ({ label, ...props }) => (
    <div>
        <label htmlFor={props.id || props.name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <textarea {...props} rows={3} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-300 dark:border-gray-600" />
    </div>
);
const FormSelect: React.FC<any> = ({ label, children, ...props }) => (
    <div>
        <label htmlFor={props.id || props.name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <select {...props} className="w-full bg-gray-100 dark:bg-gray-900/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-300 dark:border-gray-600">
            {children}
        </select>
    </div>
);

export default ActionModal;
