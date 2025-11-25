import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Search, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils/cn';
import type {
    AppLayoutContext
} from '../components/layout/AppLayout';
import type {
    Task,
    TaskFilterState,
    TaskSortOption,
    TabType,
    Meeting,
    Lecture,
    LectureFilterState,
} from '../components/my-work/types';
import { mockTasks, mockMeetings, mockLectures } from '../components/my-work/mockData';
import KanbanColumn from '../components/my-work/KanbanColumn';
import MeetingKanbanColumn from '../components/my-work/MeetingKanbanColumn';
import LecturesCalendar from '../components/my-work/LecturesCalendar';
import MiniCalendar from '../components/my-work/MiniCalendar';
import TaskFilter from '../components/my-work/TaskFilter';
import MeetingFilter from '../components/my-work/MeetingFilter';
import LectureFilter from '../components/my-work/LectureFilter';
import CreateTaskDrawer from '../components/my-work/CreateTaskDrawer';
import DeleteTaskModal from '../components/my-work/DeleteTaskModal';
import ScheduleDetailsModal from '../components/my-work/ScheduleDetailsModal';
import CustomToast from '../components/common/CustomToast';

const MyWork: React.FC = () => {
    const { setPageTitle } = useOutletContext<AppLayoutContext>();
    const [activeTab, setActiveTab] = useState<TabType>('tasks');
    const [tasks, setTasks] = useState<Task[]>(mockTasks);
    const [meetings, setMeetings] = useState<Meeting[]>(mockMeetings);
    const [lectures] = useState<Lecture[]>(mockLectures);
    const [searchTerm, setSearchTerm] = useState('');
    const [lectureSearch, setLectureSearch] = useState('');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isLectureFilterOpen, setIsLectureFilterOpen] = useState(false);
    const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
    const [filters, setFilters] = useState<TaskFilterState | null>(null);
    const [lectureFilters, setLectureFilters] = useState<LectureFilterState | null>(null);
    const [sortBy, setSortBy] = useState<TaskSortOption>('due-nearest-first');
    const [lectureViewMode, setLectureViewMode] = useState<'day' | 'week' | 'month'>('week');
    const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
    const [toast, setToast] = useState<{ show: boolean; title: string; message: string }>({
        show: false,
        title: '',
        message: '',
    });

    const filterButtonRef = useRef<HTMLButtonElement>(null);
    const lectureFilterButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setPageTitle('My Work');
    }, [setPageTitle]);

    const filteredAndSortedTasks = useMemo(() => {
        let filtered = [...tasks];

        if (searchTerm.trim()) {
            const query = searchTerm.trim().toLowerCase();
            filtered = filtered.filter(
                (task) =>
                    task.title.toLowerCase().includes(query) || task.description?.toLowerCase().includes(query)
            );
        }

        if (filters) {
            if (filters.assignedTo?.length) {
                filtered = filtered.filter((task) => filters.assignedTo!.includes(task.assignedTo.id));
            }
            if (filters.createdBy?.length) {
                filtered = filtered.filter((task) => filters.createdBy!.includes(task.createdBy.id));
            }
            if (filters.priority?.length) {
                filtered = filtered.filter((task) => filters.priority!.includes(task.priority));
            }
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'due-nearest-first':
                    return a.dueDate.getTime() - b.dueDate.getTime();
                case 'due-latest-first':
                    return b.dueDate.getTime() - a.dueDate.getTime();
                case 'priority-high-to-low':
                    return priorityValue(b.priority) - priorityValue(a.priority);
                case 'priority-low-to-high':
                    return priorityValue(a.priority) - priorityValue(b.priority);
                case 'recently-updated':
                    return b.updatedAt.getTime() - a.updatedAt.getTime();
                default:
                    return 0;
            }
        });

        return filtered;
    }, [tasks, searchTerm, filters, sortBy]);

    const tasksByStatus = useMemo(
        () => ({
            todo: filteredAndSortedTasks.filter((t) => t.status === 'todo'),
            'in-progress': filteredAndSortedTasks.filter((t) => t.status === 'in-progress'),
            completed: filteredAndSortedTasks.filter((t) => t.status === 'completed'),
            overdue: filteredAndSortedTasks.filter((t) => t.status === 'overdue'),
        }),
        [filteredAndSortedTasks]
    );

    const filteredAndSortedMeetings = useMemo(() => {
        let filtered = [...meetings];

        if (searchTerm.trim()) {
            const query = searchTerm.trim().toLowerCase();
            filtered = filtered.filter(
                (meeting) =>
                    meeting.title.toLowerCase().includes(query) ||
                    meeting.description?.toLowerCase().includes(query)
            );
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'due-nearest-first':
                    return a.date.getTime() - b.date.getTime();
                case 'due-latest-first':
                    return b.date.getTime() - a.date.getTime();
                case 'priority-high-to-low':
                    return priorityValue(b.priority || 'medium') - priorityValue(a.priority || 'medium');
                case 'priority-low-to-high':
                    return priorityValue(a.priority || 'medium') - priorityValue(b.priority || 'medium');
                case 'recently-updated':
                    return b.date.getTime() - a.date.getTime();
                default:
                    return 0;
            }
        });

        return filtered;
    }, [meetings, searchTerm, sortBy]);

    const meetingsByStatus = useMemo(
        () => ({
            todo: filteredAndSortedMeetings.filter((m) => m.status === 'todo'),
            'in-progress': filteredAndSortedMeetings.filter((m) => m.status === 'in-progress'),
            completed: filteredAndSortedMeetings.filter((m) => m.status === 'completed'),
            overdue: filteredAndSortedMeetings.filter((m) => m.status === 'overdue'),
        }),
        [filteredAndSortedMeetings]
    );

    const filteredLectures = useMemo(() => {
        let filtered = [...lectures];

        if (lectureSearch.trim()) {
            const query = lectureSearch.toLowerCase();
            filtered = filtered.filter(
                (lecture) =>
                    lecture.module.toLowerCase().includes(query) ||
                    lecture.program.toLowerCase().includes(query) ||
                    lecture.batchCode.toLowerCase().includes(query)
            );
        }

        if (lectureFilters?.venue?.length) {
            filtered = filtered.filter((lecture) => lectureFilters.venue!.includes(lecture.venue));
        }
        if (lectureFilters?.module?.length) {
            filtered = filtered.filter((lecture) => lectureFilters.module!.includes(lecture.module));
        }
        if (lectureFilters?.batchCode?.length) {
            filtered = filtered.filter((lecture) => lectureFilters.batchCode!.includes(lecture.batchCode));
        }

        return filtered;
    }, [lectures, lectureSearch, lectureFilters]);

    const weekStart = useMemo(() => getWeekStart(currentDate), [currentDate]);

    const lectureCalendarDays = useMemo(() => {
        if (lectureViewMode === 'day') {
            return [resetTime(currentDate)];
        }
        if (lectureViewMode === 'week') {
            return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
        }
        return [];
    }, [lectureViewMode, weekStart, currentDate]);

    const lecturesForCalendar = useMemo(() => {
        if (lectureViewMode === 'month') {
            return filteredLectures;
        }
        if (lectureViewMode === 'day') {
            return filteredLectures.filter((lecture) => isSameDay(lecture.scheduleDate, currentDate));
        }
        const weekEnd = addDays(weekStart, 7);
        return filteredLectures.filter(
            (lecture) =>
                lecture.scheduleDate.getTime() >= weekStart.getTime() &&
                lecture.scheduleDate.getTime() < weekEnd.getTime()
        );
    }, [filteredLectures, lectureViewMode, currentDate, weekStart]);

    const showToast = (title: string, message: string) => {
        setToast({ show: true, title, message });
        setTimeout(() => {
            setToast({ show: false, title: '', message: '' });
        }, 3000);
    };

    const handleCreateTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
        const newTask: Task = {
            ...taskData,
            id: `task-${Date.now()}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setTasks((prev) => [newTask, ...prev]);
        showToast('Task Created', 'Your task has been created successfully.');
    };

    const handleDeleteTask = (taskId: string) => {
        setSelectedMeetingId(null);
        setSelectedTaskId(taskId);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteMeeting = (meetingId: string) => {
        setSelectedTaskId(null);
        setSelectedMeetingId(meetingId);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedTaskId) {
            setTasks((prev) => prev.filter((task) => task.id !== selectedTaskId));
            showToast('Task Deleted', 'The task has been permanently deleted.');
            setSelectedTaskId(null);
        } else if (selectedMeetingId) {
            setMeetings((prev) => prev.filter((meeting) => meeting.id !== selectedMeetingId));
            showToast('Meeting Deleted', 'The meeting has been permanently deleted.');
            setSelectedMeetingId(null);
        }
        setIsDeleteModalOpen(false);
    };

    const handlePreviousDate = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() - 1);
        setCurrentDate(newDate);
    };

    const handleNextDate = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + 1);
        setCurrentDate(newDate);
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    const handleLectureNavigate = (direction: number) => {
        setCurrentDate((prev) => {
            const next = new Date(prev);
            const increment = lectureViewMode === 'day' ? 1 : lectureViewMode === 'week' ? 7 : 30;
            next.setDate(next.getDate() + direction * increment);
            return next;
        });
    };

    const tabs: Array<{ id: TabType; label: string }> = [
        { id: 'tasks', label: 'My Tasks' },
        { id: 'meetings', label: 'Meetings' },
        { id: 'lectures', label: 'Lectures' },
        { id: 'attendance', label: 'Attendance' },
        { id: 'proposals', label: 'Proposals' },
        { id: 'mis', label: 'MIS' },
        { id: 'extra-contributions', label: 'Extra Contributions' },
    ];

    return (
        <div className="bg-white rounded-[10px] shadow-[2px_2px_4px_0px_rgba(0,0,0,0.1)] h-full flex flex-col">
            <div className="border-b-2 border-[#e6e6e6]">
                <div className="px-5 py-4">
                    <div className="flex items-center gap-5 flex-wrap">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    'cursor-pointer flex items-center gap-[5px] px-[15px] py-[5px] rounded-[25px] transition text-[14px] font-semibold',
                                    activeTab === tab.id ? 'bg-[#1e88e5] text-white' : 'bg-[#232725] text-white hover:opacity-90'
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {activeTab === 'lectures' && (
                    <div className="px-5 pb-4 flex items-center gap-3 flex-wrap">
                        <div className="inline-flex border border-[#e6e6e6] rounded-[25px] overflow-hidden bg-white">
                            {(['day', 'week', 'month'] as const).map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setLectureViewMode(mode)}
                                    className={cn(
                                        'px-4 py-2 text-[14px] font-semibold cursor-pointer',
                                        lectureViewMode === mode ? 'bg-[#1e88e5] text-white' : 'text-[#535352]'
                                    )}
                                >
                                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                                </button>
                            ))}
                        </div>
                        <div className="relative ml-auto w-[280px]">
                            <Search className="absolute left-[15px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-black pointer-events-none" />
                            <input
                                type="text"
                                value={lectureSearch}
                                onChange={(e) => setLectureSearch(e.target.value)}
                                placeholder="Start typing to look up sessions"
                                className="bg-[#e6e6e6] border border-[#cacaca] h-[40px] w-full pl-[43px] pr-4 rounded-[25px] text-[14px] font-medium text-black placeholder:text-black focus:outline-none"
                            />
                        </div>
                        <button
                            ref={lectureFilterButtonRef}
                            type="button"
                            onClick={() => setIsLectureFilterOpen((prev) => !prev)}
                            className="w-[40px] h-[40px] rounded-full bg-[#DE4A2C] flex items-center justify-center cursor-pointer"
                            aria-label="Filter lectures"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 16 16" fill="none">
                                <path
                                    d="M1.61274 1.6L6.84029 8.0808C7.06912 8.36466 7.1937 8.71734 7.19353 9.0808V14.4L8.80647 13.2V9.08C8.80648 8.71682 8.93105 8.36445 9.15971 8.0808L14.3873 1.6H1.61274ZM1.61274 0H14.3873C14.6911 3.76005e-05 14.9888 0.0852189 15.246 0.245733C15.5032 0.406246 15.7094 0.635563 15.841 0.90727C15.9725 1.17898 16.0241 1.48202 15.9896 1.7815C15.9551 2.08097 15.8361 2.3647 15.6462 2.6L10.4194 9.08V13.2C10.4194 13.4484 10.3611 13.6934 10.2491 13.9155C10.1371 14.1377 9.97456 14.331 9.77424 14.48L8.16129 15.68C7.92166 15.8583 7.63671 15.9669 7.33838 15.9935C7.04005 16.0202 6.74012 15.964 6.4722 15.8311C6.20428 15.6982 5.97896 15.4939 5.82148 15.2412C5.664 14.9884 5.58058 14.6971 5.58058 14.4V9.08L0.353841 2.6C0.163928 2.3647 0.0448808 2.08097 0.010412 1.7815C-0.0240568 1.48202 0.0274547 1.17898 0.159013 0.90727C0.290572 0.635563 0.496826 0.406246 0.754019 0.245733C1.01121 0.0852189 1.30888 3.76005e-05 1.61274 0Z"
                                    fill="white"
                                />
                            </svg>
                        </button>
                        <LectureFilter
                            isOpen={isLectureFilterOpen}
                            onClose={() => setIsLectureFilterOpen(false)}
                            triggerRef={lectureFilterButtonRef}
                            onApply={(newFilters) => {
                                setLectureFilters(newFilters);
                                setIsLectureFilterOpen(false);
                            }}
                            onReset={() => {
                                setLectureFilters(null);
                                setIsLectureFilterOpen(false);
                            }}
                        />
                        <button
                            type="button"
                            className="px-4 py-2 border border-[#cacaca] rounded-[25px] text-[14px] font-semibold text-black"
                            onClick={handleToday}
                        >
                            Today
                        </button>
                        <div className="flex items-center border border-[#cacaca] rounded-[25px] overflow-hidden">
                            <button
                                type="button"
                                onClick={() => handleLectureNavigate(-1)}
                                className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-[#E6E6E6]"
                                aria-label="Previous period"
                            >
                                <ChevronLeft className="w-4 h-4 text-[#535352]" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleLectureNavigate(1)}
                                className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-[#E6E6E6]"
                                aria-label="Next period"
                            >
                                <ChevronRight className="w-4 h-4 text-[#535352]" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-hidden">
                {activeTab === 'tasks' ? (
                    <div className="h-full overflow-auto px-5 pb-5">
                        <div className="bg-white rounded-[10px] border-2 border-[#e6e6e6] shadow-[0_2px_4px_rgba(0,0,0,0.1)] h-full flex flex-col">
                            <div className="px-5 py-4 border-b border-[#e6e6e6] flex flex-wrap gap-3 items-center">
                                <p className="text-[18px] font-semibold text-black">{formatFullDate(currentDate)}</p>
                                <div className="flex items-center gap-2 ml-auto flex-wrap justify-end">
                                    <button
                                        type="button"
                                        onClick={handleToday}
                                        className="px-4 py-2 border border-[#cacaca] rounded-[25px] text-[14px] font-semibold text-black"
                                    >
                                        Today
                                    </button>
                                    <div className="flex items-center border border-[#cacaca] rounded-[25px] overflow-hidden">
                                        <button
                                            type="button"
                                            onClick={handlePreviousDate}
                                            className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-[#E6E6E6]"
                                            aria-label="Previous day"
                                        >
                                            <ChevronLeft className="w-4 h-4 text-[#535352]" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleNextDate}
                                            className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-[#E6E6E6]"
                                            aria-label="Next day"
                                        >
                                            <ChevronRight className="w-4 h-4 text-[#535352]" />
                                        </button>
                                    </div>
                                    <div className="relative w-[320px]">
                                        <Search className="absolute left-[15px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-black pointer-events-none" />
                                        <input
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            placeholder="Search by task title, or description"
                                            className="bg-[#e6e6e6] border border-[#cacaca] h-[40px] w-full pl-[43px] pr-4 rounded-[25px] text-[14px] font-medium text-black placeholder:text-black focus:outline-none"
                                        />
                                    </div>
                                    <button
                                        ref={filterButtonRef}
                                        type="button"
                                        onClick={() => setIsFilterOpen((prev) => !prev)}
                                        className="shrink-0 rounded-full flex h-[40px] w-[40px] items-center justify-center cursor-pointer transition-colors bg-[#DE4A2C]"
                                        aria-label="Filter tasks"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 16 16" fill="none">
                                            <path
                                                d="M1.61274 1.6L6.84029 8.0808C7.06912 8.36466 7.1937 8.71734 7.19353 9.0808V14.4L8.80647 13.2V9.08C8.80648 8.71682 8.93105 8.36445 9.15971 8.0808L14.3873 1.6H1.61274ZM1.61274 0H14.3873C14.6911 3.76005e-05 14.9888 0.0852189 15.246 0.245733C15.5032 0.406246 15.7094 0.635563 15.841 0.90727C15.9725 1.17898 16.0241 1.48202 15.9896 1.7815C15.9551 2.08097 15.8361 2.3647 15.6462 2.6L10.4194 9.08V13.2C10.4194 13.4484 10.3611 13.6934 10.2491 13.9155C10.1371 14.1377 9.97456 14.331 9.77424 14.48L8.16129 15.68C7.92166 15.8583 7.63671 15.9669 7.33838 15.9935C7.04005 16.0202 6.74012 15.964 6.4722 15.8311C6.20428 15.6982 5.97896 15.4939 5.82148 15.2412C5.664 14.9884 5.58058 14.6971 5.58058 14.4V9.08L0.353841 2.6C0.163928 2.3647 0.0448808 2.08097 0.010412 1.7815C-0.0240568 1.48202 0.0274547 1.17898 0.159013 0.90727C0.290572 0.635563 0.496826 0.406246 0.754019 0.245733C1.01121 0.0852189 1.30888 3.76005e-05 1.61274 0Z"
                                                fill="white"
                                            />
                                        </svg>
                                    </button>
                                    <TaskFilter
                                        isOpen={isFilterOpen}
                                        onClose={() => setIsFilterOpen(false)}
                                        triggerRef={filterButtonRef}
                                        onApply={(newFilters) => {
                                            setFilters(newFilters);
                                            setIsFilterOpen(false);
                                        }}
                                        onReset={() => {
                                            setFilters(null);
                                            setIsFilterOpen(false);
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setIsCreateTaskOpen(true)}
                                        className="bg-[#008080] flex items-center gap-[5px] px-[15px] py-[5px] rounded-[25px] text-white text-[14px] font-semibold hover:opacity-90 transition cursor-pointer"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Create Task
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto">
                                <div className="flex gap-5 p-5 h-full min-w-max">
                                    <KanbanColumn
                                        title="To Do"
                                        tasks={tasksByStatus.todo}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="10" cy="10" r="9" stroke="black" strokeWidth="2" fill="none" />
                                            </svg>
                                        }
                                        onTaskEdit={(taskId) => console.log('Edit task', taskId)}
                                        onTaskDelete={handleDeleteTask}
                                    />
                                    <KanbanColumn
                                        title="In Progress"
                                        tasks={tasksByStatus['in-progress']}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path
                                                    d="M10 2C5.58 2 2 5.58 2 10C2 14.42 5.58 18 10 18C14.42 18 18 14.42 18 10C18 5.58 14.42 2 10 2ZM10 16C6.69 16 4 13.31 4 10C4 6.69 6.69 4 10 4C13.31 4 16 6.69 16 10C16 13.31 13.31 16 10 16Z"
                                                    fill="black"
                                                />
                                                <path d="M10 5V10L13 12" stroke="black" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                        }
                                        onTaskEdit={(taskId) => console.log('Edit task', taskId)}
                                        onTaskDelete={handleDeleteTask}
                                    />
                                    <KanbanColumn
                                        title="Completed"
                                        tasks={tasksByStatus.completed}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="10" cy="10" r="9" stroke="black" strokeWidth="2" fill="none" />
                                                <path d="M6 10L9 13L14 7" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        }
                                        onTaskEdit={(taskId) => console.log('Edit task', taskId)}
                                        onTaskDelete={handleDeleteTask}
                                    />
                                    <KanbanColumn
                                        title="Overdue"
                                        tasks={tasksByStatus.overdue}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="10" cy="10" r="9" stroke="black" strokeWidth="2" fill="none" />
                                                <path d="M10 5V10L13 12" stroke="black" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                        }
                                        onTaskEdit={(taskId) => console.log('Edit task', taskId)}
                                        onTaskDelete={handleDeleteTask}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'meetings' ? (
                    <div className="h-full overflow-auto px-5 pb-5">
                        <div className="bg-white rounded-[10px] border-2 border-[#e6e6e6] shadow-[0_2px_4px_rgba(0,0,0,0.1)] h-full flex flex-col">
                            <div className="px-5 py-4 border-b border-[#e6e6e6] flex flex-wrap gap-3 items-center">
                                <p className="text-[18px] font-semibold text-black">{formatFullDate(currentDate)}</p>
                                <div className="flex items-center gap-2 ml-auto flex-wrap justify-end">
                                    <button
                                        type="button"
                                        onClick={handleToday}
                                        className="px-4 py-2 border border-[#cacaca] rounded-[25px] text-[14px] font-semibold text-black"
                                    >
                                        Today
                                    </button>
                                    <div className="flex items-center border border-[#cacaca] rounded-[25px] overflow-hidden">
                                        <button
                                            type="button"
                                            onClick={handlePreviousDate}
                                            className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-[#E6E6E6]"
                                            aria-label="Previous day"
                                        >
                                            <ChevronLeft className="w-4 h-4 text-[#535352]" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleNextDate}
                                            className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-[#E6E6E6]"
                                            aria-label="Next day"
                                        >
                                            <ChevronRight className="w-4 h-4 text-[#535352]" />
                                        </button>
                                    </div>
                                    <div className="relative w-[320px]">
                                        <Search className="absolute left-[15px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-black pointer-events-none" />
                                        <input
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            placeholder="Search by task title, or description"
                                            className="bg-[#e6e6e6] border border-[#cacaca] h-[40px] w-full pl-[43px] pr-4 rounded-[25px] text-[14px] font-medium text-black placeholder:text-black focus:outline-none"
                                        />
                                    </div>
                                    <button
                                        ref={filterButtonRef}
                                        type="button"
                                        onClick={() => setIsFilterOpen((prev) => !prev)}
                                        className="shrink-0 rounded-full flex h-[40px] w-[40px] items-center justify-center cursor-pointer transition-colors bg-[#DE4A2C]"
                                        aria-label="Filter meetings"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 16 16" fill="none">
                                            <path
                                                d="M1.61274 1.6L6.84029 8.0808C7.06912 8.36466 7.1937 8.71734 7.19353 9.0808V14.4L8.80647 13.2V9.08C8.80648 8.71682 8.93105 8.36445 9.15971 8.0808L14.3873 1.6H1.61274ZM1.61274 0H14.3873C14.6911 3.76005e-05 14.9888 0.0852189 15.246 0.245733C15.5032 0.406246 15.7094 0.635563 15.841 0.90727C15.9725 1.17898 16.0241 1.48202 15.9896 1.7815C15.9551 2.08097 15.8361 2.3647 15.6462 2.6L10.4194 9.08V13.2C10.4194 13.4484 10.3611 13.6934 10.2491 13.9155C10.1371 14.1377 9.97456 14.331 9.77424 14.48L8.16129 15.68C7.92166 15.8583 7.63671 15.9669 7.33838 15.9935C7.04005 16.0202 6.74012 15.964 6.4722 15.8311C6.20428 15.6982 5.97896 15.4939 5.82148 15.2412C5.664 14.9884 5.58058 14.6971 5.58058 14.4V9.08L0.353841 2.6C0.163928 2.3647 0.0448808 2.08097 0.010412 1.7815C-0.0240568 1.48202 0.0274547 1.17898 0.159013 0.90727C0.290572 0.635563 0.496826 0.406246 0.754019 0.245733C1.01121 0.0852189 1.30888 3.76005e-05 1.61274 0Z"
                                                fill="white"
                                            />
                                        </svg>
                                    </button>
                                    <MeetingFilter
                                        isOpen={isFilterOpen}
                                        onClose={() => setIsFilterOpen(false)}
                                        triggerRef={filterButtonRef}
                                        onApply={() => setIsFilterOpen(false)}
                                        onReset={() => setIsFilterOpen(false)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            showToast('Coming Soon', 'Create meeting functionality will be available soon.')
                                        }
                                        className="bg-[#008080] flex items-center gap-[5px] px-[15px] py-[5px] rounded-[25px] text-white text-[14px] font-semibold hover:opacity-90 transition cursor-pointer"
                                    >
                                        <Plus className="w-5 h-5" />
                                        New Meeting
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto">
                                <div className="flex gap-5 p-5 h-full min-w-max">
                                    <MeetingKanbanColumn
                                        title="To Do"
                                        meetings={meetingsByStatus.todo}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="10" cy="10" r="9" stroke="black" strokeWidth="2" fill="none" />
                                            </svg>
                                        }
                                        onMeetingEdit={(meetingId) => console.log('Edit meeting', meetingId)}
                                        onMeetingDelete={handleDeleteMeeting}
                                    />
                                    <MeetingKanbanColumn
                                        title="In Progress"
                                        meetings={meetingsByStatus['in-progress']}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path
                                                    d="M10 2C5.58 2 2 5.58 2 10C2 14.42 5.58 18 10 18C14.42 18 18 14.42 18 10C18 5.58 14.42 2 10 2ZM10 16C6.69 16 4 13.31 4 10C4 6.69 6.69 4 10 4C13.31 4 16 6.69 16 10C16 13.31 13.31 16 10 16Z"
                                                    fill="black"
                                                />
                                                <path d="M10 5V10L13 12" stroke="black" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                        }
                                        onMeetingEdit={(meetingId) => console.log('Edit meeting', meetingId)}
                                        onMeetingDelete={handleDeleteMeeting}
                                    />
                                    <MeetingKanbanColumn
                                        title="Completed"
                                        meetings={meetingsByStatus.completed}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="10" cy="10" r="9" stroke="black" strokeWidth="2" fill="none" />
                                                <path d="M6 10L9 13L14 7" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        }
                                        onMeetingEdit={(meetingId) => console.log('Edit meeting', meetingId)}
                                        onMeetingDelete={handleDeleteMeeting}
                                    />
                                    <MeetingKanbanColumn
                                        title="Overdue"
                                        meetings={meetingsByStatus.overdue}
                                        selectedSort={sortBy}
                                        onSortChange={setSortBy}
                                        icon={
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="10" cy="10" r="9" stroke="black" strokeWidth="2" fill="none" />
                                                <path d="M10 5V10L13 12" stroke="black" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                        }
                                        onMeetingEdit={(meetingId) => console.log('Edit meeting', meetingId)}
                                        onMeetingDelete={handleDeleteMeeting}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'lectures' ? (
                    <div className="flex gap-5 p-5 h-full">
                        <div className="w-[260px] shrink-0 flex flex-col gap-4">
                            <MiniCalendar selectedDate={currentDate} onSelectDate={(date) => setCurrentDate(date)} />
                            <button
                                type="button"
                                onClick={() => showToast('Coming Soon', 'New schedule creation is coming soon.')}
                                className="bg-[#008080] text-white rounded-[25px] py-[10px] px-[20px] text-[14px] font-semibold shadow-[0_2px_4px_rgba(0,0,0,0.1)] hover:opacity-90 transition"
                            >
                                + New Schedule
                            </button>
                            <button
                                type="button"
                                onClick={() => showToast('Coming Soon', 'Reschedule requests are coming soon.')}
                                className="bg-[#008080] text-white rounded-[25px] py-[10px] px-[20px] text-[14px] font-semibold shadow-[0_2px_4px_rgba(0,0,0,0.1)] hover:opacity-90 transition"
                            >
                                Reschedule Request
                            </button>
                        </div>
                        <div className="flex-1">
                            {lectureViewMode === 'month' ? (
                                <div className="h-full border border-[#e6e6e6] rounded-[10px] flex items-center justify-center text-[#535352] text-[16px] bg-white">
                                    Month view is coming soon.
                                </div>
                            ) : (
                                <LecturesCalendar
                                    days={lectureCalendarDays}
                                    lectures={lecturesForCalendar}
                                    onSelectLecture={(lecture) => setSelectedLecture(lecture)}
                                />
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="p-5 flex items-center justify-center h-full">
                        <p className="text-[16px] font-normal text-[#535352]">
                            {tabs.find((t) => t.id === activeTab)?.label} view coming soon
                        </p>
                    </div>
                )}
            </div>

            <CreateTaskDrawer isOpen={isCreateTaskOpen} onClose={() => setIsCreateTaskOpen(false)} onSubmit={handleCreateTask} />

            <DeleteTaskModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setSelectedTaskId(null);
                    setSelectedMeetingId(null);
                }}
                onConfirm={handleConfirmDelete}
            />

            <ScheduleDetailsModal
                isOpen={!!selectedLecture}
                lecture={selectedLecture}
                onClose={() => setSelectedLecture(null)}
            />

            <CustomToast
                title={toast.title}
                message={toast.message}
                show={toast.show}
                onClose={() => setToast({ show: false, title: '', message: '' })}
            />
        </div>
    );
};

export default MyWork;

const formatFullDate = (date: Date) => {
    const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
    const year = date.getFullYear();
    return `${weekday}, ${day}${getOrdinalSuffix(day)} ${month} - ${year}`;
};

const getOrdinalSuffix = (day: number) => {
    if (day >= 11 && day <= 13) {
        return 'th';
    }
    switch (day % 10) {
        case 1:
            return 'st';
        case 2:
            return 'nd';
        case 3:
            return 'rd';
        default:
            return 'th';
    }
};

const priorityValue = (priority: 'high' | 'medium' | 'low') => {
    const map = { high: 3, medium: 2, low: 1 };
    return map[priority];
};

const getWeekStart = (date: Date) => {
    const result = new Date(date);
    const day = result.getDay();
    result.setDate(result.getDate() - day);
    result.setHours(0, 0, 0, 0);
    return result;
};

const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const resetTime = (date: Date) => {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
};

const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
