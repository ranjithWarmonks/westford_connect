import React, { useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import type { Task, TaskSortOption } from './types';
import TaskCard from './TaskCard';
import TaskSort from './TaskSort';

interface KanbanColumnProps {
    title: string;
    tasks: Task[];
    icon?: React.ReactNode;
    onTaskEdit?: (taskId: string) => void;
    onTaskDelete?: (taskId: string) => void;
    onSortChange?: (sort: TaskSortOption) => void;
    selectedSort?: TaskSortOption;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
    title,
    tasks,
    icon,
    onTaskEdit,
    onTaskDelete,
    onSortChange,
    selectedSort = 'due-nearest-first',
}) => {
    const [isSortOpen, setIsSortOpen] = useState(false);
    const sortButtonRef = useRef<HTMLButtonElement>(null);

    return (
        <div className="w-[330px] flex flex-col">
            {/* Column Header */}
            <div className="mb-[8px] relative">
                <div className="flex items-center justify-between px-5 py-5">
                    <div className="flex items-center gap-[10px]">
                        {icon && <div className="w-5 h-5">{icon}</div>}
                        <h2 className="text-[18px] font-semibold text-black">{title}</h2>
                    </div>
                    <button
                        ref={sortButtonRef}
                        type="button"
                        onClick={() => setIsSortOpen(!isSortOpen)}
                        className="w-8 h-8 flex items-center justify-center cursor-pointer rounded-full hover:bg-[#E6E6E6] transition-colors"
                        aria-label="Sort"
                    >
                        <MoreVertical className="w-4 h-4 text-black" />
                    </button>
                </div>
                <div className="h-px bg-[#E6E6E6] mx-5" />

                {/* Sort Dropdown */}
                <TaskSort
                    isOpen={isSortOpen}
                    onClose={() => setIsSortOpen(false)}
                    triggerRef={sortButtonRef}
                    selectedSort={selectedSort}
                    onSortChange={(sort) => {
                        onSortChange?.(sort);
                        setIsSortOpen(false);
                    }}
                />
            </div>

            {/* Tasks List */}
            <div className="flex-1 overflow-y-auto px-[15px] pb-5">
                {tasks.length === 0 ? (
                    <div className="text-center py-8 text-[#535352] text-sm">No tasks</div>
                ) : (
                    tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onEdit={onTaskEdit}
                            onDelete={onTaskDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default KanbanColumn;

