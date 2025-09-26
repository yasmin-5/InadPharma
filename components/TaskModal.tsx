

import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { useAppContext } from '../context/AppContext';
import { Comment as TaskComment, Task, TaskPriority, TaskStatus, Document, DocumentType } from '../types';
import { PRIORITY_OPTIONS, STATUS_COLORS, STATUS_OPTIONS, CURRENT_USER_ID } from '../constants';
import Avatar from './common/Avatar';
import { Icon } from './common/Icon';
import Tag from './common/Tag';
import { useLanguage } from '../context/LanguageContext';

interface TaskModalProps {
  taskId: string;
  onClose: () => void;
}

const getDocumentIcon = (type: DocumentType) => {
    switch (type) {
        case DocumentType.GoogleDoc: return <Icon type="fileText" className="text-blue-500" />;
        case DocumentType.GoogleSheet: return <Icon type="fileSpreadsheet" className="text-green-500" />;
        case DocumentType.Image: return <Icon type="image" className="text-purple-500" />;
        case DocumentType.PDF: return <Icon type="file" className="text-red-500" />;
        case DocumentType.Link:
        default: return <Icon type="link" className="text-gray-500" />;
    }
};

const AddAttachmentForm: React.FC<{ taskId: string, onDone: () => void }> = ({ taskId, onDone }) => {
    const { dispatch } = useAppContext();
    const { t } = useLanguage();
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [type, setType] = useState<DocumentType>(DocumentType.Link);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && url.trim()) {
            const newAttachment: Document = {
                id: `doc-${Date.now()}`,
                name,
                url,
                type,
            };
            dispatch({ type: 'ADD_ATTACHMENT', payload: { taskId, attachment: newAttachment }});
            onDone();
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg space-y-2">
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t('taskModal.attachmentForm.namePlaceholder')} className="w-full bg-white dark:bg-gray-800 p-2 rounded-md text-sm" />
            <input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder={t('taskModal.attachmentForm.urlPlaceholder')} className="w-full bg-white dark:bg-gray-800 p-2 rounded-md text-sm" />
            <select value={type} onChange={e => setType(e.target.value as DocumentType)} className="w-full bg-white dark:bg-gray-800 p-2 rounded-md text-sm">
                {Object.values(DocumentType).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <div className="flex justify-end space-x-2">
                <button type="button" onClick={onDone} className="px-3 py-1 text-sm rounded-md">{t('taskModal.attachmentForm.cancel')}</button>
                <button type="submit" className="px-3 py-1 text-sm bg-purple-600 text-white rounded-md">{t('taskModal.add')}</button>
            </div>
        </form>
    );
};


const TaskModal: React.FC<TaskModalProps> = ({ taskId, onClose }) => {
  const { state, dispatch } = useAppContext();
  const { t } = useLanguage();
  const [newComment, setNewComment] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAddingAttachment, setIsAddingAttachment] = useState(false);
  const [showAddDependency, setShowAddDependency] = useState(false);

  const { task, dependencies, blocking, subtasks, parentTask } = useMemo(() => {
    const currentTask = state.tasks[taskId];
    if (!currentTask) return { task: null, dependencies: [], blocking: [], subtasks: [], parentTask: null };

    const taskDependencies = (currentTask.dependencies || [])
      .map(depId => state.tasks[depId])
      .filter(Boolean);
    
    // FIX: Explicitly type `t` as `Task` to help TypeScript infer the correct type.
    const tasksBlockingThisOne = Object.values(state.tasks).filter((t: Task) => t.dependencies?.includes(taskId));

    const subtaskObjects = (currentTask.subtasks || []).map(id => state.tasks[id]).filter(Boolean);
    
    const parent = currentTask.parentId ? state.tasks[currentTask.parentId] : null;

    return { task: currentTask, dependencies: taskDependencies, blocking: tasksBlockingThisOne, subtasks: subtaskObjects, parentTask: parent };
  }, [taskId, state.tasks]);
  
  const availableTasksForDependency = useMemo(() => {
    if (!task) return [];
    const descendantIds = new Set<string>();
    const getDescendants = (currentTaskId: string) => {
        descendantIds.add(currentTaskId);
        const t = state.tasks[currentTaskId];
        if (t?.subtasks) {
            t.subtasks.forEach(getDescendants);
        }
    };
    getDescendants(taskId);

    const existingDepIds = new Set(task.dependencies || []);

    return Object.values(state.tasks).filter(
        (t: Task) => !descendantIds.has(t.id) && !existingDepIds.has(t.id)
    );
  }, [taskId, task, state.tasks]);


  if (!task) return null;

  const handleUpdate = (field: keyof Task, value: any) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id: taskId, [field]: value } });
  };
  
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
        const comment: TaskComment = {
            id: `comment-${Date.now()}`,
            author: state.users[CURRENT_USER_ID],
            text: newComment,
            timestamp: new Date().toISOString(),
        };
        dispatch({ type: 'ADD_COMMENT', payload: { taskId, comment }});
        setNewComment('');
    }
  };

  const handleAddSubtask = (e: React.FormEvent) => {
      e.preventDefault();
      if (newSubtaskTitle.trim()) {
          dispatch({ type: 'ADD_SUBTASK', payload: { parentId: taskId, title: newSubtaskTitle, assignees: [], priority: TaskPriority.Normal, dueDate: null } });
          setNewSubtaskTitle('');
      }
  };

  const handleRemoveAttachment = (attachmentId: string) => {
      dispatch({ type: 'REMOVE_ATTACHMENT', payload: { taskId, attachmentId }});
  };

  const handleAddDependency = (depId: string) => {
    if (!depId) return;
    const newDependencies = [...(task.dependencies || []), depId];
    handleUpdate('dependencies', newDependencies);
    setShowAddDependency(false);
  };

  const handleRemoveDependency = (depId: string) => {
    const newDependencies = (task.dependencies || []).filter(id => id !== depId);
    handleUpdate('dependencies', newDependencies);
  };
  
  const DependencyLink: React.FC<{task: Task}> = ({task}) => (
      <div className="flex items-center justify-between text-sm p-2 rounded-md bg-gray-100 dark:bg-gray-700/50">
          <span className="font-medium text-gray-800 dark:text-gray-200">{task.title}</span>
          <Tag className={STATUS_COLORS[task.status]}>{task.status}</Tag>
      </div>
  );

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 md:rounded-xl border-t border-gray-200 dark:border-gray-700 md:border shadow-2xl w-full max-w-4xl h-full md:h-[90vh] flex flex-col animate-slideIn transition-colors duration-300"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 md:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-start">
                <input 
                    type="text"
                    value={task.title}
                    onChange={e => handleUpdate('title', e.target.value)}
                    className="text-xl md:text-2xl font-bold bg-transparent focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-md -ms-2 px-2 py-1 text-gray-900 dark:text-gray-100"
                />
              <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <Icon type="x" />
              </button>
            </div>
            {parentTask && (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {t('taskModal.subtaskOf')} <a href="#" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline">{parentTask.title}</a>
                </div>
            )}
        </header>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Main Content */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{t('taskModal.description')}</h3>
              <textarea
                  value={task.description}
                  onChange={e => handleUpdate('description', e.target.value)}
                  className="w-full h-32 bg-gray-100 dark:bg-gray-900/50 p-3 rounded-md text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder={t('taskModal.descriptionPlaceholder')}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">{t('taskModal.dependsOn')}</h3>
                        <button onClick={() => setShowAddDependency(prev => !prev)} className="text-xs text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                            {showAddDependency ? t('taskModal.attachmentForm.cancel') : t('taskModal.add')}
                        </button>
                    </div>
                    <div className="space-y-2">
                        {dependencies.map(dep => (
                            <div key={dep.id} className="group flex items-center justify-between text-sm p-2 rounded-md bg-gray-100 dark:bg-gray-700/50">
                                <span className="font-medium text-gray-800 dark:text-gray-200 truncate pr-2">{dep.title}</span>
                                <div className="flex items-center space-x-2 flex-shrink-0">
                                    <Tag className={STATUS_COLORS[dep.status]}>{dep.status}</Tag>
                                    <button onClick={() => handleRemoveDependency(dep.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                                        <Icon type="x" className="w-4 h-4 text-gray-500" />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {showAddDependency && (
                            <select
                                onChange={(e) => handleAddDependency(e.target.value)}
                                className="w-full bg-white dark:bg-gray-800 p-2 rounded-md text-sm border border-gray-300 dark:border-gray-600"
                                autoFocus
                                defaultValue=""
                            >
                                <option value="" disabled>-- {t('taskModal.selectDependency')} --</option>
                                {availableTasksForDependency.map(t => (
                                    <option key={t.id} value={t.id}>{t.title}</option>
                                ))}
                            </select>
                        )}
                    </div>
                </div>
                {blocking.length > 0 && <div>
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{t('taskModal.blocking')}</h3>
                  <div className="space-y-2">{blocking.map(b => <DependencyLink key={b.id} task={b} />)}</div>
                </div>}
              </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{t('taskModal.subtasks')}</h3>
              <div className="space-y-2">
                {subtasks.map(st => (
                    <div key={st.id} className="flex items-center justify-between text-sm p-2 rounded-md bg-gray-100 dark:bg-gray-700/50">
                        <span className="font-medium text-gray-800 dark:text-gray-200">{st.title}</span>
                        <Tag className={STATUS_COLORS[st.status]}>{st.status}</Tag>
                    </div>
                ))}
                <form onSubmit={handleAddSubtask} className="flex space-x-2">
                    <input
                        type="text"
                        value={newSubtaskTitle}
                        onChange={e => setNewSubtaskTitle(e.target.value)}
                        placeholder={t('taskModal.addSubtaskPlaceholder')}
                        className="flex-1 bg-white dark:bg-gray-800 p-2 rounded-md text-sm border border-gray-300 dark:border-gray-600"
                    />
                    <button type="submit" className="px-3 py-1 text-sm bg-purple-600 text-white rounded-md font-semibold">{t('taskModal.add')}</button>
                </form>
              </div>
            </div>

            <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">{t('taskModal.attachments')}</h3>
                    {!isAddingAttachment && <button onClick={() => setIsAddingAttachment(true)} className="text-xs text-purple-600 dark:text-purple-400 font-semibold hover:underline">{t('taskModal.addAttachment')}</button>}
                </div>
                <div className="space-y-2">
                    {isAddingAttachment && <AddAttachmentForm taskId={task.id} onDone={() => setIsAddingAttachment(false)} />}
                    {task.attachments.map(doc => (
                        <div key={doc.id} className="group flex items-center justify-between bg-gray-100 dark:bg-gray-700/50 p-2 rounded-md">
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 truncate">
                                {getDocumentIcon(doc.type)}
                                <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{doc.name}</span>
                            </a>
                            <button onClick={() => handleRemoveAttachment(doc.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600">
                                <Icon type="trash2" className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{t('taskModal.comments')}</h3>
              <div className="space-y-4">
                  {task.comments.map(comment => (
                      <div key={comment.id} className="flex items-start space-x-3">
                          <Avatar user={comment.author} />
                          <div className="flex-1 bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
                              <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{comment.author.name}</p>
                              <p className="text-sm text-gray-700 dark:text-gray-300">{comment.text}</p>
                          </div>
                      </div>
                  ))}
              </div>
              <form onSubmit={handleAddComment} className="mt-4 flex items-start space-x-3">
                  <Avatar user={state.users[CURRENT_USER_ID]} />
                  <div className="flex-1">
                      <textarea 
                          value={newComment}
                          onChange={e => setNewComment(e.target.value)}
                          className="w-full bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                          placeholder={t('taskModal.writeCommentPlaceholder')}
                          rows={2}
                      />
                      <button type="submit" className="mt-2 px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-semibold hover:bg-purple-700 transition-colors">{t('taskModal.comment')}</button>
                  </div>
              </form>
            </div>
          </main>

          {/* Sidebar */}
          <aside className="w-full md:w-64 bg-gray-50 dark:bg-gray-800/50 p-4 md:p-6 border-t md:border-t-0 md:border-s border-gray-200 dark:border-gray-700 overflow-y-auto">
            <div className="space-y-6">
                <div>
                    <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 block mb-2">{t('taskModal.status')}</label>
                    <select value={task.status} onChange={e => handleUpdate('status', e.target.value)} className="w-full bg-gray-200 dark:bg-gray-700 p-2 rounded-md text-gray-800 dark:text-gray-200">
                        {STATUS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                 <div>
                    <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 block mb-2">{t('taskModal.priority')}</label>
                     <select value={task.priority} onChange={e => handleUpdate('priority', e.target.value)} className="w-full bg-gray-200 dark:bg-gray-700 p-2 rounded-md text-gray-800 dark:text-gray-200">
                        {PRIORITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                 <div>
                    <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 block mb-2">{t('taskModal.assignees')}</label>
                     <div className="flex -space-x-2">
                        {task.assignees.map((user) => (
                            <Avatar key={user.id} user={user} />
                        ))}
                    </div>
                </div>
                 <div>
                    <label className="text-sm font-semibold text-gray-500 dark:text-gray-400 block mb-2">{t('taskModal.dueDate')}</label>
                     <input 
                        type="date"
                        value={task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : ''}
                        onChange={e => handleUpdate('dueDate', e.target.value ? new Date(e.target.value).toISOString() : null)}
                        className="w-full bg-gray-200 dark:bg-gray-700 p-2 rounded-md text-gray-800 dark:text-gray-200"
                    />
                </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
