import React, { useEffect, useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronUp, Search } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import type { TaskFilterState, Priority } from './types';
import { mockUsers } from './mockData';
import avatarPlaceholder from '../../assets/images/avatar-placeholder-2.png';

interface TaskFilterProps {
    isOpen: boolean;
    onClose: () => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    onApply: (filters: TaskFilterState) => void;
    onReset: () => void;
}

const TaskFilter: React.FC<TaskFilterProps> = ({
    isOpen,
    onClose,
    triggerRef,
    onApply,
    onReset,
}) => {
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);

    const [assignedToExpanded, setAssignedToExpanded] = useState(true);
    const [dueDateRangeExpanded, setDueDateRangeExpanded] = useState(false);
    const [createdByExpanded, setCreatedByExpanded] = useState(false);
    const [departmentExpanded, setDepartmentExpanded] = useState(false);
    const [priorityExpanded, setPriorityExpanded] = useState(false);

    const [assignedToSearch, setAssignedToSearch] = useState('');
    const [createdBySearch, setCreatedBySearch] = useState('');
    const [selectedAssignedTo, setSelectedAssignedTo] = useState<string[]>([]);
    const [selectedCreatedBy, setSelectedCreatedBy] = useState<string[]>([]);
    const [selectedPriorities, setSelectedPriorities] = useState<Priority[]>([]);

    const updateMenuPosition = () => {
        if (!triggerRef.current) return;

        const rect = triggerRef.current.getBoundingClientRect();
        const menuWidth = 419;
        const triggerCenter = rect.left + rect.width / 2;
        let menuLeft = triggerCenter - menuWidth / 2;

        const padding = 10;
        const maxLeft = window.innerWidth - menuWidth - padding;
        const minLeft = padding;

        if (menuLeft < minLeft) {
            menuLeft = minLeft;
        } else if (menuLeft > maxLeft) {
            menuLeft = maxLeft;
        }

        setMenuPosition({
            top: rect.bottom + 10,
            left: menuLeft,
        });
    };

    useEffect(() => {
        if (!isOpen) return;

        updateMenuPosition();

        const handleWindowChange = () => {
            updateMenuPosition();
        };

        window.addEventListener('resize', handleWindowChange);
        window.addEventListener('scroll', handleWindowChange, true);

        return () => {
            window.removeEventListener('resize', handleWindowChange);
            window.removeEventListener('scroll', handleWindowChange, true);
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                triggerRef.current &&
                !triggerRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    const filteredAssignedTo = useMemo(() => {
        if (!assignedToSearch.trim()) {
            return mockUsers;
        }
        const query = assignedToSearch.trim().toLowerCase();
        return mockUsers.filter((person) => {
            return (
                person.name.toLowerCase().includes(query) ||
                person.email.toLowerCase().includes(query) ||
                person.position.toLowerCase().includes(query)
            );
        });
    }, [assignedToSearch]);

    const filteredCreatedBy = useMemo(() => {
        if (!createdBySearch.trim()) {
            return mockUsers;
        }
        const query = createdBySearch.trim().toLowerCase();
        return mockUsers.filter((person) => {
            return (
                person.name.toLowerCase().includes(query) ||
                person.email.toLowerCase().includes(query) ||
                person.position.toLowerCase().includes(query)
            );
        });
    }, [createdBySearch]);

    const toggleAssignedToSelection = (personId: string) => {
        setSelectedAssignedTo((prev) => {
            if (prev.includes(personId)) {
                return prev.filter((id) => id !== personId);
            }
            return [...prev, personId];
        });
    };

    const toggleCreatedBySelection = (personId: string) => {
        setSelectedCreatedBy((prev) => {
            if (prev.includes(personId)) {
                return prev.filter((id) => id !== personId);
            }
            return [...prev, personId];
        });
    };

    const togglePriority = (priority: Priority) => {
        setSelectedPriorities((prev) => {
            if (prev.includes(priority)) {
                return prev.filter((p) => p !== priority);
            }
            return [...prev, priority];
        });
    };

    const handleApply = () => {
        const filters: TaskFilterState = {
            assignedTo: selectedAssignedTo.length > 0 ? selectedAssignedTo : undefined,
            createdBy: selectedCreatedBy.length > 0 ? selectedCreatedBy : undefined,
            priority: selectedPriorities.length > 0 ? selectedPriorities : undefined,
        };
        onApply(filters);
        onClose();
    };

    const handleReset = () => {
        setAssignedToSearch('');
        setCreatedBySearch('');
        setSelectedAssignedTo([]);
        setSelectedCreatedBy([]);
        setSelectedPriorities([]);
        onReset();
    };

    if (!isOpen || !menuPosition) return null;

    return createPortal(
        <div
            ref={menuRef}
            className="bg-[#232725] rounded-[10px] shadow-lg z-50 w-[419px]"
            style={{
                position: 'fixed',
                top: menuPosition.top,
                left: menuPosition.left,
            }}
        >
            {/* Header */}
            <div className="px-[20px] py-[15px]">
                <h3 className="text-[16px] font-semibold text-white">Filter By</h3>
            </div>

            {/* Divider */}
            <div className="h-px bg-white w-full" />

            {/* Content */}
            <div className="px-[10px] py-[15px] flex flex-col">
                {/* Assigned To Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (assignedToExpanded) {
                            setAssignedToExpanded(false);
                        } else {
                            setAssignedToExpanded(true);
                            setDueDateRangeExpanded(false);
                            setCreatedByExpanded(false);
                            setDepartmentExpanded(false);
                            setPriorityExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        assignedToExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Assigned To</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            assignedToExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Assigned To Content */}
                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out',
                        assignedToExpanded ? 'max-h-[500px] opacity-100 mb-[15px]' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="bg-white rounded-[10px] h-[350px] flex flex-col">
                        {/* Search Input */}
                        <div className="px-[10px] pt-[13px] pb-0">
                            <div className="relative">
                                <Search className="absolute left-[15px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-white pointer-events-none" />
                                <input
                                    type="text"
                                    value={assignedToSearch}
                                    onChange={(e) => setAssignedToSearch(e.target.value)}
                                    placeholder="Search people by name or email"
                                    className="w-full h-[40px] bg-[#232725] border border-[#cacaca] rounded-[5px] px-[15px] pl-[43px] py-[10px] text-[14px] font-medium text-white placeholder:text-white outline-none"
                                />
                            </div>
                        </div>

                        {/* People List */}
                        <div className="flex-1 overflow-y-auto px-[10px] pt-0 pb-0 mt-0">
                            {filteredAssignedTo.length === 0 ? (
                                <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                                    No matches found. Try a different search term.
                                </div>
                            ) : (
                                <div>
                                    {filteredAssignedTo.map((person, index) => {
                                        const isSelected = selectedAssignedTo.includes(person.id);
                                        return (
                                            <div key={person.id}>
                                                {index > 0 && (
                                                    <div className="h-px bg-[#E6E6E6] w-full" />
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleAssignedToSelection(person.id)}
                                                    className={cn(
                                                        'w-full flex items-center gap-[10px] p-[10px] text-left transition cursor-pointer',
                                                        isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                                    )}
                                                >
                                                    <img
                                                        src={person.avatar || avatarPlaceholder}
                                                        alt={`${person.name} avatar`}
                                                        className="h-12 w-12 rounded-full object-cover shrink-0"
                                                    />
                                                    <div className="flex flex-1 flex-col min-w-0">
                                                        <span className="text-[16px] font-semibold text-black truncate">
                                                            {person.name}
                                                        </span>
                                                        <span className="text-[14px] font-normal text-[#535352] truncate">
                                                            {person.position}
                                                        </span>
                                                    </div>
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Due Date Range Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (dueDateRangeExpanded) {
                            setDueDateRangeExpanded(false);
                        } else {
                            setDueDateRangeExpanded(true);
                            setAssignedToExpanded(false);
                            setCreatedByExpanded(false);
                            setDepartmentExpanded(false);
                            setPriorityExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        dueDateRangeExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Due Date Range</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            dueDateRangeExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Created By Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (createdByExpanded) {
                            setCreatedByExpanded(false);
                        } else {
                            setCreatedByExpanded(true);
                            setAssignedToExpanded(false);
                            setDueDateRangeExpanded(false);
                            setDepartmentExpanded(false);
                            setPriorityExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        createdByExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Created By</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            createdByExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Created By Content */}
                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out',
                        createdByExpanded ? 'max-h-[500px] opacity-100 mb-[15px]' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="bg-white rounded-[10px] h-[350px] flex flex-col">
                        {/* Search Input */}
                        <div className="px-[10px] pt-[13px] pb-0">
                            <div className="relative">
                                <Search className="absolute left-[15px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-white pointer-events-none" />
                                <input
                                    type="text"
                                    value={createdBySearch}
                                    onChange={(e) => setCreatedBySearch(e.target.value)}
                                    placeholder="Search people by name or email"
                                    className="w-full h-[40px] bg-[#232725] border border-[#cacaca] rounded-[5px] px-[15px] pl-[43px] py-[10px] text-[14px] font-medium text-white placeholder:text-white outline-none"
                                />
                            </div>
                        </div>

                        {/* People List */}
                        <div className="flex-1 overflow-y-auto px-[10px] pt-0 pb-0 mt-0">
                            {filteredCreatedBy.length === 0 ? (
                                <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                                    No matches found. Try a different search term.
                                </div>
                            ) : (
                                <div>
                                    {filteredCreatedBy.map((person, index) => {
                                        const isSelected = selectedCreatedBy.includes(person.id);
                                        return (
                                            <div key={person.id}>
                                                {index > 0 && (
                                                    <div className="h-px bg-[#E6E6E6] w-full" />
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleCreatedBySelection(person.id)}
                                                    className={cn(
                                                        'w-full flex items-center gap-[10px] p-[10px] text-left transition cursor-pointer',
                                                        isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                                    )}
                                                >
                                                    <img
                                                        src={person.avatar || avatarPlaceholder}
                                                        alt={`${person.name} avatar`}
                                                        className="h-12 w-12 rounded-full object-cover shrink-0"
                                                    />
                                                    <div className="flex flex-1 flex-col min-w-0">
                                                        <span className="text-[16px] font-semibold text-black truncate">
                                                            {person.name}
                                                        </span>
                                                        <span className="text-[14px] font-normal text-[#535352] truncate">
                                                            {person.position}
                                                        </span>
                                                    </div>
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Department Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (departmentExpanded) {
                            setDepartmentExpanded(false);
                        } else {
                            setDepartmentExpanded(true);
                            setAssignedToExpanded(false);
                            setDueDateRangeExpanded(false);
                            setCreatedByExpanded(false);
                            setPriorityExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        departmentExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Department</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            departmentExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Priority Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (priorityExpanded) {
                            setPriorityExpanded(false);
                        } else {
                            setPriorityExpanded(true);
                            setAssignedToExpanded(false);
                            setDueDateRangeExpanded(false);
                            setCreatedByExpanded(false);
                            setDepartmentExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors',
                        priorityExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Priority</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            priorityExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Priority Content */}
                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out mt-[15px]',
                        priorityExpanded ? 'max-h-[200px] opacity-100' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="px-[10px]">
                        <div className="flex gap-[10px]">
                            {(['high', 'medium', 'low'] as Priority[]).map((priority) => {
                                const isSelected = selectedPriorities.includes(priority);
                                const colors = {
                                    high: 'bg-[#d93025]',
                                    medium: 'bg-[#ffb74d]',
                                    low: 'bg-green-600',
                                };
                                return (
                                    <button
                                        key={priority}
                                        type="button"
                                        onClick={() => togglePriority(priority)}
                                        className={cn(
                                            'flex-1 h-[27px] rounded-[25px] px-[20px] py-[5px] text-[14px] font-semibold text-white transition-all',
                                            isSelected ? colors[priority] : 'border-2 border-[#cacaca] bg-transparent'
                                        )}
                                    >
                                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Buttons */}
            <div className="px-[10px] pb-[15px] flex items-center justify-between gap-[10px]">
                <button
                    type="button"
                    onClick={handleReset}
                    className="cursor-pointer border border-[#535352] rounded-[25px] px-[15px] py-[5px] text-[14px] font-medium text-[#9a9a9a] hover:bg-[#2F3432] transition-colors"
                >
                    Reset
                </button>
                <button
                    type="button"
                    onClick={handleApply}
                    className="cursor-pointer bg-[#535352] rounded-[25px] px-[15px] py-[5px] text-[14px] font-medium text-white hover:bg-[#42484B] transition-colors"
                >
                    Apply
                </button>
            </div>
        </div>,
        document.body
    );
};

export default TaskFilter;

