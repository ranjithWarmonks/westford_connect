import React, { useEffect, useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search, Users, X } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import avatarPlaceholder from '../../assets/images/avatar-placeholder-2.png';
import BuildingIcon from '../../assets/icons/building.svg';

export type FilterType = 'dateRange' | 'userSelection' | 'audienceSelection';

export interface FilterConfig {
    type: FilterType;
    title: string;
    id?: string; // Optional unique identifier for multiple instances of the same type
}

interface FilterPopoverProps {
    isOpen: boolean;
    onClose: () => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    onApply: (filters: FilterState) => void;
    onReset: () => void;
    filterConfig?: FilterConfig[];
    labels?: {
        dateRange?: string;
        postedBy?: string;
        audience?: string;
    };
}

export interface FilterState {
    dateRange?: {
        from?: Date;
        to?: Date;
    };
    postedBy?: string[];
    audience?: string[];
}

interface Person {
    id: string;
    name: string;
    position: string;
    email: string;
}

interface GroupMember {
    id: string;
    name: string;
    position: string;
}

interface ProjectGroup {
    id: string;
    name: string;
    members: GroupMember[];
}

const audienceSegments = [
    { id: 'all', label: 'All Staff' },
    { id: 'individual-users', label: 'Individual Users' },
    { id: 'project-groups', label: 'Project Groups' },
];

// Mock people data - in a real app, this would come from props or API
const mockPeople: Person[] = [
    { id: 'user-1', name: 'You', position: 'CEO & Co-Founder', email: 'you@westford.edu' },
    { id: 'user-2', name: 'Akshaya Nair', position: 'Officer - Student Services', email: 'akshaya.nair@westford.edu' },
    { id: 'user-3', name: 'Anam Shahid', position: 'Faculty & Course leader', email: 'anam.shahid@westford.edu' },
    { id: 'user-4', name: 'Anne Jacob', position: 'Officer- Admissions', email: 'anne.jacob@westford.edu' },
    { id: 'user-5', name: 'April Balason', position: 'Executive- Operations', email: 'april.balason@westford.edu' },
    { id: 'user-6', name: 'Bennett Varghese', position: 'Officer- Admissions', email: 'bennett.varghese@westford.edu' },
    { id: 'user-7', name: 'Bethoven Filomeno', position: 'Senior Faculty', email: 'bethoven.filomeno@westford.edu' },
    { id: 'user-8', name: 'Bhakti Mulye', position: 'Associate Faculty', email: 'bhakti.mulye@westford.edu' },
];

const projectGroups: ProjectGroup[] = [
    {
        id: 'grp-program-board',
        name: 'Program Board Leads',
        members: [
            { id: 'mbr-elena', name: 'Elena Petrova', position: 'Director, Doctorate Programmes' },
            { id: 'mbr-chris', name: 'Chris Walker', position: 'Programme Lead, MBA' },
            { id: 'mbr-fatima', name: 'Fatima Noor', position: 'Head of Executive Education' },
        ],
    },
    {
        id: 'grp-student-ambassadors',
        name: 'Student Ambassadors',
        members: [
            { id: 'mbr-samir', name: 'Samir Qureshi', position: 'MBA Student Ambassador' },
            { id: 'mbr-lina', name: 'Lina Al Said', position: 'Diploma Cohort Representative' },
            { id: 'mbr-ashley', name: 'Ashley Moore', position: 'Undergraduate Lead Ambassador' },
            { id: 'mbr-ian', name: 'Ian Carter', position: 'HND Student Liaison' },
        ],
    },
    {
        id: 'grp-corporate',
        name: 'Corporate Partners',
        members: [
            { id: 'mbr-samira', name: 'Samira Khan', position: 'Partnerships Manager' },
            { id: 'mbr-nigel', name: 'Nigel Scott', position: 'Enterprise Relations Lead' },
        ],
    },
    {
        id: 'grp-alumni',
        name: 'Alumni Relations Council',
        members: [
            { id: 'mbr-carmen', name: 'Carmen Silva', position: 'Alumni Relations Director' },
            { id: 'mbr-james', name: 'James Patel', position: 'Community Engagement Officer' },
            { id: 'mbr-dan', name: 'Danielle Brooks', position: 'Events Coordinator' },
            { id: 'mbr-kwame', name: 'Kwame Mensah', position: 'Regional Alumni Lead' },
        ],
    },
];

const FilterPopover: React.FC<FilterPopoverProps> = ({
    isOpen,
    onClose,
    triggerRef,
    onApply,
    onReset,
    filterConfig,
    labels,
}) => {
    // Get filter configuration - use filterConfig if provided, otherwise derive from labels or use defaults
    const activeFilters = useMemo(() => {
        if (filterConfig && filterConfig.length > 0) {
            return filterConfig;
        }
        // Backward compatibility: derive from labels or use defaults
        const defaultConfig: FilterConfig[] = [];
        if (labels?.dateRange || !labels) {
            defaultConfig.push({ type: 'dateRange', title: labels?.dateRange ?? 'Date Range' });
        }
        if (labels?.postedBy || !labels) {
            defaultConfig.push({ type: 'userSelection', title: labels?.postedBy ?? 'Posted By' });
        }
        if (labels?.audience || !labels) {
            defaultConfig.push({ type: 'audienceSelection', title: labels?.audience ?? 'Audience' });
        }
        return defaultConfig;
    }, [filterConfig, labels]);


    // Helper to get unique key for each filter instance
    const getFilterKey = (filter: FilterConfig, index: number): string => {
        return filter.id || `${filter.type}-${index}`;
    };

    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);

    // Dynamic expand state for filters - keyed by filter instance
    const [expandedFilters, setExpandedFilters] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        if (activeFilters.length > 0) {
            initial[getFilterKey(activeFilters[0], 0)] = true;
        }
        return initial;
    });

    const toggleFilter = (filterKey: string) => {
        setExpandedFilters((prev) => {
            const newState = { ...prev };
            if (prev[filterKey]) {
                newState[filterKey] = false;
            } else {
                // Close all others and open this one
                Object.keys(newState).forEach((key) => {
                    newState[key] = false;
                });
                newState[filterKey] = true;
            }
            return newState;
        });
    };

    // Date picker state
    const [dateRangeMode, setDateRangeMode] = useState<'from' | 'to'>('from');
    const [fromDate, setFromDate] = useState<Date | null>(null);
    const [toDate, setToDate] = useState<Date | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [selectedHour, setSelectedHour] = useState(11);
    const [selectedMinute, setSelectedMinute] = useState(0);
    const [isAM, setIsAM] = useState(true);
    const [hourInput, setHourInput] = useState('11');
    const [minuteInput, setMinuteInput] = useState('00');
    const [hourFocused, setHourFocused] = useState(false);
    const [minuteFocused, setMinuteFocused] = useState(false);

    // People search state - per filter instance
    const [userSelectionState, setUserSelectionState] = useState<Record<string, { search: string; selected: string[] }>>({});

    // Audience state - per filter instance
    const [audienceSelectionState, setAudienceSelectionState] = useState<Record<string, {
        activeSegment: string;
        search: string;
        selectedAllStaff: boolean;
        selectedIndividuals: string[];
        selectedGroups: string[];
        activeGroupMembersId: string | null;
    }>>({});

    const updateMenuPosition = () => {
        if (!triggerRef.current) return;

        const rect = triggerRef.current.getBoundingClientRect();
        const menuWidth = 419; // Width of the menu
        const triggerCenter = rect.left + rect.width / 2;
        let menuLeft = triggerCenter - menuWidth / 2;

        // Ensure menu stays within viewport bounds
        const padding = 10; // Padding from viewport edges
        const maxLeft = window.innerWidth - menuWidth - padding;
        const minLeft = padding;

        if (menuLeft < minLeft) {
            menuLeft = minLeft;
        } else if (menuLeft > maxLeft) {
            menuLeft = maxLeft;
        }

        setMenuPosition({
            top: rect.bottom + 10,
            left: menuLeft, // Center the menu relative to the trigger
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

    // Reset expanded state when filters change
    useEffect(() => {
        if (activeFilters.length > 0) {
            setExpandedFilters(() => {
                const newState: Record<string, boolean> = {};
                // Expand first filter by default
                newState[getFilterKey(activeFilters[0], 0)] = true;
                return newState;
            });
        }
    }, [activeFilters]);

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

    const getDaysInMonth = (month: number, year: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (month: number, year: number) => {
        return new Date(year, month, 1).getDay();
    };

    const handleDateSelect = (day: number) => {
        const newDate = new Date(currentYear, currentMonth, day);
        // Set the time from the current time picker values
        const hours24 = isAM ? (selectedHour === 12 ? 0 : selectedHour) : (selectedHour === 12 ? 12 : selectedHour + 12);
        newDate.setHours(hours24, selectedMinute, 0, 0);
        setSelectedDate(newDate);

        if (dateRangeMode === 'from') {
            setFromDate(newDate);
            // Automatically switch to 'to' mode after selecting 'from'
            setDateRangeMode('to');
            // Update calendar to show the selected date
            setCurrentMonth(newDate.getMonth());
            setCurrentYear(newDate.getFullYear());
        } else {
            // In 'to' mode, ensure the selected date is not before 'from' date
            if (fromDate && newDate < fromDate) {
                // If selected date is before from date, set it to the same as from date
                setToDate(new Date(fromDate));
            } else {
                setToDate(newDate);
            }
        }
    };

    // Sync calendar view and time picker with the active date selection
    useEffect(() => {
        const activeDate = dateRangeMode === 'from' ? fromDate : toDate;
        if (activeDate) {
            setCurrentMonth(activeDate.getMonth());
            setCurrentYear(activeDate.getFullYear());
            setSelectedDate(activeDate);
            // Sync time picker with the active date
            const hours = activeDate.getHours();
            const minutes = activeDate.getMinutes();
            setSelectedMinute(minutes);
            let hour12: number;
            if (hours === 0) {
                hour12 = 12;
                setIsAM(true);
            } else if (hours === 12) {
                hour12 = 12;
                setIsAM(false);
            } else if (hours < 12) {
                hour12 = hours;
                setIsAM(true);
            } else {
                hour12 = hours - 12;
                setIsAM(false);
            }
            setSelectedHour(hour12);
            setHourInput(String(hour12).padStart(2, '0'));
            setMinuteInput(String(minutes).padStart(2, '0'));
        } else {
            // If in 'to' mode and no toDate, show fromDate's month/year if fromDate exists
            if (dateRangeMode === 'to' && fromDate) {
                setCurrentMonth(fromDate.getMonth());
                setCurrentYear(fromDate.getFullYear());
                setSelectedDate(new Date(fromDate));
            } else {
                // Reset to default if no date is selected
                const now = new Date();
                setCurrentMonth(now.getMonth());
                setCurrentYear(now.getFullYear());
                setSelectedDate(now);
            }
        }
    }, [dateRangeMode, fromDate, toDate]);

    const handlePreviousMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    const handleTimeChange = (type: 'hour' | 'minute', delta: number) => {
        if (type === 'hour') {
            setSelectedHour((prev) => {
                const newHour = prev + delta;
                const clampedHour = Math.max(1, Math.min(12, newHour));
                setHourInput(String(clampedHour).padStart(2, '0'));
                // Update the active date with new time
                updateActiveDateWithTime(clampedHour, selectedMinute, isAM);
                return clampedHour;
            });
        } else {
            setSelectedMinute((prev) => {
                const newMinute = prev + delta;
                const clampedMinute = Math.max(0, Math.min(59, newMinute));
                setMinuteInput(String(clampedMinute).padStart(2, '0'));
                // Update the active date with new time
                updateActiveDateWithTime(selectedHour, clampedMinute, isAM);
                return clampedMinute;
            });
        }
    };

    const updateActiveDateWithTime = (hour: number, minute: number, am: boolean) => {
        const activeDate = dateRangeMode === 'from' ? fromDate : toDate;
        if (activeDate) {
            const hours24 = am ? (hour === 12 ? 0 : hour) : (hour === 12 ? 12 : hour + 12);
            const updatedDate = new Date(activeDate);
            updatedDate.setHours(hours24, minute, 0, 0);

            if (dateRangeMode === 'from') {
                setFromDate(updatedDate);
            } else {
                setToDate(updatedDate);
            }
            setSelectedDate(updatedDate);
        }
    };

    const handleAMPMToggle = (am: boolean) => {
        setIsAM(am);
        updateActiveDateWithTime(selectedHour, selectedMinute, am);
    };

    const handleHourInputChange = (value: string) => {
        if (value === '' || /^\d{1,2}$/.test(value)) {
            setHourInput(value);
            const num = parseInt(value, 10);
            if (!isNaN(num) && num >= 1 && num <= 12) {
                setSelectedHour(num);
                updateActiveDateWithTime(num, selectedMinute, isAM);
            }
        }
    };

    const handleHourInputBlur = () => {
        setHourFocused(false);
        const num = parseInt(hourInput, 10);
        if (isNaN(num) || num < 1 || num > 12) {
            setHourInput(String(selectedHour).padStart(2, '0'));
        } else {
            setHourInput(String(num).padStart(2, '0'));
            setSelectedHour(num);
            updateActiveDateWithTime(num, selectedMinute, isAM);
        }
    };

    const handleMinuteInputChange = (value: string) => {
        if (value === '' || /^\d{1,2}$/.test(value)) {
            setMinuteInput(value);
            const num = parseInt(value, 10);
            if (!isNaN(num) && num >= 0 && num <= 59) {
                setSelectedMinute(num);
                updateActiveDateWithTime(selectedHour, num, isAM);
            }
        }
    };

    const handleMinuteInputBlur = () => {
        setMinuteFocused(false);
        const num = parseInt(minuteInput, 10);
        if (isNaN(num) || num < 0 || num > 59) {
            setMinuteInput(String(selectedMinute).padStart(2, '0'));
        } else {
            setMinuteInput(String(num).padStart(2, '0'));
            setSelectedMinute(num);
            updateActiveDateWithTime(selectedHour, num, isAM);
        }
    };

    useEffect(() => {
        if (!hourFocused) {
            setHourInput(String(selectedHour).padStart(2, '0'));
        }
    }, [selectedHour, hourFocused]);

    useEffect(() => {
        if (!minuteFocused) {
            setMinuteInput(String(selectedMinute).padStart(2, '0'));
        }
    }, [selectedMinute, minuteFocused]);

    // Filter people based on search - per filter instance
    const getFilteredCreatedBy = (filterKey: string) => {
        const state = userSelectionState[filterKey] || { search: '', selected: [] };
        if (!state.search.trim()) {
            return mockPeople;
        }
        const query = state.search.trim().toLowerCase();
        return mockPeople.filter((person) => {
            return (
                person.name.toLowerCase().includes(query) ||
                person.email.toLowerCase().includes(query) ||
                person.position.toLowerCase().includes(query)
            );
        });
    };

    // Audience filter helpers - per filter instance
    const getAudienceSearchPlaceholder = (filterKey: string) => {
        const state = audienceSelectionState[filterKey];
        if (!state) return '';
        if (state.activeSegment === 'individual-users') {
            return 'Search people by name or email';
        }
        if (state.activeSegment === 'project-groups') {
            return 'Search project groups by title';
        }
        return '';
    };

    const getFilteredIndividuals = (filterKey: string) => {
        const state = audienceSelectionState[filterKey];
        if (!state || state.activeSegment !== 'individual-users') {
            return [];
        }
        if (!state.search.trim()) {
            return mockPeople;
        }
        const query = state.search.trim().toLowerCase();
        return mockPeople.filter((user) => {
            return (
                user.name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.position.toLowerCase().includes(query)
            );
        });
    };

    const getFilteredGroups = (filterKey: string) => {
        const state = audienceSelectionState[filterKey];
        if (!state || state.activeSegment !== 'project-groups') {
            return [];
        }
        if (!state.search.trim()) {
            return projectGroups;
        }
        const query = state.search.trim().toLowerCase();
        return projectGroups.filter((group) => {
            const matchesGroup = group.name.toLowerCase().includes(query);
            const matchesMember = group.members.some((member) => member.name.toLowerCase().includes(query));
            return matchesGroup || matchesMember;
        });
    };

    const toggleCreatedBySelection = (filterKey: string, personId: string) => {
        setUserSelectionState((prev) => {
            const current = prev[filterKey] || { search: '', selected: [] };
            const newSelected = current.selected.includes(personId)
                ? current.selected.filter((id) => id !== personId)
                : [...current.selected, personId];
            return {
                ...prev,
                [filterKey]: { ...current, selected: newSelected },
            };
        });
    };

    const toggleIndividualSelection = (filterKey: string, personId: string) => {
        setAudienceSelectionState((prev) => {
            const current = prev[filterKey] || {
                activeSegment: audienceSegments[0].id,
                search: '',
                selectedAllStaff: false,
                selectedIndividuals: [],
                selectedGroups: [],
                activeGroupMembersId: null,
            };
            const newSelected = current.selectedIndividuals.includes(personId)
                ? current.selectedIndividuals.filter((id) => id !== personId)
                : [...current.selectedIndividuals, personId];
            return {
                ...prev,
                [filterKey]: { ...current, selectedIndividuals: newSelected },
            };
        });
    };

    const toggleGroupSelection = (filterKey: string, groupId: string) => {
        setAudienceSelectionState((prev) => {
            const current = prev[filterKey] || {
                activeSegment: audienceSegments[0].id,
                search: '',
                selectedAllStaff: false,
                selectedIndividuals: [],
                selectedGroups: [],
                activeGroupMembersId: null,
            };
            const newSelected = current.selectedGroups.includes(groupId)
                ? current.selectedGroups.filter((id) => id !== groupId)
                : [...current.selectedGroups, groupId];
            return {
                ...prev,
                [filterKey]: { ...current, selectedGroups: newSelected },
            };
        });
    };

    const handleAudienceSegmentChange = (filterKey: string, segmentId: string) => {
        setAudienceSelectionState((prev) => {
            const current = prev[filterKey] || {
                activeSegment: audienceSegments[0].id,
                search: '',
                selectedAllStaff: false,
                selectedIndividuals: [],
                selectedGroups: [],
                activeGroupMembersId: null,
            };
            if (segmentId === current.activeSegment) {
                return prev;
            }
            const newState = {
                ...current,
                activeSegment: segmentId,
                search: '',
                activeGroupMembersId: null,
            };
            if (segmentId === 'all') {
                newState.selectedAllStaff = true;
                newState.selectedIndividuals = [];
                newState.selectedGroups = [];
            } else {
                newState.selectedAllStaff = false;
                newState.selectedIndividuals = [];
                newState.selectedGroups = [];
            }
            return {
                ...prev,
                [filterKey]: newState,
            };
        });
    };

    const handleDateRangeApply = () => {
        const filters: FilterState = {
            dateRange: {},
        };

        // Update the active date with current time picker values before applying
        updateActiveDateWithTime(selectedHour, selectedMinute, isAM);

        // Add from date if available (already includes time)
        if (fromDate) {
            filters.dateRange!.from = new Date(fromDate);
        }

        // Add to date if available (already includes time)
        if (toDate) {
            filters.dateRange!.to = new Date(toDate);
        }

        // Collect all userSelection filter selections
        const allUserSelections: string[] = [];
        activeFilters.forEach((filter, index) => {
            if (filter.type === 'userSelection') {
                const filterKey = getFilterKey(filter, index);
                const state = userSelectionState[filterKey];
                if (state && state.selected.length > 0) {
                    allUserSelections.push(...state.selected);
                }
            }
        });
        if (allUserSelections.length > 0) {
            filters.postedBy = allUserSelections;
        }

        // Collect all audienceSelection filter selections
        const allAudienceIds: string[] = [];
        activeFilters.forEach((filter, index) => {
            if (filter.type === 'audienceSelection') {
                const filterKey = getFilterKey(filter, index);
                const state = audienceSelectionState[filterKey];
                if (state) {
                    if (state.selectedAllStaff) {
                        allAudienceIds.push('all-staff');
                    }
                    if (state.selectedIndividuals.length > 0) {
                        allAudienceIds.push(...state.selectedIndividuals);
                    }
                    if (state.selectedGroups.length > 0) {
                        allAudienceIds.push(...state.selectedGroups);
                    }
                }
            }
        });
        if (allAudienceIds.length > 0) {
            filters.audience = allAudienceIds;
        }

        onApply(filters);
        onClose();
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const days: (number | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        days.push(day);
    }

    // Render functions for each filter type
    const renderDateRangeFilter = () => {
        const isFromSelected = fromDate !== null;
        const shouldShowRedReset = isFromSelected && dateRangeMode === 'to';

        return (
            <div className="bg-[#232725] rounded-[10px] px-4">
                {/* From and To Labels */}
                <div className="mb-[15px]">
                    {dateRangeMode === 'from' && (
                        <p className="text-[14px] font-semibold text-white">From:</p>
                    )}
                    {dateRangeMode === 'to' && (
                        <p className="text-[14px] font-semibold text-white">To:</p>
                    )}
                </div>

                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-[20px] px-[65px]">
                    <button
                        type="button"
                        onClick={handlePreviousMonth}
                        className="w-[25px] h-[25px] flex items-center justify-center cursor-pointer"
                    >
                        <ChevronLeft className="w-5 h-5 text-[#9A9A9A]" />
                    </button>
                    <p className="text-[14px] font-semibold text-white">
                        {monthNames[currentMonth]}, {currentYear}
                    </p>
                    <button
                        type="button"
                        onClick={handleNextMonth}
                        className="w-[25px] h-[25px] flex items-center justify-center cursor-pointer"
                    >
                        <ChevronRight className="w-5 h-5 text-[#9A9A9A]" />
                    </button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-0 mb-[10px] px-[11px]">
                    {dayNames.map((day) => (
                        <div key={day} className="text-[12px] font-semibold text-white text-center py-1">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-6 px-[11px]">
                    {days.map((day, index) => {
                        if (day === null) {
                            return <div key={`empty-${index}`} className="h-[30px]" />;
                        }

                        const isSelected =
                            day === selectedDate.getDate() &&
                            currentMonth === selectedDate.getMonth() &&
                            currentYear === selectedDate.getFullYear();

                        return (
                            <button
                                key={day}
                                type="button"
                                onClick={() => handleDateSelect(day)}
                                className={cn(
                                    'cursor-pointer h-6 w-6 rounded-full text-[12px] font-medium text-white hover:bg-[#2F3432] transition-colors',
                                    isSelected && '!bg-[#008080]'
                                )}
                            >
                                {day}
                            </button>
                        );
                    })}
                </div>

                {/* Divider */}
                <div className="h-px bg-[#535352] w-full my-[20px]" />

                {/* Time Picker */}
                <div className="flex items-center gap-[5px] ps-[47px]">
                    {/* Clock Icon */}
                    <div className="w-[20px] h-[20px] me-[5px]">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM10 18C5.59 18 2 14.41 2 10C2 5.59 5.59 2 10 2C14.41 2 18 5.59 18 10C18 14.41 14.41 18 10 18ZM9.5 5H10.5V10.25L14.5 12.33L13.83 13.25L9.5 10.75V5Z"
                                fill="white"
                            />
                        </svg>
                    </div>

                    {/* Time Input */}
                    <div className="flex items-center gap-[5px] border border-[#535352] rounded-[5px] px-[10px] py-[5px]">
                        <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                            <input
                                type="text"
                                data-hour-input
                                value={hourInput}
                                onChange={(e) => handleHourInputChange(e.target.value)}
                                onFocus={() => setHourFocused(true)}
                                onBlur={handleHourInputBlur}
                                onKeyDown={(e) => {
                                    if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        handleTimeChange('hour', 1);
                                    } else if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        handleTimeChange('hour', -1);
                                    } else if (e.key === 'Tab' && !e.shiftKey) {
                                        e.preventDefault();
                                        const minuteInputEl = document.querySelector('[data-minute-input]') as HTMLInputElement;
                                        minuteInputEl?.focus();
                                    }
                                }}
                                className="bg-transparent text-[14px] font-medium text-white w-[20px] outline-none text-center border-none p-0 cursor-text"
                                maxLength={2}
                            />
                            <span className="text-[14px] font-medium text-white">:</span>
                            <input
                                type="text"
                                data-minute-input
                                value={minuteInput}
                                onChange={(e) => handleMinuteInputChange(e.target.value)}
                                onFocus={() => setMinuteFocused(true)}
                                onBlur={handleMinuteInputBlur}
                                onKeyDown={(e) => {
                                    if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        handleTimeChange('minute', 1);
                                    } else if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        handleTimeChange('minute', -1);
                                    } else if (e.key === 'Tab' && e.shiftKey) {
                                        e.preventDefault();
                                        const hourInputEl = document.querySelector('[data-hour-input]') as HTMLInputElement;
                                        hourInputEl?.focus();
                                    }
                                }}
                                className="bg-transparent text-[14px] font-medium text-white w-[20px] outline-none text-center border-none p-0 cursor-text"
                                maxLength={2}
                            />
                        </div>
                        <div className="flex flex-col h-[24px]">
                            <button
                                type="button"
                                onClick={() => {
                                    if (minuteFocused) {
                                        handleTimeChange('minute', 1);
                                    } else {
                                        handleTimeChange('hour', 1);
                                    }
                                }}
                                className="w-[12px] h-[12px] flex items-center justify-center cursor-pointer shrink-0"
                                aria-label="Increase"
                            >
                                <ChevronUp className="w-6 h-6 text-[#9A9A9A]" />
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    if (minuteFocused) {
                                        handleTimeChange('minute', -1);
                                    } else {
                                        handleTimeChange('hour', -1);
                                    }
                                }}
                                className="w-[12px] h-[12px] flex items-center justify-center cursor-pointer shrink-0"
                                aria-label="Decrease"
                            >
                                <ChevronDown className="w-6 h-6 text-[#9A9A9A]" />
                            </button>
                        </div>
                    </div>

                    {/* AM/PM Toggle Switch */}
                    <div className="relative flex gap-[5px] border border-[#535352] rounded-[5px] p-[5px] bg-[#232725]">
                        {/* Sliding indicator */}
                        <div
                            className={cn(
                                'absolute top-[5px] bottom-[5px] w-[28px] bg-teal rounded-[2px] transition-all duration-300 ease-in-out',
                                isAM ? 'left-[5px]' : 'left-[33px]'
                            )}
                        />
                        <button
                            type="button"
                            onClick={() => handleAMPMToggle(true)}
                            className={cn(
                                'cursor-pointer relative z-10 w-[28px] h-[24px] rounded-[2px] text-[14px] font-medium text-white transition-all duration-300',
                                isAM && 'bg-[#008080]'
                            )}
                        >
                            AM
                        </button>
                        <button
                            type="button"
                            onClick={() => handleAMPMToggle(false)}
                            className={cn(
                                'cursor-pointer relative z-10 w-[28px] h-[24px] rounded-[2px] text-[14px] font-medium text-white transition-all duration-300',
                                !isAM && 'bg-[#008080]'
                            )}
                        >
                            PM
                        </button>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-[#535352] w-full mt-5" />

                {/* Footer Buttons */}
                <div className="flex items-center justify-between gap-[10px] px-[16px] pt-[15px]">
                    <button
                        type="button"
                        onClick={() => {
                            if (dateRangeMode === 'to') {
                                // Switch back to 'from' mode and clear 'to' date
                                setDateRangeMode('from');
                                setToDate(null);
                            } else if (dateRangeMode === 'from' && fromDate) {
                                // Clear 'from' date but stay in 'from' mode
                                setFromDate(null);
                                // Reset calendar to current date
                                const now = new Date();
                                setSelectedDate(now);
                                setCurrentMonth(now.getMonth());
                                setCurrentYear(now.getFullYear());
                            } else {
                                // Reset everything if nothing is selected
                                setFromDate(null);
                                setToDate(null);
                                setDateRangeMode('from');
                                setSelectedDate(new Date());
                                setCurrentMonth(new Date().getMonth());
                                setCurrentYear(new Date().getFullYear());
                                setSelectedHour(11);
                                setSelectedMinute(0);
                                setIsAM(true);
                                setHourInput('11');
                                setMinuteInput('00');
                                onReset();
                            }
                        }}
                        className={cn(
                            "cursor-pointer border border-[#535352] rounded-[25px] px-[15px] py-[5px] text-[14px] font-medium hover:bg-[#2F3432] transition-colors",
                            shouldShowRedReset ? 'text-red-500' : 'text-[#9a9a9a]'
                        )}
                    >
                        Reset
                    </button>
                    <button
                        type="button"
                        onClick={handleDateRangeApply}
                        className="cursor-pointer bg-[#535352] rounded-[25px] px-[15px] py-[5px] text-[14px] font-medium text-white hover:bg-[#42484B] transition-colors"
                    >
                        Apply
                    </button>
                </div>
            </div>
        );
    };

    const renderUserSelectionFilter = (filterKey: string) => {
        const state = userSelectionState[filterKey] || { search: '', selected: [] };
        const filteredPeople = getFilteredCreatedBy(filterKey);

        return (
            <div className="bg-white rounded-[10px] h-[350px] flex flex-col overflow-hidden">
                {/* Search Input */}
                <div className="px-[10px] pt-[13px] pb-[12px]">
                    <div className="relative">
                        <Search className="absolute left-[15px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-white pointer-events-none" />
                        <input
                            type="text"
                            value={state.search}
                            onChange={(e) => {
                                setUserSelectionState((prev) => ({
                                    ...prev,
                                    [filterKey]: { ...(prev[filterKey] || { search: '', selected: [] }), search: e.target.value },
                                }));
                            }}
                            placeholder="Search people by name or email"
                            className="w-full h-[40px] bg-[#232725] border border-[#cacaca] rounded-[5px] px-[15px] pl-[43px] py-[10px] text-[14px] font-medium text-white placeholder:text-white outline-none"
                        />
                    </div>
                </div>

                {/* People List */}
                <div className="flex-1 overflow-y-auto px-[10px] pt-0 pb-0 mt-0">
                    {filteredPeople.length === 0 ? (
                        <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                            No matches found. Try a different search term.
                        </div>
                    ) : (
                        <div>
                            {filteredPeople.map((person, index) => {
                                const isSelected = state.selected.includes(person.id);
                                return (
                                    <div key={person.id}>
                                        {index > 0 && (
                                            <div className="h-px bg-[#E6E6E6] w-full" />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => toggleCreatedBySelection(filterKey, person.id)}
                                            className={cn(
                                                'w-full flex items-center justify-between p-[10px] text-left transition cursor-pointer',
                                                isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                            )}
                                        >
                                            <div className="flex items-center gap-[10px]">
                                                <img
                                                    src={avatarPlaceholder}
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
                                            </div>
                                            {isSelected && (
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M12 0C5.31429 0 0 5.31429 0 12C0 18.6857 5.31429 24 12 24C18.6857 24 24 18.6857 24 12C24 5.31429 18.6857 0 12 0ZM12 22.2857C6.34286 22.2857 1.71429 17.6571 1.71429 12C1.71429 6.34286 6.34286 1.71429 12 1.71429C17.6571 1.71429 22.2857 6.34286 22.2857 12C22.2857 17.6571 17.6571 22.2857 12 22.2857Z" fill="#9A9A9A" />
                                                    <path d="M16.6286 18L12 13.3714L7.37143 18L6 16.6286L10.6286 12L6 7.37143L7.37143 6L12 10.6286L16.6286 6L18 7.37143L13.3714 12L18 16.6286L16.6286 18Z" fill="#9A9A9A" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderAudienceSelectionFilter = (filterKey: string) => {
        const state = audienceSelectionState[filterKey] || {
            activeSegment: audienceSegments[0].id,
            search: '',
            selectedAllStaff: false,
            selectedIndividuals: [],
            selectedGroups: [],
            activeGroupMembersId: null,
        };
        const filteredIndividuals = getFilteredIndividuals(filterKey);
        const filteredGroups = getFilteredGroups(filterKey);
        const placeholder = getAudienceSearchPlaceholder(filterKey);

        return (
            <div className="bg-white rounded-[10px] flex flex-col">
                {/* Audience Segments Tabs */}
                <div className="px-2.5 pt-4">
                    <div className="flex flex-wrap gap-2">
                        {audienceSegments.map((segment) => {
                            const isActive = state.activeSegment === segment.id;
                            return (
                                <button
                                    key={segment.id}
                                    type="button"
                                    onClick={() => handleAudienceSegmentChange(filterKey, segment.id)}
                                    className={cn(
                                        'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer',
                                        isActive
                                            ? 'bg-[#1E88E5] text-white'
                                            : 'bg-[#232725] text-white'
                                    )}
                                >
                                    {segment.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content based on active segment */}
                <div className="mt-[13px] mx-2.5">
                    {state.activeSegment === 'all' ? (
                        <div className="mb-[13px] aspect-square rounded-[5px] border border-[#E6E6E6] flex flex-col items-center justify-center gap-5">
                            <img src={BuildingIcon} className="w-[102px] h-[92px]" alt="Building" />
                            <p className="text-[#535352] text-sm font-medium">Posts visible to all Westford staff.</p>
                        </div>
                    ) : (
                        <>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
                                <input
                                    type="search"
                                    value={state.search}
                                    onChange={(event) => {
                                        setAudienceSelectionState((prev) => ({
                                            ...prev,
                                            [filterKey]: {
                                                ...(prev[filterKey] || {
                                                    activeSegment: audienceSegments[0].id,
                                                    search: '',
                                                    selectedAllStaff: false,
                                                    selectedIndividuals: [],
                                                    selectedGroups: [],
                                                    activeGroupMembersId: null,
                                                }), search: event.target.value
                                            },
                                        }));
                                    }}
                                    placeholder={placeholder}
                                    className="w-full rounded-[5px] border border-[#E2E8F0] bg-[#232725] py-3 pl-11 pr-4 text-sm text-white font-medium placeholder:text-white outline-none"
                                />
                            </div>

                            <div className="mt-3 px-2.5 pb-4 max-h-[300px] overflow-y-auto">
                                {state.activeSegment === 'individual-users' ? (
                                    filteredIndividuals.length === 0 ? (
                                        <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                                            No matches found. Try a different search term.
                                        </div>
                                    ) : (
                                        <div>
                                            {filteredIndividuals.map((user) => {
                                                const isSelected = state.selectedIndividuals.includes(user.id);
                                                return (
                                                    <button
                                                        key={user.id}
                                                        type="button"
                                                        onClick={() => toggleIndividualSelection(filterKey, user.id)}
                                                        className={cn(
                                                            'flex w-full items-center gap-4 border-b border-[#E6E6E6] p-2.5 text-left transition cursor-pointer',
                                                            isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                                        )}
                                                    >
                                                        <img
                                                            src={avatarPlaceholder}
                                                            alt={`${user.name} avatar`}
                                                            className="h-10 w-10 rounded-full object-cover"
                                                        />
                                                        <div className="flex flex-1 flex-col">
                                                            <span className="text-base font-semibold text-black">{user.name}</span>
                                                            <span className="text-sm font-normal text-[#535352]">{user.position}</span>
                                                        </div>
                                                        {isSelected && (
                                                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#9A9A9A]">
                                                                <X className="h-4 w-4 text-[#9A9A9A]" strokeWidth={2.5} />
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )
                                ) : filteredGroups.length === 0 ? (
                                    <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                                        No matches found. Try a different search term.
                                    </div>
                                ) : (
                                    <div>
                                        {filteredGroups.map((group) => {
                                            const isSelected = state.selectedGroups.includes(group.id);
                                            const memberCountLabel = `${group.members.length} ${group.members.length === 1 ? 'Member' : 'Members'}`;
                                            const showMembers = state.activeGroupMembersId === group.id;

                                            return (
                                                <div key={group.id} className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleGroupSelection(filterKey, group.id)}
                                                        className={cn(
                                                            'flex w-full items-center gap-4 border-b border-[#E6E6E6] p-2.5 text-left transition cursor-pointer',
                                                            isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                                        )}
                                                    >
                                                        <img
                                                            src={avatarPlaceholder}
                                                            alt={`${group.name} placeholder`}
                                                            className="h-10 w-10 rounded-full object-cover"
                                                        />
                                                        <div className="flex flex-1 items-center justify-between gap-4">
                                                            <div className="flex flex-col">
                                                                <span className="text-base font-semibold text-[#0F172A]">{group.name}</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={(event) => {
                                                                        event.stopPropagation();
                                                                        setAudienceSelectionState((prev) => ({
                                                                            ...prev,
                                                                            [filterKey]: {
                                                                                ...(prev[filterKey] || {
                                                                                    activeSegment: audienceSegments[0].id,
                                                                                    search: '',
                                                                                    selectedAllStaff: false,
                                                                                    selectedIndividuals: [],
                                                                                    selectedGroups: [],
                                                                                    activeGroupMembersId: null,
                                                                                }),
                                                                                activeGroupMembersId: state.activeGroupMembersId === group.id ? null : group.id,
                                                                            },
                                                                        }));
                                                                    }}
                                                                    className="flex items-center gap-1 mt-1 w-max text-xs text-[#535352] cursor-pointer"
                                                                >
                                                                    <Users className="w-[14px] h-[14px]" />
                                                                    {memberCountLabel}
                                                                </button>
                                                            </div>
                                                        </div>
                                                        {isSelected && (
                                                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#9A9A9A]">
                                                                <X className="h-4 w-4 text-[#9A9A9A]" strokeWidth={2.5} />
                                                            </span>
                                                        )}
                                                    </button>

                                                    {showMembers && (
                                                        <div className="absolute left-0 rounded-[10px] border-[5px] border-[#E6E6E6] bg-[#2D3857] px-2.5 z-50 w-[300px]">
                                                            <div className="max-h-48 overflow-y-auto">
                                                                {group.members.map((member) => (
                                                                    <div key={member.id} className="flex items-center gap-3 border-b border-b-[#E6E6E6] py-2.5">
                                                                        <img
                                                                            src={avatarPlaceholder}
                                                                            alt={`${member.name} avatar`}
                                                                            className="h-8 w-8 rounded-full object-cover"
                                                                        />
                                                                        <div className="flex flex-col">
                                                                            <span className="text-sm font-semibold text-white">{member.name}</span>
                                                                            <span className="text-xs text-white">{member.position}</span>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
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
                {/* Dynamically render filters based on activeFilters */}
                {activeFilters.map((filter, index) => {
                    const filterKey = getFilterKey(filter, index);
                    const isExpanded = expandedFilters[filterKey];
                    const isLast = index === activeFilters.length - 1;
                    const maxHeight = filter.type === 'dateRange' ? 'max-h-[1000px]' : 'max-h-[500px]';

                    return (
                        <React.Fragment key={filterKey}>
                            <button
                                type="button"
                                onClick={() => toggleFilter(filterKey)}
                                className={cn(
                                    'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors',
                                    isExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]',
                                    !isLast && 'mb-[15px]'
                                )}
                            >
                                <span className="text-[16px] font-semibold text-white">{filter.title}</span>
                                <ChevronUp
                                    className={cn(
                                        'w-6 h-6 text-white transition-transform duration-300',
                                        isExpanded ? 'rotate-0' : 'rotate-180'
                                    )}
                                />
                            </button>

                            <div
                                className={cn(
                                    'overflow-hidden transition-all duration-300 ease-in-out',
                                    isExpanded ? `${maxHeight} opacity-100` : 'max-h-0 opacity-0',
                                    !isLast && isExpanded && 'mb-[15px]',
                                    isLast && isExpanded && 'mt-[15px]'
                                )}
                            >
                                {filter.type === 'dateRange' && renderDateRangeFilter()}
                                {filter.type === 'userSelection' && renderUserSelectionFilter(filterKey)}
                                {filter.type === 'audienceSelection' && renderAudienceSelectionFilter(filterKey)}
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>,
        document.body
    );
};

export default FilterPopover;

