import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface SortPopoverProps {
    isOpen: boolean;
    onClose: () => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    selectedSort: 'newest' | 'oldest' | 'title-az' | 'title-za';
    onSortChange: (sort: 'newest' | 'oldest' | 'title-az' | 'title-za') => void;
}

const SortPopover: React.FC<SortPopoverProps> = ({
    isOpen,
    onClose,
    triggerRef,
    selectedSort,
    onSortChange,
}) => {
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);

    const updateMenuPosition = () => {
        if (!triggerRef.current) return;

        const rect = triggerRef.current.getBoundingClientRect();
        const dropdownWidth = 218; // w-[218px]
        const triggerCenter = rect.left + rect.width / 2;
        let menuLeft = triggerCenter - dropdownWidth / 2;
        
        // Ensure menu stays within viewport bounds
        const padding = 10; // Padding from viewport edges
        const maxLeft = window.innerWidth - dropdownWidth - padding;
        const minLeft = padding;
        
        if (menuLeft < minLeft) {
            menuLeft = minLeft;
        } else if (menuLeft > maxLeft) {
            menuLeft = maxLeft;
        }
        
        setMenuPosition({
            top: rect.bottom + 8, // mt-2 = 8px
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

    const sortOptions: Array<{ value: 'newest' | 'oldest' | 'title-az' | 'title-za'; label: string }> = [
        { value: 'newest', label: 'Newest First' },
        { value: 'oldest', label: 'Oldest First' },
        { value: 'title-az', label: 'Title A–Z' },
        { value: 'title-za', label: 'Title Z–A' },
    ];

    const handleSortSelect = (sort: 'newest' | 'oldest' | 'title-az' | 'title-za') => {
        onSortChange(sort);
        onClose();
    };

    if (!isOpen || !menuPosition) return null;

    return createPortal(
        <div
            ref={menuRef}
            className="w-[218px] rounded-2xl border border-[#E4E7EC] bg-[#232725] shadow-lg z-50"
            style={{
                position: 'fixed',
                top: menuPosition.top,
                left: menuPosition.left,
            }}
        >
            <div className="p-[15px] pb-2.5 flex items-center justify-between">
                <span className="text-base font-semibold text-white">Sort By</span>
            </div>
            <hr className="border-white" />
            <div className="p-[15px] pt-1">
                {sortOptions.map((option) => {
                    const isActive = selectedSort === option.value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => handleSortSelect(option.value)}
                            className={cn(
                                'w-full flex items-center gap-2.5 py-2 text-sm text-left text-white hover:bg-[#3A3D3F] cursor-pointer'
                            )}
                        >
                            {isActive ? (
                                <Check className="w-5 h-5 rounded-full bg-[#0198F1] border text-white" />
                            ) : (
                                <span className="w-5 h-5 rounded-full bg-[#D9D9D9] border" />
                            )}
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>,
        document.body
    );
};

export default SortPopover;

