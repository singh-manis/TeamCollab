import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { MoreHorizontal, Clock } from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    priority: string;
    assignee?: {
        username: string;
    };
}

interface TaskCardProps {
    task: Task;
    index: number;
}

export default function TaskCard({ task, index }: TaskCardProps) {
    const priorityColors = {
        high: 'bg-red-50 text-red-700 border-red-100',
        medium: 'bg-yellow-50 text-yellow-700 border-yellow-100',
        low: 'bg-green-50 text-green-700 border-green-100'
    };

    return (
        <Draggable draggableId={task.id.toString()} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3 group hover:shadow-md transition-all ${snapshot.isDragging ? 'shadow-lg ring-2 ring-indigo-500/20 rotate-2' : ''
                        }`}
                    style={provided.draggableProps.style}
                >
                    <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full border ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                            {task.priority}
                        </span>
                        <button className="text-gray-300 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="w-4 h-4" />
                        </button>
                    </div>

                    <h4 className="text-sm font-semibold text-gray-900 mb-1 leading-tight">{task.title}</h4>

                    {task.description && (
                        <p className="text-xs text-gray-500 mb-3 line-clamp-2 leading-relaxed">
                            {task.description}
                        </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                        <div className="flex items-center space-x-1 text-gray-400">
                            <Clock className="w-3 h-3" />
                            <span className="text-[10px]">Today</span>
                        </div>

                        {task.assignee && (
                            <div className="flex items-center" title={`Assigned to ${task.assignee.username}`}>
                                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white">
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
