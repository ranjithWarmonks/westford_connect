import { Plus } from 'lucide-react';
import React from 'react';
import { cn } from '../../lib/utils/cn';
import type { PostCategory } from './types';

import AllUpdatesIcon from '../../assets/icons/news-and-updates/All Updates.svg';
import GeneralIcon from '../../assets/icons/news-and-updates/General.svg';
import HRUpdateIcon from '../../assets/icons/news-and-updates/HR Updates.svg';
import PolicyUpdatesIcon from '../../assets/icons/news-and-updates/Policy Updates.svg';
import EventsActivitiesIcon from '../../assets/icons/news-and-updates/Events & Activities.svg';
import CEOMessagesIcon from '../../assets/icons/news-and-updates/CEO Messages.svg';
import StaffRecognitionIcon from '../../assets/icons/news-and-updates/Staff Recognition.svg';
import ITSystemUpdatesIcon from '../../assets/icons/news-and-updates/System Updates.svg';

interface CategorySidebarProps {
    activeCategory: PostCategory;
    onCategoryChange: (category: PostCategory) => void;
    onCreatePost: () => void;
}

const categories: {
    [key in PostCategory]: {
        label: string;
        icon: React.ReactNode;
    }
} = {
    all: {
        label: 'All Updates',
        icon: <img src={AllUpdatesIcon} alt="All" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    general: {
        label: 'General',
        icon: <img src={GeneralIcon} alt="General" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    'hr-update': {
        label: 'HR Update',
        icon: <img src={HRUpdateIcon} alt="HR Update" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    'policy-updates': {
        label: 'Policy Updates',
        icon: <img src={PolicyUpdatesIcon} alt="Policy Updates" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    'events-activities': {
        label: 'Events & Activities',
        icon: <img src={EventsActivitiesIcon} alt="Events & Activities" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    'ceo-messages': {
        label: "CEO's Messages",
        icon: <img src={CEOMessagesIcon} alt="CEO's Messages" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    'staff-recognition': {
        label: 'Staff Recognition',
        icon: <img src={StaffRecognitionIcon} alt="Staff Recognition" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
    'it-system-updates': {
        label: 'IT/System Updates',
        icon: <img src={ITSystemUpdatesIcon} alt="IT/System Updates" className="group-[.active]:invert group-[.active]:brightness-0" />
    },
};

const CategorySidebar: React.FC<CategorySidebarProps> = ({
    activeCategory,
    onCategoryChange,
    onCreatePost,
}) => {
    return (
        <aside className="w-[18%] flex flex-col bg-white">
            <div className="px-5 py-[26px]">
                <button
                    type="button"
                    onClick={onCreatePost}
                    className="w-full flex items-center justify-center gap-2.5 bg-[teal] hover:opacity-90 text-white font-semibold text-[14px] leading-normal px-[25px] py-[10px] rounded-[25px] transition cursor-pointer"
                >
                    <Plus className="w-5 h-5 stroke-3" />
                    <span>Create Post</span>
                </button>
            </div>

            <div className="h-px bg-[#E6E6E6]"></div>

            <div className="flex-1 overflow-y-auto p-5">
                <div className="flex flex-col gap-2.5">
                    {Object.entries(categories).map(([categoryKey, category]) => {
                        const isActive = activeCategory === categoryKey;
                        return (
                            <button
                                key={categoryKey}
                                type="button"
                                onClick={() => onCategoryChange(categoryKey as PostCategory)}
                                className={cn(
                                    'w-full flex items-center gap-2 px-[10px] py-[10px] rounded-[5px] text-sm font-semibold transition cursor-pointer mb-0',
                                    isActive
                                        ? 'bg-[#42484B] text-white group active'
                                        : 'bg-transparent text-black hover:bg-[#F5F5F5]'
                                )}
                            >
                                <span className="w-5 h-5">{category.icon}</span>
                                <span>{category.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
};

export default CategorySidebar;

