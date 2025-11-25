import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import type { LectureFilterState } from './types';

interface LectureFilterProps {
    isOpen: boolean;
    onClose: () => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    onApply: (filters: LectureFilterState) => void;
    onReset: () => void;
}

const venues = ['DeMont', 'Sahara', 'Al Taawun', 'Online'];
const modules = ['Innovation, Entrepreneurship and the International Perspective (IEIP)', 'Engineering Management (SGA/UE/M)', 'Dissertation (AUI)'];
const batchCodes = ['IEIPRGRM2504A', 'SGAAUEM2504A', 'DISAUI2504A'];

const LectureFilter: React.FC<LectureFilterProps> = ({
    isOpen,
    onClose,
    triggerRef,
    onApply,
    onReset,
}) => {
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);

    const [venueExpanded, setVenueExpanded] = useState(true);
    const [moduleExpanded, setModuleExpanded] = useState(false);
    const [batchCodeExpanded, setBatchCodeExpanded] = useState(false);
    const [dateExpanded, setDateExpanded] = useState(false);

    const [selectedVenues, setSelectedVenues] = useState<string[]>([]);
    const [selectedModules, setSelectedModules] = useState<string[]>([]);
    const [selectedBatchCodes, setSelectedBatchCodes] = useState<string[]>([]);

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

    const toggleVenue = (venue: string) => {
        setSelectedVenues((prev) => {
            if (prev.includes(venue)) {
                return prev.filter((v) => v !== venue);
            }
            return [...prev, venue];
        });
    };

    const toggleModule = (module: string) => {
        setSelectedModules((prev) => {
            if (prev.includes(module)) {
                return prev.filter((value) => value !== module);
            }
            return [...prev, module];
        });
    };

    const toggleBatchCode = (batchCode: string) => {
        setSelectedBatchCodes((prev) => {
            if (prev.includes(batchCode)) {
                return prev.filter((value) => value !== batchCode);
            }
            return [...prev, batchCode];
        });
    };

    const handleApply = () => {
        const filters: LectureFilterState = {
            venue: selectedVenues.length > 0 ? selectedVenues : undefined,
            module: selectedModules.length > 0 ? selectedModules : undefined,
            batchCode: selectedBatchCodes.length > 0 ? selectedBatchCodes : undefined,
        };
        onApply(filters);
        onClose();
    };

    const handleReset = () => {
        setSelectedVenues([]);
        setSelectedModules([]);
        setSelectedBatchCodes([]);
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
                {/* Venue Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (venueExpanded) {
                            setVenueExpanded(false);
                        } else {
                            setVenueExpanded(true);
                            setModuleExpanded(false);
                            setBatchCodeExpanded(false);
                            setDateExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        venueExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Venue</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            venueExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Venue Content */}
                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out',
                        venueExpanded ? 'max-h-[300px] opacity-100 mb-[15px]' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="px-[10px] py-[15px] flex flex-col gap-[15px]">
                        {venues.map((venue) => {
                            const isSelected = selectedVenues.includes(venue);
                            return (
                                <button
                                    key={venue}
                                    type="button"
                                    onClick={() => toggleVenue(venue)}
                                    className="flex items-center gap-[6px] text-left"
                                >
                                    <div className={cn(
                                        'w-[17px] h-[17px] rounded-full border-2 shrink-0',
                                        isSelected ? 'bg-[#1e88e5] border-[#1e88e5]' : 'border-[#cacaca] bg-transparent'
                                    )}>
                                        {isSelected && (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <div className="w-[9px] h-[9px] rounded-full bg-white" />
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-[14px] font-semibold text-white">{venue}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Module Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (moduleExpanded) {
                            setModuleExpanded(false);
                        } else {
                            setModuleExpanded(true);
                            setVenueExpanded(false);
                            setBatchCodeExpanded(false);
                            setDateExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        moduleExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Module</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            moduleExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                {/* Module Section */}
                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out',
                        moduleExpanded ? 'max-h-[300px] opacity-100 mb-[15px]' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="px-[10px] py-[15px] flex flex-col gap-[15px]">
                        {modules.map((module) => {
                            const isSelected = selectedModules.includes(module);
                            return (
                                <button
                                    key={module}
                                    type="button"
                                    onClick={() => toggleModule(module)}
                                    className="flex items-center gap-[6px] text-left"
                                >
                                    <div
                                        className={cn(
                                            'w-[17px] h-[17px] rounded-full border-2 shrink-0',
                                            isSelected ? 'bg-[#1e88e5] border-[#1e88e5]' : 'border-[#cacaca] bg-transparent'
                                        )}
                                    >
                                        {isSelected && (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <div className="w-[9px] h-[9px] rounded-full bg-white" />
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-[14px] font-semibold text-white">{module}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Batch Code Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (batchCodeExpanded) {
                            setBatchCodeExpanded(false);
                        } else {
                            setBatchCodeExpanded(true);
                            setVenueExpanded(false);
                            setModuleExpanded(false);
                            setDateExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors mb-[15px]',
                        batchCodeExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Batch Code</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            batchCodeExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>

                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out',
                        batchCodeExpanded ? 'max-h-[300px] opacity-100 mb-[15px]' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="px-[10px] py-[15px] flex flex-col gap-[15px]">
                        {batchCodes.map((batchCode) => {
                            const isSelected = selectedBatchCodes.includes(batchCode);
                            return (
                                <button
                                    key={batchCode}
                                    type="button"
                                    onClick={() => toggleBatchCode(batchCode)}
                                    className="flex items-center gap-[6px] text-left"
                                >
                                    <div
                                        className={cn(
                                            'w-[17px] h-[17px] rounded-full border-2 shrink-0',
                                            isSelected ? 'bg-[#1e88e5] border-[#1e88e5]' : 'border-[#cacaca] bg-transparent'
                                        )}
                                    >
                                        {isSelected && (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <div className="w-[9px] h-[9px] rounded-full bg-white" />
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-[14px] font-semibold text-white">{batchCode}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Date Section */}
                <button
                    type="button"
                    onClick={() => {
                        if (dateExpanded) {
                            setDateExpanded(false);
                        } else {
                            setDateExpanded(true);
                            setVenueExpanded(false);
                            setModuleExpanded(false);
                            setBatchCodeExpanded(false);
                        }
                    }}
                    className={cn(
                        'w-full flex items-center justify-between px-[10px] py-0 cursor-pointer transition-colors',
                        dateExpanded ? 'bg-[#1e88e5]' : 'bg-transparent hover:bg-[#2F3432]'
                    )}
                >
                    <span className="text-[16px] font-semibold text-white">Date</span>
                    <ChevronUp
                        className={cn(
                            'w-6 h-6 text-white transition-transform duration-300',
                            dateExpanded ? 'rotate-0' : 'rotate-180'
                        )}
                    />
                </button>
                <div
                    className={cn(
                        'overflow-hidden transition-all duration-300 ease-in-out',
                        dateExpanded ? 'max-h-[120px] opacity-100 mt-[15px]' : 'max-h-0 opacity-0'
                    )}
                >
                    <div className="px-[10px] py-[15px] text-[14px] font-medium text-white">
                        Date range filtering coming soon.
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

export default LectureFilter;

