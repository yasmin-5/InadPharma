

import React, { useState } from 'react';
import { Icon } from './common/Icon';
import { useAppContext } from '../context/AppContext';

interface AddProjectModalProps {
  onClose: () => void;
}

const AddProjectModal: React.FC<AddProjectModalProps> = ({ onClose }) => {
    const { state, dispatch } = useAppContext();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        charterUrl: '',
        assetsUrl: '',
        departmentId: '',
        listNames: 'To Do, In Progress, Done',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.name.trim()) {
            dispatch({
                type: 'ADD_SPACE',
                payload: {
                    name: formData.name,
                    description: formData.description,
                    charterUrl: formData.charterUrl,
                    assetsUrl: formData.assetsUrl,
                    departmentId: formData.departmentId || undefined,
                    listNames: formData.listNames.split(',').map(s => s.trim()).filter(Boolean),
                }
            });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center animate-fadeIn" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-lg flex flex-col animate-slideIn" onClick={e => e.stopPropagation()}>
                <header className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <Icon type="filePlus" className="text-purple-500" />
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Create New Project</h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Icon type="x" />
                    </button>
                </header>
                <form onSubmit={handleSubmit}>
                    <main className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                        <FormInput name="name" label="Project Name" value={formData.name} onChange={handleInputChange} placeholder="e.g., Project Phoenix" required />
                        <FormTextarea name="description" label="Project Description" value={formData.description} onChange={handleInputChange} placeholder="A short summary of the project's goals." />
                        <FormSelect name="departmentId" label="Department (Optional)" value={formData.departmentId} onChange={handleInputChange}>
                            <option value="">-- Select a department --</option>
                            {state.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </FormSelect>
                        <FormInput name="listNames" label="Initial Lists" value={formData.listNames} onChange={handleInputChange} placeholder="Comma-separated, e.g., To Do, In Progress, Done" />
                        <FormInput name="charterUrl" label="Project Charter (Optional)" value={formData.charterUrl} onChange={handleInputChange} placeholder="Link to Google Doc, Notion, etc." />
                        <FormInput name="assetsUrl" label="Project Assets (Optional)" value={formData.assetsUrl} onChange={handleInputChange} placeholder="Link to Figma, Drive folder, etc." />
                    </main>
                    <footer className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg font-semibold text-sm">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold text-sm hover:bg-purple-700">Create Project</button>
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

export default AddProjectModal;