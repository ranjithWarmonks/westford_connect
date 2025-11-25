import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface MiniCalendarProps {
    selectedDate: Date;
    onSelectDate: (date: Date) => void;
}

const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const MiniCalendar: React.FC<MiniCalendarProps> = ({ selectedDate, onSelectDate }) => {
    const [visibleMonth, setVisibleMonth] = useState(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
    );

    useEffect(() => {
        setVisibleMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    }, [selectedDate]);

    const days = useMemo(() => {
        const startOfMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
        const endOfMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0);
        const startDay = startOfMonth.getDay();
        const totalDays = endOfMonth.getDate();
        const cells: Date[] = [];

        const totalCells = Math.ceil((startDay + totalDays) / 7) * 7;
        for (let i = 0; i < totalCells; i++) {
            const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), i - startDay + 1);
            cells.push(date);
        }

        return cells;
    }, [visibleMonth]);

    const isSameDay = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    const isCurrentMonth = (date: Date) =>
        date.getMonth() === visibleMonth.getMonth() && date.getFullYear() === visibleMonth.getFullYear();

    const monthLabel = visibleMonth.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
    });

    return (
        <div className="bg-white rounded-[10px] border border-[#e6e6e6] p-4 flex flex-col gap-4 shadow-[0_2px_4px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between">
                <p className="text-[18px] font-semibold text-black">{monthLabel.toUpperCase()}</p>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))
                        }
                        className="w-7 h-7 rounded-full hover:bg-[#E6E6E6] flex items-center justify-center cursor-pointer"
                        aria-label="Previous month"
                    >
                        <ChevronLeft className="w-4 h-4 text-[#535352]" />
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))
                        }
                        className="w-7 h-7 rounded-full hover:bg-[#E6E6E6] flex items-center justify-center cursor-pointer"
                        aria-label="Next month"
                    >
                        <ChevronRight className="w-4 h-4 text-[#535352]" />
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[12px] font-semibold text-[#535352]">
                {dayLabels.map((label) => (
                    <span key={label}>{label}</span>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[12px]">
                {days.map((date) => {
                    const isSelected = isSameDay(date, selectedDate);
                    return (
                        <button
                            key={date.toISOString()}
                            type="button"
                            onClick={() => onSelectDate(date)}
                            className={cn(
                                'h-8 w-8 mx-auto rounded-full flex items-center justify-center cursor-pointer transition-colors',
                                isSelected ? 'bg-[#1e88e5] text-white' : 'text-black hover:bg-[#E6E6E6]',
                                !isCurrentMonth(date) && 'text-[#9a9a9a]'
                            )}
                        >
                            {date.getDate()}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default MiniCalendar;




