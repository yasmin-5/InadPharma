import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Icon } from './common/Icon';
import { useAppContext } from '../context/AppContext';
import { TaskPriority } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface GenerateTasksModalProps {
  listId: string;
  onClose: () => void;
}

interface GeneratedTask {
    title: string;
    description: string;
    dependencies?: string[];
}

const TEMPLATES = [
    { title: "New Feature Rollout", prompt: "Create a project plan for a new feature rollout, from final development stages to public announcement." },
    { title: "Marketing Campaign", prompt: "Generate the key tasks for a new digital marketing campaign to promote a product." },
    { title: "Bug Squashing Sprint", prompt: "Outline a 1-week sprint plan to identify, prioritize, and fix critical bugs in the application." },
];

const GenerateTasksModal: React.FC<GenerateTasksModalProps> = ({ listId, onClose }) => {
    const { dispatch } = useAppContext();
    const { t } = useLanguage();
    const [prompt, setPrompt] = useState('');
    const [generatedTasks, setGeneratedTasks] = useState<GeneratedTask[]>([]);
    const [selectedTasks, setSelectedTasks] = useState<Record<number, boolean>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        setIsLoading(true);
        setError(null);
        setGeneratedTasks([]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Based on the goal "${prompt}", break it down into actionable tasks for a project management system. For each task, provide a title, a brief description, and an optional 'dependencies' array listing the titles of tasks that must be completed first.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            tasks: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        title: { type: Type.STRING },
                                        description: { type: Type.STRING },
                                        dependencies: { type: Type.ARRAY, items: { type: Type.STRING } }
                                    },
                                    required: ["title", "description"]
                                }
                            }
                        }
                    }
                }
            });

            const jsonResponse = JSON.parse(response.text);
            const tasks = jsonResponse.tasks || [];
            setGeneratedTasks(tasks);
            setSelectedTasks(tasks.reduce((acc: Record<number, boolean>, _, index: number) => {
                acc[index] = true;
                return acc;
            }, {}));

        } catch (e) {
            console.error(e);
            setError(t('generateTasksModal.error'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddTask = () => {
        const tasksToAdd = generatedTasks
            .filter((_, index) => selectedTasks[index])
            .map(task => ({
                ...task,
                listId,
                priority: TaskPriority.Normal,
                startDate: null,
                dueDate: null,
                assignees: [], // Default to unassigned
            }));
        
        dispatch({ type: 'ADD_TASKS', payload: { tasks: tasksToAdd, listId }});
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center animate-fadeIn" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-2xl flex flex-col animate-slideIn" onClick={e => e.stopPropagation()}>
                <header className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <Icon type="sparkles" className="text-purple-500" />
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{t('generateTasksModal.title')}</h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Icon type="x" />
                    </button>
                </header>

                <main className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div>
                        <label htmlFor="prompt" className="text-sm font-semibold text-gray-600 dark:text-gray-400">{t('generateTasksModal.promptLabel')}</label>
                         <div className="flex space-x-2 mt-1 mb-2">
                            {TEMPLATES.map(template => (
                                <button key={template.title} onClick={() => setPrompt(template.prompt)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-xs rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/50">
                                    {template.title}
                                </button>
                            ))}
                        </div>
                        <textarea
                            id="prompt"
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-gray-900/50 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder={t('generateTasksModal.promptPlaceholder')}
                            rows={3}
                        />
                    </div>
                    
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    
                    {isLoading && <div className="text-center p-4">{t('generateTasksModal.generating')}</div>}
                    
                    {generatedTasks.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold">{t('generateTasksModal.suggestedTasks')}</h3>
                            {generatedTasks.map((task, index) => (
                                <div key={index} className="flex items-start p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedTasks[index]} 
                                        onChange={() => setSelectedTasks(prev => ({...prev, [index]: !prev[index]}))}
                                        className="mt-1 h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                    />
                                    <div className="ms-3 flex-1">
                                        <p className="font-medium text-gray-900 dark:text-gray-200">{task.title}</p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">{task.description}</p>
                                        {task.dependencies && task.dependencies.length > 0 && (
                                            <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                <strong>{t('generateTasksModal.dependencies')}</strong> {task.dependencies.join(', ')}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>

                <footer className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg font-semibold text-sm">{t('generateTasksModal.cancel')}</button>
                    {generatedTasks.length === 0 ? (
                        <button onClick={handleGenerate} disabled={isLoading} className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold text-sm hover:bg-purple-700 disabled:opacity-50">
                            {isLoading ? t('generateTasksModal.generatingButton') : t('generateTasksModal.generate')}
                        </button>
                    ) : (
                        <button onClick={handleAddTask} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold text-sm hover:bg-green-700">
                            {t('generateTasksModal.addSelected')}
                        </button>
                    )}
                </footer>
            </div>
        </div>
    );
};

export default GenerateTasksModal;