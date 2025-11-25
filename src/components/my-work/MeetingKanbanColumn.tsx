import React, { useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import type { Meeting, TaskSortOption } from './types';
import MeetingCard from './MeetingCard';
import TaskSort from './TaskSort';

interface MeetingKanbanColumnProps {
    title: string;
    meetings: Meeting[];
    icon?: React.ReactNode;
    onMeetingEdit?: (meetingId: string) => void;
    onMeetingDelete?: (meetingId: string) => void;
    onSortChange?: (sort: TaskSortOption) => void;
    selectedSort?: TaskSortOption;
}

const MeetingKanbanColumn: React.FC<MeetingKanbanColumnProps> = ({
    title,
    meetings,
    icon,
    onMeetingEdit,
    onMeetingDelete,
    onSortChange,
    selectedSort = 'due-nearest-first',
}) => {
    const [isSortOpen, setIsSortOpen] = useState(false);
    const sortButtonRef = useRef<HTMLButtonElement>(null);

    return (
        <div className="w-[330px] flex flex-col border-2 border-[#e6e6e6] rounded-[10px]">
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

            {/* Meetings List */}
            <div className="flex-1 overflow-y-auto px-[15px] pb-5">
                {meetings.length === 0 ? (
                    <div className="text-center py-8 text-[#535352] text-sm">No meetings</div>
                ) : (
                    meetings.map((meeting) => (
                        <MeetingCard
                            key={meeting.id}
                            meeting={meeting}
                            onEdit={onMeetingEdit}
                            onDelete={onMeetingDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default MeetingKanbanColumn;

