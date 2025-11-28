import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    priority: string;
    status: string;
    dueDate?: string;
    project_id: number;
    assignee?: {
        username: string;
    };
}

interface ColumnProps {
    id: string;
    title: string;
    tasks: Task[];
    onAddTask?: () => void;
    onTaskClick?: (task: Task) => void;
}

export default function Column({ id, title, tasks, onAddTask, onTaskClick }: ColumnProps) {
    return (
        <div className="bg-slate-800/50 p-4 rounded-2xl w-80 flex-shrink-0 flex flex-col max-h-full border border-slate-700/50">
            <div className="flex justify-between items-center mb-4 px-1">
                <div className="flex items-center space-x-2">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide">{title}</h3>
                    <span className="bg-slate-700 text-slate-400 text-xs font-medium px-2 py-0.5 rounded-full">
                        {tasks.length}
                    </span>
                </div>
                {onAddTask && (
                    <button
                        onClick={onAddTask}
                        className="text-slate-400 hover:text-white hover:bg-slate-700 p-1 rounded transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                )}
            </div>

            <Droppable droppableId={id}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 overflow-y-auto min-h-[150px] transition-colors rounded-xl ${snapshot.isDraggingOver ? 'bg-slate-700/30 ring-2 ring-violet-500/20 ring-inset' : ''
                            }`}
                    >
                        <div className="p-1 space-y-3">
                            {tasks.map((task, index) => (
                                <TaskCard key={task.id} task={task} index={index} onClick={() => onTaskClick && onTaskClick(task)} />
                            ))}
                            {provided.placeholder}
                        </div>
                    </div>
                )}
            </Droppable>
        </div>
    );
}
