import React from 'react';
import { cn } from '../../lib/utils/cn';

export type ReactionType = 'celebrate' | 'applaud' | 'support';

interface ReactionButtonProps {
    type: ReactionType;
    count: number;
    active?: boolean;
    onClick?: () => void;
    className?: string;
}

const reactionConfig: Record<ReactionType, { emoji: string; label: string }> = {
    celebrate: { emoji: '🎉', label: 'Celebrate' },
    applaud: { emoji: '👏', label: 'Applaud' },
    support: { emoji: '❤️', label: 'Support' },
};

const ReactionButton: React.FC<ReactionButtonProps> = ({
    type,
    count,
    active = false,
    onClick,
    className,
}) => {
    const config = reactionConfig[type];

    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'flex items-center justify-center w-[43px] h-[43px] bg-white border border-[#e6e6e6] border-solid rounded-[50px] transition-all cursor-pointer',
                active && 'bg-[#535352]',
                className
            )}
            aria-label={`${config.label} (${count})`}
            title={config.label}
        >
            <span className="text-[25px] leading-none">{config.emoji}</span>
        </button>
    );
};

export default ReactionButton;

