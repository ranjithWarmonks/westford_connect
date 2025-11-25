import { Plus } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Group from '../../../assets/icons/navigation/quick-links/group.svg';
import Notes from '../../../assets/icons/navigation/quick-links/notes.svg';
import Proposal from '../../../assets/icons/navigation/quick-links/proposal.svg';
import Reminder from '../../../assets/icons/navigation/quick-links/reminder.svg';
import Send from '../../../assets/icons/navigation/quick-links/send.svg';
import Task from '../../../assets/icons/navigation/quick-links/task.svg';
import { cn } from '../../../lib/utils/cn';
import Tooltip from '../../ui/Tooltip';

interface StatusOption {
  id: number;
  label: string;
  icon: React.ReactNode;
}

const StatusDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);

  const statusOptions: StatusOption[] = [
    {
      id: 1,
      label: 'Send Direct Message',
      icon: <img src={Send} alt="Send Direct Message" className='h-5 w-5' />
    },
    {
      id: 2,
      label: 'Create Group',
      icon: <img src={Group} alt="Create Group" className='h-5 w-5' />
    },
    {
      id: 3,
      label: 'Create Task',
      icon: <img src={Task} alt="Create Task" className='h-5 w-5' />
    },
    {
      id: 4,
      label: 'Set Reminder',
      icon: <img src={Reminder} alt="Set Reminder" className='h-5 w-5' />
    },
    {
      id: 5,
      label: 'Take Notes',
      icon: <img src={Notes} alt="Take Notes" className='h-5 w-5' />
    },
    {
      id: 6,
      label: 'Submit Proposal',
      icon: <img src={Proposal} alt="Submit Proposal" className='h-5 w-5' />
    },
  ];

  const updateMenuPosition = useCallback(() => {
    if (!triggerRef.current) {
      return;
    }

    const rect = triggerRef.current.getBoundingClientRect();
    const OFFSET_PX = 13;

    setMenuPosition({
      top: rect.bottom + OFFSET_PX,
      right: window.innerWidth - rect.right
    });
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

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
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }

      setIsOpen(false);
      setMenuPosition(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const toggleMenu = useCallback(() => {
    setIsOpen(prev => {
      const next = !prev;

      if (next) {
        updateMenuPosition();
      } else {
        setMenuPosition(null);
      }

      return next;
    });
  }, [updateMenuPosition]);

  return (
    <div className="flex items-center gap-4 relative">
      <Tooltip content="Quick Links" side="bottom" delay={100} disabled={isOpen}>
        <button
          ref={triggerRef}
          onClick={toggleMenu}
          className="cursor-pointer flex items-center bg-[#1C2745] rounded-full w-[38px] h-[38px]"
        >
          <Plus className="text-white mx-auto w-5 h-5" />
        </button>
      </Tooltip>

      {isOpen && menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className="p-2.5 w-[216px] rounded-[10px] bg-[#232725] shadow-lg overflow-hidden z-50"
            style={{
              position: 'fixed',
              top: menuPosition.top,
              right: menuPosition.right
            }}
          >
            {statusOptions.map((option) => (
              <button
                key={option.id}
                className={cn(
                  "cursor-pointer w-full flex items-center gap-3 p-2.5 text-sm font-medium text-white hover:bg-[#42484B] transition-colors"
                )}
              >
                {option.icon}
                <span>{option.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )
      }
    </div>
  );
};

export default StatusDropdown;
