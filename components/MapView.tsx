import React, { useState, useMemo, useRef, useLayoutEffect, useCallback } from 'react';
import { Task, TaskList } from '../types';
import { Icon } from './common/Icon';
import { STATUS_COLORS } from '../constants';
import { useAppContext } from '../context/AppContext';

interface MindMapViewProps {
  tasks: Task[];
  list: TaskList | null;
  onTaskClick: (taskId: string) => void;
}
interface MindMapNodeProps {
    task: Task;
    allTasks: Map<string, Task>;
    collapsedNodes: Record<string, boolean>;
    toggleCollapse: (taskId: string) => void;
    onTaskClick: (taskId: string) => void;
    setNodeRef: (id: string, el: HTMLDivElement | null) => void;
}

const Node: React.FC<MindMapNodeProps> = React.memo(({ task, allTasks, collapsedNodes, toggleCollapse, onTaskClick, setNodeRef }) => {
    const { dispatch } = useAppContext();
    const [isDragOver, setIsDragOver] = useState(false);
    const isCollapsed = collapsedNodes[task.id];
    const children = (task.subtasks || []).map(id => allTasks.get(id)).filter((t): t is Task => !!t);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.stopPropagation();
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.stopPropagation();
        const draggedTaskId = e.dataTransfer.getData('text/plain');
        if (draggedTaskId && draggedTaskId !== task.id) {
            dispatch({ type: 'REPARENT_TASK', payload: { taskId: draggedTaskId, newParentId: task.id } });
        }
        setIsDragOver(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.stopPropagation();
        setIsDragOver(false);
    };

    const statusColor = STATUS_COLORS[task.status] || '';
    const borderColorClass = statusColor.replace('bg-', 'border-').replace('text-', 'border-').replace(/border-gray-\d+/, 'border-gray-400').replace(/border-\w+-\d+/, `dark:border-${statusColor.match(/text-(\w+)-\d+/)?.[1]}-500`);

    return (
        <div className="flex items-center">
            <div
                ref={el => setNodeRef(task.id, el)}
                id={`mindmap-node-${task.id}`}
                className={`relative bg-white dark:bg-gray-800 p-2 px-4 rounded-lg shadow-sm border-2 transition-all duration-200 ${isDragOver ? 'border-purple-500 scale-105' : borderColorClass}`}
                draggable
                onDragStart={handleDragStart}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => onTaskClick(task.id)}
            >
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm cursor-pointer">{task.title}</p>
                {children.length > 0 && (
                     <button
                        onClick={(e) => { e.stopPropagation(); toggleCollapse(task.id); }}
                        className="absolute w-5 h-5 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center -end-2.5 top-1/2 -translate-y-1/2 hover:bg-purple-200 dark:hover:bg-purple-700 transition-transform"
                        style={{ transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)'}}
                    >
                        <Icon type="chevronDown" className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                )}
            </div>
            {!isCollapsed && children.length > 0 && (
                <div className="flex flex-col justify-center gap-y-4 ps-16">
                    {children.map(child => <Node key={child.id} task={child} {...{ allTasks, collapsedNodes, toggleCollapse, onTaskClick, setNodeRef }} />)}
                </div>
            )}
        </div>
    );
});

const MindMapView: React.FC<MindMapViewProps> = ({ tasks, list, onTaskClick }) => {
    const { state, dispatch } = useAppContext();
    const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 50, y: 200 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [connectors, setConnectors] = useState<React.ReactNode[]>([]);
    
    const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const setNodeRef = useCallback((id: string, el: HTMLDivElement | null) => {
        nodeRefs.current[id] = el;
    }, []);

    const { rootTasks, taskMap } = useMemo(() => {
        const map = new Map(tasks.map(task => [task.id, task]));
        const roots = tasks.filter(task => !task.parentId || !map.has(task.parentId));
        return { rootTasks: roots, taskMap: map };
    }, [tasks]);

    useLayoutEffect(() => {
        const newConnectors: React.ReactNode[] = [];
        const drawnDependencies = new Set<string>();

        const getElRect = (id: string) => nodeRefs.current[id]?.getBoundingClientRect();
        const containerRect = nodeRefs.current['mindmap-container']?.getBoundingClientRect();
        if (!containerRect) return;

        for (const task of taskMap.values()) {
            const parentElRect = getElRect(task.id);
            if (!parentElRect) continue;

            const children = (task.subtasks || []).map(id => taskMap.get(id)).filter(Boolean);
            for (const child of children) {
                if (!child) continue;
                const childElRect = getElRect(child.id);
                if (!childElRect) continue;
                
                const startX = parentElRect.right - containerRect.left;
                const startY = parentElRect.top + parentElRect.height / 2 - containerRect.top;
                const endX = childElRect.left - containerRect.left;
                const endY = childElRect.top + childElRect.height / 2 - containerRect.top;

                const d = `M ${startX} ${startY} C ${startX + 50} ${startY}, ${endX - 50} ${endY}, ${endX} ${endY}`;
                newConnectors.push(<path key={`${task.id}-${child.id}`} d={d} stroke="var(--color-gray-300)" strokeWidth="2" fill="none" />);
            }
            
            const dependencies = (task.dependencies || []).map(id => taskMap.get(id)).filter(Boolean);
            for (const dep of dependencies) {
                if (!dep) continue;
                const depKey = [task.id, dep.id].sort().join('-');
                if (drawnDependencies.has(depKey)) continue;

                const depElRect = getElRect(dep.id);
                if (!depElRect) continue;

                const startX = parentElRect.left - containerRect.left;
                const startY = parentElRect.top + parentElRect.height / 2 - containerRect.top;
                const endX = depElRect.right - containerRect.left;
                const endY = depElRect.top + depElRect.height / 2 - containerRect.top;

                const d = `M ${startX} ${startY} C ${startX - 50} ${startY}, ${endX + 50} ${endY}, ${endX} ${endY}`;
                newConnectors.push(<path key={`dep-${depKey}`} d={d} stroke="var(--color-orange-400)" strokeWidth="2" strokeDasharray="5,5" fill="none" />);
                drawnDependencies.add(depKey);
            }
        }
        setConnectors(newConnectors);
    }, [tasks, collapsedNodes, taskMap, pan, zoom]);

    const toggleCollapse = (taskId: string) => {
        setCollapsedNodes(prev => ({ ...prev, [taskId]: !prev[taskId] }));
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target !== e.currentTarget) return;
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    };
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isPanning) return;
        setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    };
    const handleMouseUp = () => setIsPanning(false);

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        e.preventDefault();
        const newZoom = Math.max(0.2, Math.min(2, zoom - e.deltaY * 0.001));
        setZoom(newZoom);
    };
    
    const handleDropOnCanvas = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('text/plain');
        if (taskId && state.tasks[taskId]?.parentId) {
            dispatch({ type: 'REPARENT_TASK', payload: { taskId, newParentId: null }});
        }
    };

    return (
        <div 
            ref={el => setNodeRef('mindmap-container', el)}
            className="w-full h-full bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden relative select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            onDrop={handleDropOnCanvas}
            onDragOver={(e) => e.preventDefault()}
        >
            <div
                className="transition-transform duration-100 ease-out"
                style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`, transformOrigin: '0 0' }}
            >
                <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ width: 10000, height: 10000, transform: `translate(-${pan.x}px, -${pan.y}px) scale(${1/zoom})` }}>
                    <g transform={`scale(${zoom}) translate(${pan.x}, ${pan.y})`}>
                       {connectors}
                    </g>
                </svg>

                <div className="flex items-center gap-x-16">
                    <div 
                        ref={el => setNodeRef('root', el)}
                        className="bg-purple-600 text-white p-3 px-6 rounded-lg shadow-lg text-lg font-bold">
                        {list?.name}
                    </div>
                    <div className="flex flex-col justify-center gap-y-4">
                        {rootTasks.map(task => <Node key={task.id} task={task} {...{ allTasks: taskMap, collapsedNodes, toggleCollapse, onTaskClick, setNodeRef }} />)}
                    </div>
                </div>
            </div>

            <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
                <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="w-10 h-10 bg-white dark:bg-gray-700 rounded-md shadow border flex items-center justify-center"><Icon type="plus" /></button>
                <button onClick={() => setZoom(z => Math.max(0.2, z - 0.1))} className="w-10 h-10 bg-white dark:bg-gray-700 rounded-md shadow border flex items-center justify-center"><Icon type="chevronUp" className="rotate-180" /></button>
            </div>
        </div>
    );
};

export default MindMapView;