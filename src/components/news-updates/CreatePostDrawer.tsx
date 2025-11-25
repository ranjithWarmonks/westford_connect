import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Link2, Paperclip, Plus, Search, Upload, Users, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import AvatarPlaceholder from '../../assets/images/avatar-placeholder-2.png';
import BuildingIcon from '../../assets/icons/building.svg';
import CustomToast from '../common/CustomToast';
import { cn } from '../../lib/utils/cn';
import { categoryLabels } from './mockData';
import type { PostCategory } from './types';

export type CreatePostDrawerProps = {
    open: boolean;
    onClose: () => void;
    onSubmit?: (postData: {
        title: string;
        category: PostCategory;
        content: string;
        publishDate?: string;
        ctaLabel?: string;
        ctaLink?: string;
        attachments?: Array<{ type: 'pdf' | 'link'; title: string; url: string }>;
        allowReactions?: boolean;
        showOnDashboard?: boolean;
        sendEmailNotification?: boolean;
        audience?: {
            allStaff?: boolean;
            individuals?: string[];
            groups?: string[];
        };
    }) => void;
    onSaveDraft?: (postData: {
        title: string;
        category: PostCategory;
        content: string;
        publishDate?: string;
        ctaLabel?: string;
        ctaLink?: string;
        attachments?: Array<{ type: 'pdf' | 'link'; title: string; url: string }>;
        allowReactions?: boolean;
        showOnDashboard?: boolean;
        sendEmailNotification?: boolean;
        audience?: {
            allStaff?: boolean;
            individuals?: string[];
            groups?: string[];
        };
    }) => void;
};

type IndividualUser = {
    id: string;
    name: string;
    position: string;
    email: string;
};

type GroupMember = {
    id: string;
    name: string;
    position: string;
};

type ProjectGroup = {
    id: string;
    name: string;
    members: GroupMember[];
};

const defaultCategories: PostCategory[] = [
    'hr-update',
    'staff-recognition',
    'it-system-updates',
    'events-activities',
    'policy-updates',
    'general',
    'ceo-messages',
];

const audienceSegments = [
    { id: 'all', label: 'All Staff' },
    { id: 'individual-users', label: 'Individual Users' },
    { id: 'project-groups', label: 'Project Groups' },
];

const individualUsers: IndividualUser[] = [
    {
        id: 'user-ana',
        name: 'Ana Mendes',
        position: 'Senior Admissions Officer',
        email: 'ana.mendes@westford.edu',
    },
    {
        id: 'user-ravi',
        name: 'Ravi Patel',
        position: 'Programme Director, MBA',
        email: 'ravi.patel@westford.edu',
    },
    {
        id: 'user-lucy',
        name: 'Lucy Fernandez',
        position: 'Corporate Partnerships Lead',
        email: 'lucy.fernandez@westford.edu',
    },
    {
        id: 'user-omar',
        name: 'Omar Hussein',
        position: 'Student Success Manager',
        email: 'omar.hussein@westford.edu',
    },
    {
        id: 'user-joyce',
        name: 'Joyce Martin',
        position: 'Lead Academic Counsellor',
        email: 'joyce.martin@westford.edu',
    },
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

const CreatePostDrawer: React.FC<CreatePostDrawerProps> = ({ open, onClose, onSubmit, onSaveDraft }) => {
    const [title, setTitle] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
    const [content, setContent] = useState('');
    const [publishDate, setPublishDate] = useState('');
    const [datePickerOpen, setDatePickerOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [selectedHour, setSelectedHour] = useState(9);
    const [selectedMinute, setSelectedMinute] = useState(30);
    const [isAM, setIsAM] = useState(true);
    const [hourInput, setHourInput] = useState('09');
    const [minuteInput, setMinuteInput] = useState('30');
    const [hourFocused, setHourFocused] = useState(false);
    const [minuteFocused, setMinuteFocused] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [ctaLabel, setCtaLabel] = useState('');
    const [ctaLink, setCtaLink] = useState('');
    const [categories, setCategories] = useState<string[]>(defaultCategories);
    const [customCategoryLabels, setCustomCategoryLabels] = useState<Record<string, string>>({});
    const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
    const [addCategoryOpen, setAddCategoryOpen] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryIcon, setNewCategoryIcon] = useState<File | null>(null);
    const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
    const [addLinkOpen, setAddLinkOpen] = useState(false);
    const [linkDisplayText, setLinkDisplayText] = useState('');
    const [linkUrl, setLinkUrl] = useState('');
    const [attachments, setAttachments] = useState<Array<{ type: 'pdf' | 'link'; title: string; url: string }>>([]);
    const [ctaMenuOpen, setCtaMenuOpen] = useState(false);
    const [ctaLinkMenuOpen, setCtaLinkMenuOpen] = useState(false);
    const [addCtaModalOpen, setAddCtaModalOpen] = useState(false);
    const [addCtaLinkModalOpen, setAddCtaLinkModalOpen] = useState(false);
    const [allowReactions, setAllowReactions] = useState(false);
    const [showOnDashboard, setShowOnDashboard] = useState(true);
    const [sendEmailNotification, setSendEmailNotification] = useState(true);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [successToastTitle, setSuccessToastTitle] = useState('');
    const [successToastMessage, setSuccessToastMessage] = useState('');
    const [successToastIconType, setSuccessToastIconType] = useState<'check' | 'save'>('check');

    // Audience selection state
    const [audienceMenuOpen, setAudienceMenuOpen] = useState(false);
    const [activeAudienceSegment, setActiveAudienceSegment] = useState(audienceSegments[0].id);
    const [audienceSearch, setAudienceSearch] = useState('');
    const [selectedAllStaff, setSelectedAllStaff] = useState(true);
    const [selectedIndividuals, setSelectedIndividuals] = useState<string[]>([]);
    const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
    const [activeGroupMembersId, setActiveGroupMembersId] = useState<string | null>(null);

    const categoryDropdownRef = useRef<HTMLDivElement>(null);
    const attachmentMenuRef = useRef<HTMLDivElement>(null);
    const audiencePopoverRef = useRef<HTMLDivElement>(null);
    const addCategoryModalRef = useRef<HTMLDivElement>(null);
    const datePickerRef = useRef<HTMLDivElement>(null);
    const datePickerInputRef = useRef<HTMLDivElement>(null);
    const ctaMenuRef = useRef<HTMLDivElement>(null);
    const ctaLinkMenuRef = useRef<HTMLDivElement>(null);

    const selectedCategoryLabel = useMemo(() => {
        if (!selectedCategory) return '';
        return categoryLabels[selectedCategory] || customCategoryLabels[selectedCategory] || selectedCategory;
    }, [selectedCategory, customCategoryLabels]);

    const selectedAudienceNames = useMemo(() => {
        const labels: string[] = [];

        if (selectedAllStaff) {
            labels.push('All Staff');
        }

        selectedIndividuals.forEach((id) => {
            const user = individualUsers.find((item) => item.id === id);
            if (user) {
                labels.push(user.name);
            }
        });

        selectedGroups.forEach((id) => {
            const group = projectGroups.find((item) => item.id === id);
            if (group) {
                labels.push(group.name);
            }
        });

        return labels;
    }, [selectedAllStaff, selectedGroups, selectedIndividuals]);

    const selectedAudienceSummary = useMemo(() => {
        if (selectedAudienceNames.length === 0) {
            return 'Select audience';
        }

        if (selectedAudienceNames.length <= 2) {
            return selectedAudienceNames;
        }

        const [first, second] = selectedAudienceNames;
        return [first, second, `+${selectedAudienceNames.length - 2} more`];
    }, [selectedAudienceNames]);

    const audienceSearchPlaceholder = useMemo(() => {
        if (activeAudienceSegment === 'individual-users') {
            return 'Search people by name or email';
        }

        if (activeAudienceSegment === 'project-groups') {
            return 'Search groups by name';
        }

        return '';
    }, [activeAudienceSegment]);

    const filteredIndividuals = useMemo(() => {
        if (activeAudienceSegment !== 'individual-users') {
            return [];
        }

        if (!audienceSearch.trim()) {
            return individualUsers;
        }

        const query = audienceSearch.trim().toLowerCase();
        return individualUsers.filter((user) => {
            return (
                user.name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.position.toLowerCase().includes(query)
            );
        });
    }, [activeAudienceSegment, audienceSearch]);

    const filteredGroups = useMemo(() => {
        if (activeAudienceSegment !== 'project-groups') {
            return [];
        }

        if (!audienceSearch.trim()) {
            return projectGroups;
        }

        const query = audienceSearch.trim().toLowerCase();
        return projectGroups.filter((group) => {
            const matchesGroup = group.name.toLowerCase().includes(query);
            const matchesMember = group.members.some((member) => member.name.toLowerCase().includes(query));
            return matchesGroup || matchesMember;
        });
    }, [activeAudienceSegment, audienceSearch]);

    const toggleIndividualSelection = (audienceId: string) => {
        setSelectedIndividuals((prev) => {
            if (prev.includes(audienceId)) {
                return prev.filter((id) => id !== audienceId);
            }
            return [...prev, audienceId];
        });
    };

    const toggleGroupSelection = (groupId: string) => {
        setSelectedGroups((prev) => {
            if (prev.includes(groupId)) {
                return prev.filter((id) => id !== groupId);
            }
            return [...prev, groupId];
        });
    };

    const handleAudienceSegmentChange = (segmentId: string) => {
        if (segmentId === activeAudienceSegment) {
            return;
        }

        setActiveAudienceSegment(segmentId);
        setAudienceSearch('');
        setActiveGroupMembersId(null);

        if (segmentId === 'all') {
            setSelectedAllStaff(true);
            setSelectedIndividuals([]);
            setSelectedGroups([]);
            return;
        }

        setSelectedAllStaff(false);
        setSelectedIndividuals([]);
        setSelectedGroups([]);
    };

    const formatDateTimeForInput = (date: Date, hour?: number, minute?: number, am?: boolean): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        let hours24: number;
        if (hour !== undefined && am !== undefined) {
            hours24 = am ? (hour === 12 ? 0 : hour) : (hour === 12 ? 12 : hour + 12);
        } else {
            hours24 = date.getHours();
        }
        const hours = String(hours24).padStart(2, '0');
        const minutes = String(minute !== undefined ? minute : date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const formatDateTimeForDisplay = (dateString: string): string => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = date.toLocaleDateString('en-GB', { month: 'short' });
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = minutes.toString().padStart(2, '0');
        return `${day} ${month}, ${displayHours}:${displayMinutes} ${ampm}`;
    };

    const getDaysInMonth = (month: number, year: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (month: number, year: number) => {
        return new Date(year, month, 1).getDay();
    };

    const handleDateSelect = (day: number) => {
        const newDate = new Date(currentYear, currentMonth, day);
        setSelectedDate(newDate);
    };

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

    const handleSaveDateTime = () => {
        const dateTimeString = formatDateTimeForInput(selectedDate, selectedHour, selectedMinute, isAM);
        setPublishDate(dateTimeString);
        setDatePickerOpen(false);
    };

    const handleTimeChange = (type: 'hour' | 'minute', delta: number) => {
        if (type === 'hour') {
            setSelectedHour((prev) => {
                const newHour = prev + delta;
                const clamped = Math.max(1, Math.min(12, newHour));
                setHourInput(String(clamped).padStart(2, '0'));
                return clamped;
            });
        } else {
            setSelectedMinute((prev) => {
                const newMinute = prev + delta;
                const clamped = Math.max(0, Math.min(59, newMinute));
                setMinuteInput(String(clamped).padStart(2, '0'));
                return clamped;
            });
        }
    };

    const handleHourInputChange = (value: string) => {
        if (value === '' || /^\d{1,2}$/.test(value)) {
            setHourInput(value);
            const num = parseInt(value, 10);
            if (!isNaN(num) && num >= 1 && num <= 12) {
                setSelectedHour(num);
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
        }
    };

    const handleMinuteInputChange = (value: string) => {
        if (value === '' || /^\d{1,2}$/.test(value)) {
            setMinuteInput(value);
            const num = parseInt(value, 10);
            if (!isNaN(num) && num >= 0 && num <= 59) {
                setSelectedMinute(num);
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

    const handleCancelDateTime = () => {
        setDatePickerOpen(false);
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    useEffect(() => {
        if (!open) {
            // Reset form when drawer closes
            setTitle('');
            setContent('');
            setSelectedCategory(undefined);
            setPublishDate('');
            setCtaLabel('');
            setCtaLink('');
            setAttachments([]);
            setAllowReactions(false);
            setShowOnDashboard(true);
            setSendEmailNotification(true);
            setSelectedAllStaff(true);
            setSelectedIndividuals([]);
            setSelectedGroups([]);
            setAudienceSearch('');
            setActiveGroupMembersId(null);
            setActiveAudienceSegment('all');
            setDatePickerOpen(false);
            setCtaMenuOpen(false);
            setCtaLinkMenuOpen(false);
            setAddCtaModalOpen(false);
            setAddCtaLinkModalOpen(false);
            // Don't reset toast state here - let it show after drawer closes
        } else {
            // Set default publish date to now
            const now = new Date();
            setSelectedDate(now);
            setCurrentMonth(now.getMonth());
            setCurrentYear(now.getFullYear());
            const hours = now.getHours();
            setSelectedHour(hours > 12 ? hours - 12 : hours === 0 ? 12 : hours);
            setSelectedMinute(now.getMinutes());
            setIsAM(hours < 12);
            setPublishDate(formatDateTimeForInput(now, hours > 12 ? hours - 12 : hours === 0 ? 12 : hours, now.getMinutes(), hours < 12));
        }
    }, [open]);

    useEffect(() => {
        if (!datePickerOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                !datePickerRef.current?.contains(event.target as Node) &&
                !datePickerInputRef.current?.contains(event.target as Node)
            ) {
                setDatePickerOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [datePickerOpen]);

    useEffect(() => {
        if (!categoryMenuOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!categoryDropdownRef.current?.contains(event.target as Node)) {
                setCategoryMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [categoryMenuOpen]);

    useEffect(() => {
        if (!attachmentMenuOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!attachmentMenuRef.current?.contains(event.target as Node)) {
                setAttachmentMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [attachmentMenuOpen]);

    useEffect(() => {
        if (!audienceMenuOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!audiencePopoverRef.current?.contains(event.target as Node)) {
                setAudienceMenuOpen(false);
                setAudienceSearch('');
                setActiveGroupMembersId(null);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAudienceMenuOpen(false);
                setAudienceSearch('');
                setActiveGroupMembersId(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [audienceMenuOpen]);

    useEffect(() => {
        if (!addCategoryOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!addCategoryModalRef.current?.contains(event.target as Node)) {
                setAddCategoryOpen(false);
                setNewCategoryName('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [addCategoryOpen]);

    useEffect(() => {
        if (!ctaMenuOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!ctaMenuRef.current?.contains(event.target as Node)) {
                setCtaMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [ctaMenuOpen]);

    useEffect(() => {
        if (!ctaLinkMenuOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (!ctaLinkMenuRef.current?.contains(event.target as Node)) {
                setCtaLinkMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [ctaLinkMenuOpen]);

    const handleInsertLink = () => {
        const displayText = linkDisplayText.trim();
        const url = linkUrl.trim();

        if (!displayText || !url) return;

        setAttachments((prev) => [...prev, { type: 'link', title: displayText, url }]);
        setAddLinkOpen(false);
        setLinkDisplayText('');
        setLinkUrl('');
    };

    const handleSaveCta = () => {
        const trimmedLabel = ctaLabel.trim();
        if (!trimmedLabel) return;
        setAddCtaModalOpen(false);
        setCtaMenuOpen(false);
    };

    const handleSaveCtaLink = () => {
        const trimmedLink = ctaLink.trim();
        if (!trimmedLink) return;
        setAddCtaLinkModalOpen(false);
        setCtaLinkMenuOpen(false);
    };

    const handleAddCategory = () => {
        const trimmedName = newCategoryName.trim();
        if (!trimmedName || !newCategoryIcon) return;

        // Generate a slug from the category name
        const categorySlug = trimmedName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

        // Add the new category to the list
        setCategories((prev) => [...prev, categorySlug]);

        // Add the label for the new category
        setCustomCategoryLabels((prev) => ({
            ...prev,
            [categorySlug]: trimmedName,
        }));

        // Close the add category modal
        setAddCategoryOpen(false);
        setNewCategoryName('');
        setNewCategoryIcon(null);
        setCategoryMenuOpen(false);

        // Show success message using CustomToast
        setSuccessToastTitle('Category Added');
        setSuccessToastMessage('Your new category has been successfully created and added to the list.');
        setSuccessToastIconType('check');
        setShowSuccessToast(true);
    };

    const handleSubmit = () => {
        if (!title.trim() || !content.trim() || !publishDate || !selectedCategory) return;

        onSubmit?.({
            title: title.trim(),
            category: selectedCategory as PostCategory,
            content: content.trim(),
            publishDate,
            ctaLabel: ctaLabel.trim() || undefined,
            ctaLink: ctaLink.trim() || undefined,
            attachments: attachments.length > 0 ? attachments : undefined,
            allowReactions,
            showOnDashboard,
            sendEmailNotification,
            audience: {
                allStaff: selectedAllStaff,
                individuals: selectedIndividuals.length > 0 ? selectedIndividuals : undefined,
                groups: selectedGroups.length > 0 ? selectedGroups : undefined,
            },
        });

        // Reset form
        setTitle('');
        setContent('');
        setSelectedCategory(undefined);
        setPublishDate('');
        setCtaLabel('');
        setCtaLink('');
        setAttachments([]);
        setAllowReactions(false);
        setShowOnDashboard(true);
        setSendEmailNotification(true);
        setSelectedAllStaff(true);
        setSelectedIndividuals([]);
        setSelectedGroups([]);
        onClose();

        // Show success toast after drawer closes
        setTimeout(() => {
            setSuccessToastTitle('Post Published');
            setSuccessToastMessage('Your announcement is now live and visible to the selected audience.');
            setSuccessToastIconType('check');
            setShowSuccessToast(true);
        }, 100);
    };

    const handleSaveDraft = () => {
        if (!selectedCategory) return;

        onSaveDraft?.({
            title: title.trim(),
            category: selectedCategory as PostCategory,
            content: content.trim(),
            publishDate: publishDate || undefined,
            ctaLabel: ctaLabel.trim() || undefined,
            ctaLink: ctaLink.trim() || undefined,
            attachments: attachments.length > 0 ? attachments : undefined,
            allowReactions,
            showOnDashboard,
            sendEmailNotification,
            audience: {
                allStaff: selectedAllStaff,
                individuals: selectedIndividuals.length > 0 ? selectedIndividuals : undefined,
                groups: selectedGroups.length > 0 ? selectedGroups : undefined,
            },
        });

        onClose();

        // Show success toast after drawer closes
        setTimeout(() => {
            setSuccessToastTitle('Draft Saved');
            setSuccessToastMessage('Your progress has been saved. You can continue editing anytime.');
            setSuccessToastIconType('save');
            setShowSuccessToast(true);
        }, 100);
    };

    const closeDrawer = () => {
        setCategoryMenuOpen(false);
        setAddCategoryOpen(false);
        setAttachmentMenuOpen(false);
        setAddLinkOpen(false);
        setAudienceMenuOpen(false);
        setLinkDisplayText('');
        setLinkUrl('');
        setAudienceSearch('');
        setActiveGroupMembersId(null);
        setNewCategoryName('');
        setNewCategoryIcon(null);
        setCtaMenuOpen(false);
        setCtaLinkMenuOpen(false);
        setAddCtaModalOpen(false);
        setAddCtaLinkModalOpen(false);
        onClose();
    };

    const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; id: string }> = ({
        checked,
        onChange,
        id,
    }) => {
        return (
            <button
                type="button"
                id={id}
                onClick={() => onChange(!checked)}
                className={cn(
                    'relative w-10 h-6 rounded-full transition-colors duration-300 cursor-pointer',
                    checked ? 'bg-[#008080]' : 'bg-gray-300'
                )}
            >
                <span
                    className={cn(
                        'absolute top-1/2 -translate-y-1/2 left-0 w-3 h-3 bg-white rounded-full transition-transform duration-300',
                        checked ? 'translate-x-5' : 'translate-x-1'
                    )}
                />
            </button>
        );
    };

    return (
        <>
            {/* Success Toast - Render outside drawer so it shows even when drawer is closed */}
            <CustomToast
                title={successToastTitle}
                message={successToastMessage}
                show={showSuccessToast}
                onClose={() => setShowSuccessToast(false)}
                iconType={successToastIconType}
            />

            <div
                className={`fixed inset-0 z-40 flex justify-end transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                <div className="absolute inset-0 bg-[#0F172A]/40 cursor-pointer" onClick={closeDrawer} />
                <aside
                    className={`relative w-full max-w-[641px] bg-[#1C2745] text-white shadow-[5px] border-t-[6px] border-t-[#232725] flex flex-col mt-16 h-[calc(100%-64px)] transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'
                        }`}
                >
                    <header className="px-[15px] py-6 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="border-2 border-[#DE4A2C] rounded-full h-5 w-px ml-[17px]"></div>
                            <h2 className="text-lg font-semibold text-white">Create Post</h2>
                        </div>
                        <button
                            type="button"
                            onClick={closeDrawer}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white text-black hover:bg-[#F3F4F6] transition cursor-pointer"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4 stroke-3" />
                        </button>
                    </header>

                    <div className="flex-1 overflow-y-auto px-[38px] py-9 bg-white m-[15px] mt-0 rounded-[5px]">
                        {/* Audience */}
                        <div className="flex items-center justify-between mb-6">
                            <label className="text-[15px] font-semibold text-black">Audience</label>
                            <div className="relative" ref={audiencePopoverRef}>
                                <button
                                    type="button"
                                    onClick={() => setAudienceMenuOpen((prev) => !prev)}
                                    className={`w-[419px] flex items-center justify-between gap-3 rounded-[5px] border px-[7px] py-1 text-left text-sm transition focus:outline-none cursor-pointer border-[#E6E6E6] min-h-[38px]`}
                                    aria-haspopup="dialog"
                                    aria-expanded={audienceMenuOpen}
                                >
                                    <div className="flex flex-wrap items-center gap-2 flex-1">
                                        {Array.isArray(selectedAudienceSummary) ? (
                                            selectedAudienceSummary.map((label, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-flex items-center gap-1 rounded-[3px] border border-[#E6E6E6] px-[5px] py-[3px] text-xs font-semibold text-black bg-white"
                                                >
                                                    <div className="flex items-center justify-center rounded-full border-[1.5px] border-[#E6E6E6] w-6 h-6">
                                                        <svg width="13" height="16" viewBox="0 0 13 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <path
                                                                d="M9.53308 5.71694H13V6.25728C12.0161 6.41815 11.7643 6.65326 11.3653 7.96494C11.0322 8.93426 10.1684 11.6484 8.91716 16H8.13468C7.31734 13.6613 6.55036 11.4174 5.70203 9.02501H5.66716C4.88468 11.4174 4.1177 13.7355 3.40107 16H2.61859C2.16538 14.4161 1.03427 10.5512 0 6.97499V0C0.499702 1.83552 3.19964 11.075 3.71484 12.7992H3.7497C4.46633 10.6089 5.21394 8.21655 5.91508 5.80768H6.63171C7.48391 8.17943 8.31675 10.5883 9.14958 12.8528H9.18445C9.78099 10.9142 10.3814 8.45166 10.5828 7.56896C10.7998 6.65326 10.7339 6.38515 9.53308 6.25728V5.71694Z"
                                                                fill="#DE4A2C"
                                                            />
                                                        </svg>
                                                    </div>
                                                    {label}
                                                </span>
                                            ))
                                        ) : (
                                            <span
                                                className={`text-sm ${selectedAudienceNames.length > 0 ? 'text-[#111827]' : 'text-[#535352]'
                                                    }`}
                                            >
                                                {selectedAudienceSummary}
                                            </span>
                                        )}
                                    </div>
                                </button>

                                {audienceMenuOpen && (
                                    <div className="absolute right-0 z-50 mt-2 w-full rounded-[5px] border border-[#E6E6E6] bg-white shadow-lg">
                                        <div className="px-2.5 pt-4">
                                            <div className="flex flex-wrap gap-2">
                                                {audienceSegments.map((segment) => {
                                                    const isActive = activeAudienceSegment === segment.id;
                                                    return (
                                                        <button
                                                            key={segment.id}
                                                            type="button"
                                                            onClick={() => handleAudienceSegmentChange(segment.id)}
                                                            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${isActive ? 'bg-[#1E88E5] text-white' : 'bg-[#232725] text-white'
                                                                }`}
                                                        >
                                                            {segment.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="mt-[13px] mx-2.5">
                                            {activeAudienceSegment === 'all' ? (
                                                <div className="mb-[13px] aspect-square rounded-[5px] border border-[#E6E6E6] flex flex-col items-center justify-center gap-5 p-4">
                                                    <img src={BuildingIcon} className="w-[102px] h-[92px]" alt="All Staff" />
                                                    <p className="text-[#535352] text-sm font-medium text-center">
                                                        This post will be shared with all Westford staff.
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="relative">
                                                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
                                                        <input
                                                            type="search"
                                                            value={audienceSearch}
                                                            onChange={(event) => setAudienceSearch(event.target.value)}
                                                            placeholder={audienceSearchPlaceholder}
                                                            className="w-full rounded-[5px] border border-[#E2E8F0] bg-[#232725] py-3 pl-11 pr-4 text-sm text-white font-medium placeholder:text-white outline-none"
                                                        />
                                                    </div>

                                                    <div className="mt-3 px-2.5 pb-4 max-h-[300px] overflow-y-auto">
                                                        {activeAudienceSegment === 'individual-users' ? (
                                                            filteredIndividuals.length === 0 ? (
                                                                <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                                                                    No matches found. Try a different search term.
                                                                </div>
                                                            ) : (
                                                                <div>
                                                                    {filteredIndividuals.map((user) => {
                                                                        const isSelected = selectedIndividuals.includes(user.id);
                                                                        return (
                                                                            <button
                                                                                key={user.id}
                                                                                type="button"
                                                                                onClick={() => toggleIndividualSelection(user.id)}
                                                                                className={`flex w-full items-center gap-4 border-b border-[#E6E6E6] p-2.5 text-left transition cursor-pointer ${isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                                                                    }`}
                                                                            >
                                                                                <img
                                                                                    src={AvatarPlaceholder}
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
                                                                    const isSelected = selectedGroups.includes(group.id);
                                                                    const memberCountLabel = `${group.members.length} ${group.members.length === 1 ? 'Member' : 'Members'}`;
                                                                    const showMembers = activeGroupMembersId === group.id;

                                                                    return (
                                                                        <div key={group.id} className="relative">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => toggleGroupSelection(group.id)}
                                                                                className={`flex w-full items-center gap-4 border-b border-[#E6E6E6] p-2.5 text-left transition cursor-pointer ${isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                                                                    }`}
                                                                            >
                                                                                <img
                                                                                    src={AvatarPlaceholder}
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
                                                                                                setActiveGroupMembersId((prev) => (prev === group.id ? null : group.id));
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
                                                                                            <div
                                                                                                key={member.id}
                                                                                                className="flex items-center gap-3 border-b border-b-[#E6E6E6] py-2.5"
                                                                                            >
                                                                                                <img
                                                                                                    src={AvatarPlaceholder}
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
                                )}
                            </div>
                        </div>

                        {/* Category */}
                        <div className="flex items-start justify-between mb-6">
                            <label className="text-[15px] font-semibold text-black mt-3">
                                Category<span className="text-red-500">*</span>
                            </label>
                            <div ref={categoryDropdownRef} className="relative w-[419px]">
                                <button
                                    type="button"
                                    onClick={() => setCategoryMenuOpen((prev) => !prev)}
                                    className="w-full inline-flex items-center justify-between rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] cursor-pointer"
                                >
                                    <span className={selectedCategoryLabel ? 'text-[#111827]' : 'text-[#535352]'}>
                                        {selectedCategoryLabel || 'Select category (e.g. HR Update)'}
                                    </span>
                                    <ChevronDown className="w-4 h-4 text-[#475467]" />
                                </button>

                                {categoryMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-full rounded-md border border-[#E2E8F0] bg-white shadow-lg z-10">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCategoryMenuOpen(false);
                                                setAddCategoryOpen(true);
                                            }}
                                            className="cursor-pointer w-full flex items-center gap-2 px-5 py-3 text-sm font-semibold text-black hover:bg-[#EFF6FF] border-b border-[#E6E6E6]"
                                        >
                                            <Plus className="w-4 h-4 text-[#1E88E5] stroke-3" />
                                            Add New Category
                                        </button>
                                        <div className="max-h-48 overflow-y-auto">
                                            {categories.map((category) => {
                                                return (
                                                    <button
                                                        key={category}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedCategory(category);
                                                            setCategoryMenuOpen(false);
                                                        }}
                                                        className={`cursor-pointer w-full text-left px-5 py-3 text-sm font-semibold hover:bg-[#F1F5F9] border-b border-[#E6E6E6] ${selectedCategory && category === selectedCategory
                                                            ? 'bg-[#EFF6FF] text-[#1C64F2]'
                                                            : 'text-[#111827]'
                                                            }`}
                                                    >
                                                        {categoryLabels[category] || customCategoryLabels[category] || category}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Publish Date */}
                        <div className="flex items-start justify-between mb-6">
                            <label className="text-[15px] font-semibold text-black mt-3">
                                Publish Date<span className="text-red-500">*</span>
                            </label>
                            <div ref={datePickerInputRef} className="relative w-[419px]">
                                <button
                                    type="button"
                                    className="w-fit relative rounded-[5px] border border-[#E6E6E6] px-4 py-3 pr-10 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 text-left flex items-center justify-between"
                                >
                                    <span className={publishDate ? 'text-[#111827]' : 'text-[#535352]'}>
                                        {publishDate ? formatDateTimeForDisplay(publishDate) : '07 Apr, 09:30 AM'}
                                    </span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none"
                                        onClick={() => setDatePickerOpen((prev) => !prev)}
                                        className='absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer'
                                    >
                                        <path d="M4.10156 8.09961H5.90156V9.89961H4.10156V8.09961ZM4.10156 11.6996H5.90156V13.4996H4.10156V11.6996ZM7.70156 8.09961H9.50156V9.89961H7.70156V8.09961ZM7.70156 11.6996H9.50156V13.4996H7.70156V11.6996ZM11.3016 8.09961H13.1016V9.89961H11.3016V8.09961ZM11.3016 11.6996H13.1016V13.4996H11.3016V11.6996Z" fill="#008080" />
                                        <path d="M2.3 18H14.9C15.8927 18 16.7 17.1927 16.7 16.2V3.6C16.7 2.6073 15.8927 1.8 14.9 1.8H13.1V0H11.3V1.8H5.9V0H4.1V1.8H2.3C1.3073 1.8 0.5 2.6073 0.5 3.6V16.2C0.5 17.1927 1.3073 18 2.3 18ZM14.9 5.4L14.9009 16.2H2.3V5.4H14.9Z" fill="#008080" />
                                    </svg>
                                </button>

                                {datePickerOpen && (
                                    <div
                                        ref={datePickerRef}
                                        className="absolute right-0 mt-2 w-[341px] bg-[#232725] rounded-[10px] shadow-[0px_2px_4px_0px_rgba(0,0,0,0.1)] z-50 p-4"
                                    >
                                        {/* Calendar Header */}
                                        <div className="flex items-center justify-between mb-4">
                                            <button
                                                type="button"
                                                onClick={handlePreviousMonth}
                                                className="p-1 hover:bg-white/10 rounded cursor-pointer"
                                            >
                                                <ChevronLeft className="w-5 h-5 text-white" />
                                            </button>
                                            <h3 className="text-[14px] font-semibold text-white">
                                                {monthNames[currentMonth]}, {currentYear}
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={handleNextMonth}
                                                className="p-1 hover:bg-white/10 rounded cursor-pointer"
                                            >
                                                <ChevronRight className="w-5 h-5 text-white" />
                                            </button>
                                        </div>

                                        {/* Days of Week */}
                                        <div className="grid grid-cols-7 gap-1 mb-2">
                                            {dayNames.map((day) => (
                                                <div key={day} className="text-center text-[12px] font-semibold text-white py-1">
                                                    {day}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Calendar Grid */}
                                        <div className="grid grid-cols-7 gap-1 mb-4">
                                            {Array.from({ length: getFirstDayOfMonth(currentMonth, currentYear) }).map((_, idx) => (
                                                <div key={`empty-${idx}`} className="h-8" />
                                            ))}
                                            {Array.from({ length: getDaysInMonth(currentMonth, currentYear) }).map((_, idx) => {
                                                const day = idx + 1;
                                                const isSelected =
                                                    selectedDate.getDate() === day &&
                                                    selectedDate.getMonth() === currentMonth &&
                                                    selectedDate.getFullYear() === currentYear;
                                                return (
                                                    <button
                                                        key={day}
                                                        type="button"
                                                        onClick={() => handleDateSelect(day)}
                                                        className={`h-8 text-[12px] font-medium text-white rounded cursor-pointer hover:bg-white/10 ${isSelected ? 'bg-[#008080]' : ''
                                                            }`}
                                                    >
                                                        {day}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Divider */}
                                        <div className="h-px bg-[#535352] mb-4" />

                                        {/* Time Picker */}
                                        <div className="flex items-center gap-3 mb-4">
                                            <Clock className="w-5 h-5 text-white" />
                                            <div className="flex items-center gap-2 border border-[#535352] rounded-[5px] px-[10px] py-[5px]">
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
                                                <div className="flex flex-col gap-0.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (minuteFocused) {
                                                                handleTimeChange('minute', 1);
                                                            } else {
                                                                handleTimeChange('hour', 1);
                                                            }
                                                        }}
                                                        className="text-white hover:bg-white/10 rounded"
                                                        aria-label="Increase"
                                                    >
                                                        <ChevronUp className="w-3 h-3" />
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
                                                        className="text-white hover:bg-white/10 rounded"
                                                        aria-label="Decrease"
                                                    >
                                                        <ChevronDown className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex gap-[5px] border border-[#535352] rounded-[5px] p-[5px]">
                                                <button
                                                    type="button"
                                                    onClick={() => setIsAM(true)}
                                                    className={`px-2 py-1 rounded-[2px] text-[14px] font-medium transition ${isAM ? 'bg-[#008080] text-white' : 'text-white'
                                                        }`}
                                                >
                                                    AM
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsAM(false)}
                                                    className={`px-2 py-1 rounded-[2px] text-[14px] font-medium transition ${!isAM ? 'bg-[#008080] text-white' : 'text-white'
                                                        }`}
                                                >
                                                    PM
                                                </button>
                                            </div>
                                        </div>

                                        {/* Divider */}
                                        <div className="h-px bg-[#535352] mb-4" />

                                        {/* Action Buttons */}
                                        <div className="flex items-center justify-center gap-[10px]">
                                            <button
                                                type="button"
                                                onClick={handleCancelDateTime}
                                                className="border border-[#535352] rounded-[25px] px-[15px] py-[5px] text-[14px] font-medium text-white tracking-[0.7px] hover:bg-white/10 cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleSaveDateTime}
                                                className="bg-[#1677bc] rounded-[25px] px-[15px] py-[5px] text-[14px] font-medium text-white tracking-[0.7px] hover:bg-[#1266a3] cursor-pointer w-[80px]"
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Title */}
                        <div className="flex items-start justify-between mb-6">
                            <label className="text-[15px] font-semibold text-black mt-3">
                                Title<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Important LMS Update"
                                className="w-[419px] rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                            />
                        </div>

                        {/* Description */}
                        <div className="flex items-start justify-between mb-6">
                            <label className="text-[15px] font-semibold text-black mt-3">Description</label>
                            <textarea
                                rows={6}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Write the full update here..."
                                className="w-[419px] rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 resize-none"
                            />
                        </div>

                        {/* Attachments */}
                        <div className="flex items-start justify-between mb-6">
                            <label className="text-[15px] font-semibold text-black mt-3">Attachments</label>
                            <div ref={attachmentMenuRef} className="relative w-[419px]">
                                <button
                                    type="button"
                                    onClick={() => setAttachmentMenuOpen((prev) => !prev)}
                                    className="w-full inline-flex items-center gap-2 rounded-[5px] border border-[#E6E6E6] px-4 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F3F4F6] transition cursor-pointer"
                                >
                                    <Paperclip className="w-4 h-4" />
                                    Add Attachment(s)
                                </button>

                                {attachmentMenuOpen && (
                                    <div className="absolute left-0 mt-0.5 w-[200px] rounded-xl bg-[#232725] p-2.5 shadow-lg z-10">
                                        <button
                                            type="button"
                                            className="flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                                        >
                                            <div className="flex items-center justify-center w-5">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                    <path d="M14.419 5.47391C13.6342 3.34705 11.947 2 9.39853 2C6.15583 2 3.88701 4.45874 3.69203 7.66656C2.12862 8.17716 1 9.80578 1 11.6505C1 13.9087 2.73841 15.8163 4.79561 15.8163H6.42146C6.73211 15.8163 6.98423 15.5588 6.98423 15.2416C6.98423 14.9241 6.73211 14.6669 6.42146 14.6669H4.79561C3.34815 14.6669 2.1078 13.2857 2.1078 11.6505C2.1078 10.2055 3.09997 8.90182 4.34454 8.68344L4.85526 8.59351L4.80996 8.06682L4.80574 8.06021C4.80574 5.26098 6.6097 3.14963 9.39853 3.14963C11.6339 3.14963 12.8897 4.27427 13.4705 6.19252L13.5909 6.58819L13.9964 6.59709C16.0871 6.64192 17.92 8.374 17.92 10.5259C17.92 12.4843 16.649 14.667 14.7246 14.667H13.4387C13.128 14.667 12.8759 14.9244 12.8759 15.2416C12.8759 15.5591 13.128 15.8163 13.4387 15.8163L14.7204 15.8146C17.5343 15.7387 19 12.9938 19 10.5259C19 7.87321 16.9642 5.75353 14.419 5.47395L14.419 5.47391ZM10.4262 10.0529C10.4231 10.0494 10.4219 10.0465 10.4199 10.0437L10.2776 9.89166C10.1996 9.80747 10.0958 9.7658 9.99195 9.76638C9.8881 9.76552 9.78484 9.80747 9.70549 9.89164L9.56312 10.0436C9.56031 10.0465 9.55973 10.05 9.55721 10.0529L7.52588 12.3469C7.36859 12.5147 7.36859 12.7863 7.52588 12.9547L7.6677 13.0529C7.82501 13.2207 8.07993 13.1664 8.23695 12.9986L9.43483 11.6349V17.4253C9.43483 17.7425 9.68695 18 9.9976 18C10.3083 18 10.5604 17.7425 10.5604 17.4253V11.6404L11.7979 13.0345C11.9552 13.2023 12.2096 13.2566 12.3666 13.0888L12.5084 12.9906C12.6657 12.8222 12.6657 12.5506 12.5084 12.3828L10.4262 10.0529Z" fill="white" />
                                                </svg>
                                            </div>
                                            <span>Attach from Cloud</span>
                                        </button>
                                        <button
                                            type="button"
                                            className="flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                                        >
                                            <div className="flex items-center justify-center w-5">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                    <path d="M14 11V14H2V11H0V14C0 15.1 0.9 16 2 16H14C15.1 16 16 15.1 16 14V11H14ZM3 5L4.41 6.41L7 3.83V12H9V3.83L11.59 6.41L13 5L8 0L3 5Z" fill="white" />
                                                </svg>
                                            </div>
                                            <span>Upload File</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAttachmentMenuOpen(false);
                                                setAddLinkOpen(true);
                                            }}
                                            className="cursor-pointer flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition"
                                        >
                                            <div className="flex items-center justify-center w-5">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="8" height="16" viewBox="0 0 8 16" fill="none">
                                                    <path d="M5.14286 0C5.90062 0 6.62734 0.351189 7.16316 0.976311C7.69898 1.60143 8 2.44928 8 3.33333V11.3333C8 11.9462 7.89654 12.553 7.69552 13.1192C7.4945 13.6854 7.19986 14.1998 6.82843 14.6332C6.45699 15.0665 6.01604 15.4102 5.53073 15.6448C5.04543 15.8793 4.52529 16 4 16C3.47471 16 2.95457 15.8793 2.46927 15.6448C1.98396 15.4102 1.54301 15.0665 1.17157 14.6332C0.800139 14.1998 0.505501 13.6854 0.304482 13.1192C0.103463 12.553 -7.82739e-09 11.9462 0 11.3333V6H1.14286V11.3333C1.14286 12.2174 1.44388 13.0652 1.97969 13.6904C2.51551 14.3155 3.24224 14.6667 4 14.6667C4.75776 14.6667 5.48449 14.3155 6.02031 13.6904C6.55612 13.0652 6.85714 12.2174 6.85714 11.3333V3.33333C6.85714 3.07069 6.8128 2.81062 6.72665 2.56797C6.6405 2.32532 6.51423 2.10484 6.35504 1.91912C6.19585 1.7334 6.00687 1.58608 5.79889 1.48557C5.5909 1.38506 5.36798 1.33333 5.14286 1.33333C4.91773 1.33333 4.69482 1.38506 4.48683 1.48557C4.27884 1.58608 4.08986 1.7334 3.93067 1.91912C3.77149 2.10484 3.64521 2.32532 3.55906 2.56797C3.47291 2.81062 3.42857 3.07069 3.42857 3.33333V11.3333C3.42857 11.5101 3.48878 11.6797 3.59594 11.8047C3.7031 11.9298 3.84845 12 4 12C4.15155 12 4.2969 11.9298 4.40406 11.8047C4.51122 11.6797 4.57143 11.5101 4.57143 11.3333V4H5.71429V11.3333C5.71429 11.8638 5.53367 12.3725 5.21218 12.7475C4.89069 13.1226 4.45466 13.3333 4 13.3333C3.54534 13.3333 3.10931 13.1226 2.78782 12.7475C2.46633 12.3725 2.28571 11.8638 2.28571 11.3333V3.33333C2.28571 2.44928 2.58673 1.60143 3.12255 0.976311C3.65837 0.351189 4.3851 0 5.14286 0Z" fill="white" />
                                                </svg>
                                            </div>
                                            <span>Add Link</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {attachments.length > 0 && (
                            <div className="flex items-start justify-between mb-6">
                                <div></div>
                                <div className="w-[419px] space-y-2">
                                    {attachments.map((attachment, index) => (
                                        <div key={index} className="flex items-center gap-2 p-2 border border-[#E6E6E6] rounded-[5px]">
                                            <Paperclip className="w-4 h-4 text-[#535352]" />
                                            <span className="text-sm text-[#111827] flex-1">{attachment.title}</span>
                                            <button
                                                type="button"
                                                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                                                className="text-[#D93025] hover:text-[#C62828] cursor-pointer"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* CTA and CTA Link */}
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex gap-[20px] w-[558px]">
                                <div className="flex-1">
                                    <label className="text-[15px] font-semibold text-black mb-2 block">CTA</label>
                                    <div ref={ctaMenuRef} className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setCtaMenuOpen((prev) => !prev)}
                                            className="w-full inline-flex items-center gap-2 rounded-[5px] border border-[#E6E6E6] px-4 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F3F4F6] transition cursor-pointer"
                                        >
                                            <Link2 className="w-4 h-4" />
                                            {ctaLabel ? ctaLabel : 'Add CTA'}
                                        </button>

                                        {ctaMenuOpen && (
                                            <div className="absolute left-0 mt-0.5 w-[200px] rounded-xl bg-[#232725] p-2.5 shadow-lg z-10">
                                                <button
                                                    type="button"
                                                    className="flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                                                >
                                                    <div className="flex items-center justify-center w-5">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                            <path d="M14.419 5.47391C13.6342 3.34705 11.947 2 9.39853 2C6.15583 2 3.88701 4.45874 3.69203 7.66656C2.12862 8.17716 1 9.80578 1 11.6505C1 13.9087 2.73841 15.8163 4.79561 15.8163H6.42146C6.73211 15.8163 6.98423 15.5588 6.98423 15.2416C6.98423 14.9241 6.73211 14.6669 6.42146 14.6669H4.79561C3.34815 14.6669 2.1078 13.2857 2.1078 11.6505C2.1078 10.2055 3.09997 8.90182 4.34454 8.68344L4.85526 8.59351L4.80996 8.06682L4.80574 8.06021C4.80574 5.26098 6.6097 3.14963 9.39853 3.14963C11.6339 3.14963 12.8897 4.27427 13.4705 6.19252L13.5909 6.58819L13.9964 6.59709C16.0871 6.64192 17.92 8.374 17.92 10.5259C17.92 12.4843 16.649 14.667 14.7246 14.667H13.4387C13.128 14.667 12.8759 14.9244 12.8759 15.2416C12.8759 15.5591 13.128 15.8163 13.4387 15.8163L14.7204 15.8146C17.5343 15.7387 19 12.9938 19 10.5259C19 7.87321 16.9642 5.75353 14.419 5.47395L14.419 5.47391ZM10.4262 10.0529C10.4231 10.0494 10.4219 10.0465 10.4199 10.0437L10.2776 9.89166C10.1996 9.80747 10.0958 9.7658 9.99195 9.76638C9.8881 9.76552 9.78484 9.80747 9.70549 9.89164L9.56312 10.0436C9.56031 10.0465 9.55973 10.05 9.55721 10.0529L7.52588 12.3469C7.36859 12.5147 7.36859 12.7863 7.52588 12.9547L7.6677 13.0529C7.82501 13.2207 8.07993 13.1664 8.23695 12.9986L9.43483 11.6349V17.4253C9.43483 17.7425 9.68695 18 9.9976 18C10.3083 18 10.5604 17.7425 10.5604 17.4253V11.6404L11.7979 13.0345C11.9552 13.2023 12.2096 13.2566 12.3666 13.0888L12.5084 12.9906C12.6657 12.8222 12.6657 12.5506 12.5084 12.3828L10.4262 10.0529Z" fill="white" />
                                                        </svg>
                                                    </div>
                                                    <span>Attach from Cloud</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                                                >
                                                    <div className="flex items-center justify-center w-5">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                            <path d="M14 11V14H2V11H0V14C0 15.1 0.9 16 2 16H14C15.1 16 16 15.1 16 14V11H14ZM3 5L4.41 6.41L7 3.83V12H9V3.83L11.59 6.41L13 5L8 0L3 5Z" fill="white" />
                                                        </svg>
                                                    </div>
                                                    <span>Upload File</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCtaMenuOpen(false);
                                                        setAddCtaModalOpen(true);
                                                    }}
                                                    className="cursor-pointer flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition"
                                                >
                                                    <div className="flex items-center justify-center w-5">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="16" viewBox="0 0 8 16" fill="none">
                                                            <path d="M5.14286 0C5.90062 0 6.62734 0.351189 7.16316 0.976311C7.69898 1.60143 8 2.44928 8 3.33333V11.3333C8 11.9462 7.89654 12.553 7.69552 13.1192C7.4945 13.6854 7.19986 14.1998 6.82843 14.6332C6.45699 15.0665 6.01604 15.4102 5.53073 15.6448C5.04543 15.8793 4.52529 16 4 16C3.47471 16 2.95457 15.8793 2.46927 15.6448C1.98396 15.4102 1.54301 15.0665 1.17157 14.6332C0.800139 14.1998 0.505501 13.6854 0.304482 13.1192C0.103463 12.553 -7.82739e-09 11.9462 0 11.3333V6H1.14286V11.3333C1.14286 12.2174 1.44388 13.0652 1.97969 13.6904C2.51551 14.3155 3.24224 14.6667 4 14.6667C4.75776 14.6667 5.48449 14.3155 6.02031 13.6904C6.55612 13.0652 6.85714 12.2174 6.85714 11.3333V3.33333C6.85714 3.07069 6.8128 2.81062 6.72665 2.56797C6.6405 2.32532 6.51423 2.10484 6.35504 1.91912C6.19585 1.7334 6.00687 1.58608 5.79889 1.48557C5.5909 1.38506 5.36798 1.33333 5.14286 1.33333C4.91773 1.33333 4.69482 1.38506 4.48683 1.48557C4.27884 1.58608 4.08986 1.7334 3.93067 1.91912C3.77149 2.10484 3.64521 2.32532 3.55906 2.56797C3.47291 2.81062 3.42857 3.07069 3.42857 3.33333V11.3333C3.42857 11.5101 3.48878 11.6797 3.59594 11.8047C3.7031 11.9298 3.84845 12 4 12C4.15155 12 4.2969 11.9298 4.40406 11.8047C4.51122 11.6797 4.57143 11.5101 4.57143 11.3333V4H5.71429V11.3333C5.71429 11.8638 5.53367 12.3725 5.21218 12.7475C4.89069 13.1226 4.45466 13.3333 4 13.3333C3.54534 13.3333 3.10931 13.1226 2.78782 12.7475C2.46633 12.3725 2.28571 11.8638 2.28571 11.3333V3.33333C2.28571 2.44928 2.58673 1.60143 3.12255 0.976311C3.65837 0.351189 4.3851 0 5.14286 0Z" fill="white" />
                                                        </svg>
                                                    </div>
                                                    <span>Add Link</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <label className="text-[15px] font-semibold text-black mb-2 block">CTA Link</label>
                                    <div ref={ctaLinkMenuRef} className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setCtaLinkMenuOpen((prev) => !prev)}
                                            className="w-full inline-flex items-center gap-2 rounded-[5px] border border-[#E6E6E6] px-4 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F3F4F6] transition cursor-pointer"
                                        >
                                            <Link2 className="w-4 h-4" />
                                            {ctaLink ? 'Link Added' : 'Add CTA Link'}
                                        </button>

                                        {ctaLinkMenuOpen && (
                                            <div className="absolute left-0 mt-0.5 w-[200px] rounded-xl bg-[#232725] p-2.5 shadow-lg z-10">
                                                <button
                                                    type="button"
                                                    className="flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                                                >
                                                    <div className="flex items-center justify-center w-5">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                            <path d="M14.419 5.47391C13.6342 3.34705 11.947 2 9.39853 2C6.15583 2 3.88701 4.45874 3.69203 7.66656C2.12862 8.17716 1 9.80578 1 11.6505C1 13.9087 2.73841 15.8163 4.79561 15.8163H6.42146C6.73211 15.8163 6.98423 15.5588 6.98423 15.2416C6.98423 14.9241 6.73211 14.6669 6.42146 14.6669H4.79561C3.34815 14.6669 2.1078 13.2857 2.1078 11.6505C2.1078 10.2055 3.09997 8.90182 4.34454 8.68344L4.85526 8.59351L4.80996 8.06682L4.80574 8.06021C4.80574 5.26098 6.6097 3.14963 9.39853 3.14963C11.6339 3.14963 12.8897 4.27427 13.4705 6.19252L13.5909 6.58819L13.9964 6.59709C16.0871 6.64192 17.92 8.374 17.92 10.5259C17.92 12.4843 16.649 14.667 14.7246 14.667H13.4387C13.128 14.667 12.8759 14.9244 12.8759 15.2416C12.8759 15.5591 13.128 15.8163 13.4387 15.8163L14.7204 15.8146C17.5343 15.7387 19 12.9938 19 10.5259C19 7.87321 16.9642 5.75353 14.419 5.47395L14.419 5.47391ZM10.4262 10.0529C10.4231 10.0494 10.4219 10.0465 10.4199 10.0437L10.2776 9.89166C10.1996 9.80747 10.0958 9.7658 9.99195 9.76638C9.8881 9.76552 9.78484 9.80747 9.70549 9.89164L9.56312 10.0436C9.56031 10.0465 9.55973 10.05 9.55721 10.0529L7.52588 12.3469C7.36859 12.5147 7.36859 12.7863 7.52588 12.9547L7.6677 13.0529C7.82501 13.2207 8.07993 13.1664 8.23695 12.9986L9.43483 11.6349V17.4253C9.43483 17.7425 9.68695 18 9.9976 18C10.3083 18 10.5604 17.7425 10.5604 17.4253V11.6404L11.7979 13.0345C11.9552 13.2023 12.2096 13.2566 12.3666 13.0888L12.5084 12.9906C12.6657 12.8222 12.6657 12.5506 12.5084 12.3828L10.4262 10.0529Z" fill="white" />
                                                        </svg>
                                                    </div>
                                                    <span>Attach from Cloud</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                                                >
                                                    <div className="flex items-center justify-center w-5">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                            <path d="M14 11V14H2V11H0V14C0 15.1 0.9 16 2 16H14C15.1 16 16 15.1 16 14V11H14ZM3 5L4.41 6.41L7 3.83V12H9V3.83L11.59 6.41L13 5L8 0L3 5Z" fill="white" />
                                                        </svg>
                                                    </div>
                                                    <span>Upload File</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCtaLinkMenuOpen(false);
                                                        setAddCtaLinkModalOpen(true);
                                                    }}
                                                    className="cursor-pointer flex w-full items-center gap-2 p-2.5 text-left text-sm font-medium text-white hover:bg-white/10 transition"
                                                >
                                                    <div className="flex items-center justify-center w-5">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="16" viewBox="0 0 8 16" fill="none">
                                                            <path d="M5.14286 0C5.90062 0 6.62734 0.351189 7.16316 0.976311C7.69898 1.60143 8 2.44928 8 3.33333V11.3333C8 11.9462 7.89654 12.553 7.69552 13.1192C7.4945 13.6854 7.19986 14.1998 6.82843 14.6332C6.45699 15.0665 6.01604 15.4102 5.53073 15.6448C5.04543 15.8793 4.52529 16 4 16C3.47471 16 2.95457 15.8793 2.46927 15.6448C1.98396 15.4102 1.54301 15.0665 1.17157 14.6332C0.800139 14.1998 0.505501 13.6854 0.304482 13.1192C0.103463 12.553 -7.82739e-09 11.9462 0 11.3333V6H1.14286V11.3333C1.14286 12.2174 1.44388 13.0652 1.97969 13.6904C2.51551 14.3155 3.24224 14.6667 4 14.6667C4.75776 14.6667 5.48449 14.3155 6.02031 13.6904C6.55612 13.0652 6.85714 12.2174 6.85714 11.3333V3.33333C6.85714 3.07069 6.8128 2.81062 6.72665 2.56797C6.6405 2.32532 6.51423 2.10484 6.35504 1.91912C6.19585 1.7334 6.00687 1.58608 5.79889 1.48557C5.5909 1.38506 5.36798 1.33333 5.14286 1.33333C4.91773 1.33333 4.69482 1.38506 4.48683 1.48557C4.27884 1.58608 4.08986 1.7334 3.93067 1.91912C3.77149 2.10484 3.64521 2.32532 3.55906 2.56797C3.47291 2.81062 3.42857 3.07069 3.42857 3.33333V11.3333C3.42857 11.5101 3.48878 11.6797 3.59594 11.8047C3.7031 11.9298 3.84845 12 4 12C4.15155 12 4.2969 11.9298 4.40406 11.8047C4.51122 11.6797 4.57143 11.5101 4.57143 11.3333V4H5.71429V11.3333C5.71429 11.8638 5.53367 12.3725 5.21218 12.7475C4.89069 13.1226 4.45466 13.3333 4 13.3333C3.54534 13.3333 3.10931 13.1226 2.78782 12.7475C2.46633 12.3725 2.28571 11.8638 2.28571 11.3333V3.33333C2.28571 2.44928 2.58673 1.60143 3.12255 0.976311C3.65837 0.351189 4.3851 0 5.14286 0Z" fill="white" />
                                                        </svg>
                                                    </div>
                                                    <span>Add Link</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Allow Reactions & Greeting Field */}
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-5 mb-2">
                                    <label className="text-[15px] font-semibold text-black">
                                        Allow Reactions & Greeting Field
                                    </label>
                                    <ToggleSwitch checked={allowReactions} onChange={setAllowReactions} id="allow-reactions" />
                                </div>
                                <div className="flex items-center gap-2 ml-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
                                        <path d="M7.0005 0C8.85715 0 10.6378 0.737551 11.9506 2.0504C13.2634 3.36325 14.001 5.14385 14.001 7.0005C14.001 8.85715 13.2634 10.6378 11.9506 11.9506C10.6378 13.2634 8.85715 14.001 7.0005 14.001C5.14385 14.001 3.36325 13.2634 2.0504 11.9506C0.73755 10.6378 0 8.85715 0 7.0005C0 5.14385 0.73755 3.36325 2.0504 2.0504C3.36325 0.737551 5.14385 0 7.0005 0ZM8.0505 4.298C8.5705 4.298 8.9925 3.937 8.9925 3.402C8.9925 2.867 8.5695 2.506 8.0505 2.506C7.5305 2.506 7.1105 2.867 7.1105 3.402C7.1105 3.937 7.5305 4.298 8.0505 4.298ZM8.2335 9.925C8.2335 9.818 8.2705 9.54 8.2495 9.382L7.4275 10.328C7.2575 10.507 7.0445 10.631 6.9445 10.598C6.89913 10.5813 6.86121 10.549 6.83756 10.5068C6.81391 10.4646 6.80609 10.4154 6.8155 10.368L8.1855 6.04C8.2975 5.491 7.9895 4.99 7.3365 4.926C6.6475 4.926 5.6335 5.625 5.0165 6.512C5.0165 6.618 4.9965 6.882 5.0175 7.04L5.8385 6.093C6.0085 5.916 6.2065 5.791 6.3065 5.825C6.35577 5.84268 6.39614 5.87898 6.41895 5.92609C6.44176 5.97321 6.44519 6.02739 6.4285 6.077L5.0705 10.384C4.9135 10.888 5.2105 11.382 5.9305 11.494C6.9905 11.494 7.6165 10.812 8.2345 9.925H8.2335Z" fill="#1E88E5" />
                                    </svg>
                                    <p className="text-[12px] text-[#535352]">
                                        Enables Celebrate, Clap, and Heart reactions along with a greeting text box on the post.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Show on Dashboard Widget */}
                        <div className="flex items-center justify-start gap-5 mb-6">
                            <label className="text-[15px] font-semibold text-black">Show on Dashboard Widget</label>
                            <ToggleSwitch checked={showOnDashboard} onChange={setShowOnDashboard} id="show-dashboard" />
                        </div>

                        {/* Send as Email Notification */}
                        <div className="flex items-center justify-start gap-5 mb-6">
                            <label className="text-[15px] font-semibold text-black">Send as Email Notification</label>
                            <ToggleSwitch
                                checked={sendEmailNotification}
                                onChange={setSendEmailNotification}
                                id="send-email"
                            />
                        </div>

                        {/* Footer Buttons */}
                        <div className="flex items-center justify-between gap-5 mt-8 mb-4">
                            <button
                                type="button"
                                onClick={closeDrawer}
                                className="cursor-pointer inline-flex items-center justify-center rounded-full border border-[#CACACA] px-[25px] py-[10px] text-sm leading-normal font-semibold text-black hover:bg-[#F3F4F6] transition min-w-[130px]"
                            >
                                Cancel
                            </button>
                            <div className="flex items-center gap-5">
                                <button
                                    type="button"
                                    onClick={handleSaveDraft}
                                    className="cursor-pointer inline-flex items-center justify-center rounded-full bg-[#008080] px-[25px] py-[10px] text-sm leading-normal font-semibold text-white hover:opacity-90 transition min-w-[130px]"
                                >
                                    Save as Draft
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    className="cursor-pointer inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-[25px] py-[10px] text-sm leading-normal font-semibold text-white hover:bg-[#C62828] transition min-w-[130px]"
                                >
                                    Create
                                </button>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>

            {/* Add Link Modal */}
            {addLinkOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setAddLinkOpen(false)}>
                    <div className="relative w-full max-w-[420px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setAddLinkOpen(false)}
                            className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#232725] text-white transition hover:bg-[#1F2937] cursor-pointer"
                            aria-label="Close"
                        >
                            <X className="h-3 w-3 stroke-3" />
                        </button>
                        <div className="px-6 pt-5">
                            <h3 className="flex items-center gap-2 text-lg font-semibold text-[#111827]">
                                <Paperclip className="-rotate-45 stroke-[#9A9A9A] stroke-2" />
                                Add Link
                            </h3>
                        </div>
                        <div className="px-6 py-6 space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#111827] mb-1" htmlFor="attachment-link-text">
                                    Display Text
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="attachment-link-text"
                                    type="text"
                                    value={linkDisplayText}
                                    onChange={(e) => setLinkDisplayText(e.target.value)}
                                    placeholder="Give the link a name"
                                    className="w-full rounded-[5px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#111827] mb-1" htmlFor="attachment-link-url">
                                    URL
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="attachment-link-url"
                                    type="url"
                                    value={linkUrl}
                                    onChange={(e) => setLinkUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    className="w-full rounded-[5px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-3 px-10 pb-4">
                            <button
                                type="button"
                                onClick={() => setAddLinkOpen(false)}
                                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full border border-[#E2E8F0] px-6 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F8FAFC]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleInsertLink}
                                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#C62828] transition"
                            >
                                Insert
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add CTA Modal */}
            {addCtaModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setAddCtaModalOpen(false)}>
                    <div className="relative w-full max-w-[420px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setAddCtaModalOpen(false)}
                            className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#232725] text-white transition hover:bg-[#1F2937] cursor-pointer"
                            aria-label="Close"
                        >
                            <X className="h-3 w-3 stroke-3" />
                        </button>
                        <div className="px-6 pt-5">
                            <h3 className="flex items-center gap-2 text-lg font-semibold text-[#111827]">
                                <Link2 className="stroke-[#9A9A9A] stroke-2" />
                                {ctaLabel ? 'Edit CTA' : 'Add CTA'}
                            </h3>
                        </div>
                        <div className="px-6 py-6 space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#111827] mb-1" htmlFor="cta-label">
                                    CTA Label
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="cta-label"
                                    type="text"
                                    value={ctaLabel}
                                    onChange={(e) => setCtaLabel(e.target.value)}
                                    placeholder="Label the button"
                                    className="w-full rounded-[5px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-3 px-10 pb-4">
                            <button
                                type="button"
                                onClick={() => setAddCtaModalOpen(false)}
                                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full border border-[#E2E8F0] px-6 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F8FAFC]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveCta}
                                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#C62828] transition"
                            >
                                {ctaLabel ? 'Update' : 'Add'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add CTA Link Modal */}
            {addCtaLinkModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setAddCtaLinkModalOpen(false)}>
                    <div className="relative w-full max-w-[420px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setAddCtaLinkModalOpen(false)}
                            className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#232725] text-white transition hover:bg-[#1F2937] cursor-pointer"
                            aria-label="Close"
                        >
                            <X className="h-3 w-3 stroke-3" />
                        </button>
                        <div className="px-6 pt-5">
                            <h3 className="flex items-center gap-2 text-lg font-semibold text-[#111827]">
                                <Link2 className="stroke-[#9A9A9A] stroke-2" />
                                {ctaLink ? 'Edit CTA Link' : 'Add CTA Link'}
                            </h3>
                        </div>
                        <div className="px-6 py-6 space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#111827] mb-1" htmlFor="cta-link-url">
                                    URL
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="cta-link-url"
                                    type="url"
                                    value={ctaLink}
                                    onChange={(e) => setCtaLink(e.target.value)}
                                    placeholder="https://example.com"
                                    className="w-full rounded-[5px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-3 px-10 pb-4">
                            <button
                                type="button"
                                onClick={() => setAddCtaLinkModalOpen(false)}
                                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full border border-[#E2E8F0] px-6 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F8FAFC]"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveCtaLink}
                                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#C62828] transition"
                            >
                                {ctaLink ? 'Update' : 'Add'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Category Modal */}
            {addCategoryOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => setAddCategoryOpen(false)}>
                    <div ref={addCategoryModalRef} className="relative w-full max-w-[371px] rounded-[10px] bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-[25px] pt-[25px]">
                            <div className="flex items-center gap-[5px]">
                                <Plus className="w-6 h-6 text-[#1E88E5]" />
                                <h3 className="text-[18px] font-semibold text-black">Add New Category</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setAddCategoryOpen(false);
                                    setNewCategoryName('');
                                    setNewCategoryIcon(null);
                                }}
                                className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0] cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="px-[25px] pt-6 pb-6">
                            <div className="mb-[10px]">
                                <label className="block mb-[5px] text-[15px] font-semibold text-black" htmlFor="category-name">
                                    Category Name<span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="category-name"
                                    type="text"
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    placeholder="e.g., HR Updates, Policy Updates"
                                    className="w-full rounded-[5px] border border-[#E6E6E6] p-[10px] text-[15px] text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleAddCategory();
                                        }
                                    }}
                                />
                            </div>

                            <div>
                                <label className="block mb-[5px] text-[15px] font-semibold text-black" htmlFor="category-icon">
                                    Icon<span className="text-red-500">*</span>
                                </label>
                                <label
                                    htmlFor="category-icon"
                                    className="flex items-center gap-[10px] rounded-[5px] border border-solid border-[#E6E6E6] p-[10px] cursor-pointer"
                                >
                                    <div className="size-[20px] flex items-center justify-center">
                                        <Upload className="w-5 h-5 text-[#535352]" />
                                    </div>
                                    <span className="text-[14px] text-[#535352]">Upload File</span>
                                    <input
                                        id="category-icon"
                                        type="file"
                                        accept="image/*,.svg"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setNewCategoryIcon(file);
                                            }
                                        }}
                                    />
                                </label>
                                {newCategoryIcon && (
                                    <p className="mt-2 text-sm text-[#535352]">{newCategoryIcon.name}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center justify-center gap-[10px] px-[25px] pb-[25px]">
                            <button
                                type="button"
                                onClick={() => {
                                    setAddCategoryOpen(false);
                                    setNewCategoryName('');
                                    setNewCategoryIcon(null);
                                }}
                                className="inline-flex items-center justify-center rounded-[25px] border border-[#CACACA] px-[15px] py-[10px] w-[130px] text-[14px] font-semibold text-black hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleAddCategory}
                                className="inline-flex items-center justify-center rounded-[25px] bg-[#DE4A2C] px-[25px] py-[10px] w-[130px] text-[14px] font-semibold text-white hover:bg-[#C62828] transition cursor-pointer whitespace-nowrap"
                            >
                                Add Category
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </>
    );
};

export default CreatePostDrawer;
