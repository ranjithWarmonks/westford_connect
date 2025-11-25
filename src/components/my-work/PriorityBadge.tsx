import React from 'react';
import { cn } from '../../lib/utils/cn';
import type { Priority } from './types';

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
  const styles = {
    high: 'bg-[#d93025]',
    medium: 'bg-[#ffb74d]',
    low: 'bg-green-600',
  };

  return (
    <div
      className={cn(
        'w-[20px] h-[20px] rounded-full flex items-center justify-center',
        styles[priority],
        className
      )}
      aria-label={`Priority: ${priority}`}
    />
  );
};

export default PriorityBadge;


