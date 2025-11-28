import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { MoreHorizontal, Clock } from 'lucide-react';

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

interface TaskCardProps {
    task: Task;
    index: number;
    onClick?: () => void;
}

export default function TaskCard({ task, index, onClick }: TaskCardProps) {
    const priorityColors = {
        high: 'bg-red-500/10 text-red-400 border-red-500/20',
        medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    };

    return (
        <Draggable draggableId={task.id.toString()} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onClick={onClick}
                    className={`bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-700 mb-3 group hover:border-violet-500/50 hover:shadow-md transition-all cursor-pointer ${snapshot.isDragging ? 'shadow-lg ring-2 ring-violet-500/20 rotate-2 bg-slate-750' : ''
                        }`}
                    style={provided.draggableProps.style}
                >
                    <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full border ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                            {task.priority}
                        </span>
                        <button className="text-slate-500 hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="w-4 h-4" />
                        </button>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-200 mb-1 leading-tight">{task.title}</h4>

                    {task.description && (
                        <p className="text-xs text-slate-400 mb-3 line-clamp-2 leading-relaxed">
                            {task.description}
                        </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                        <div className="flex items-center space-x-1 text-slate-500">
                            <Clock className="w-3 h-3" />
                            <span className="text-[10px]">
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                            </span>
                        </div>

                        {task.assignee && (
                            <div className="flex items-center" title={`Assigned to ${task.assignee.username}`}>
                                <div className="h-6 w-6 rounded-full bg-violet-600 flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-slate-800">
                                    {task.assignee.username.charAt(0).toUpperCase()}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Draggable>
    );
}
