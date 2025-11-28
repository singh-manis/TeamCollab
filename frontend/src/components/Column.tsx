import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    priority: string;
    assignee?: {
        username: string;
    };
}

interface ColumnProps {
    id: string;
    title: string;
    tasks: Task[];
    onAddTask?: () => void;
}

export default function Column({ id, title, tasks, onAddTask }: ColumnProps) {
    return (
        <div className="bg-gray-50/50 p-4 rounded-2xl w-80 flex-shrink-0 flex flex-col max-h-full border border-gray-100">
            <div className="flex justify-between items-center mb-4 px-1">
                <div className="flex items-center space-x-2">
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">{title}</h3>
                    <span className="bg-gray-200 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
                        {tasks.length}
                    </span>
                </div>
                {onAddTask && (
                    <button
                        onClick={onAddTask}
                        className="text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded transition-colors"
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
                        className={`flex-1 overflow-y-auto min-h-[150px] transition-colors rounded-xl ${snapshot.isDraggingOver ? 'bg-indigo-50/50 ring-2 ring-indigo-100 ring-inset' : ''
                            }`}
                    >
                        <div className="p-1">
                            {tasks.map((task, index) => (
                                <TaskCard key={task.id} task={task} index={index} />
                            ))}
                            {provided.placeholder}
                        </div>
                    </div>
                )}
            </Droppable>
        </div>
    );
}
