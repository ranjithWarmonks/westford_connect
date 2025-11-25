import React, { useRef, useState } from 'react';
import { MoreVertical, Clock, MessageCircle, Paperclip } from 'lucide-react';
import type { Meeting } from './types';
import PriorityBadge from './PriorityBadge';
import TaskMenuDropdown from './TaskMenuDropdown';
import teamsIcon from '../../assets/icons/navigation/teams.svg';

interface MeetingCardProps {
    meeting: Meeting;
    onEdit?: (meetingId: string) => void;
    onDelete?: (meetingId: string) => void;
}

const MeetingCard: React.FC<MeetingCardProps> = ({ meeting, onEdit, onDelete }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    const getAttachmentIcon = (type: string) => {
        switch (type) {
            case 'pdf':
                return <Paperclip className="w-3 h-3" />;
            case 'google-docs':
                return <Paperclip className="w-3 h-3" />;
            case 'google-slides':
                return <Paperclip className="w-3 h-3" />;
            default:
                return <Paperclip className="w-3 h-3" />;
        }
    };

    return (
        <div className="bg-white rounded-[5px] p-[10px] shadow-[0_2px_4px_rgba(0,0,0,0.10)] mb-[15px] relative border border-[#e6e6e6]">
            {/* Title */}
            <h3 className="text-[16px] font-semibold text-black leading-normal mb-[10px] pr-6">
                {meeting.title}
            </h3>

            {/* Description */}
            {meeting.description && (
                <div className="flex items-start gap-[4px] mb-[10px]">
                    <div className="w-3 h-3 mt-0.5 shrink-0">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0ZM6 10.8C5.33726 10.8 4.8 10.2627 4.8 9.6C4.8 8.93726 5.33726 8.4 6 8.4C6.66274 8.4 7.2 8.93726 7.2 9.6C7.2 10.2627 6.66274 10.8 6 10.8ZM7.2 6.6H5.4C5.17909 6.6 5 6.42091 5 6.2V2.4C5 2.17909 5.17909 2 5.4 2H7.2C7.42091 2 7.6 2.17909 7.6 2.4V6.2C7.6 6.42091 7.42091 6.6 7.2 6.6Z" fill="#535352" />
                        </svg>
                    </div>
                    <p className="text-[14px] font-normal text-[#535352] leading-normal flex-1">{meeting.description}</p>
                </div>
            )}

            {/* Attachments */}
            {meeting.attachments && meeting.attachments.length > 0 && (
                <div className="flex flex-col gap-[6px] mb-[10px]">
                    {meeting.attachments.map((attachment) => (
                        <div key={attachment.id} className="flex items-center gap-[4px] text-[14px] font-normal text-[#535352]">
                            {getAttachmentIcon(attachment.type)}
                            <span className="truncate">{attachment.name}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Location */}
            {meeting.location && (
                <div className="flex items-center gap-[4px] text-[14px] font-normal text-[#535352] mb-[10px]">
                    <span className="w-3 h-3 shrink-0">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 0C2.68629 0 0 2.68629 0 6C0 9.31371 2.68629 12 6 12C9.31371 12 12 9.31371 12 6C12 2.68629 9.31371 0 6 0ZM6 10.8C5.33726 10.8 4.8 10.2627 4.8 9.6C4.8 8.93726 5.33726 8.4 6 8.4C6.66274 8.4 7.2 8.93726 7.2 9.6C7.2 10.2627 6.66274 10.8 6 10.8ZM7.2 6.6H5.4C5.17909 6.6 5 6.42091 5 6.2V2.4C5 2.17909 5.17909 2 5.4 2H7.2C7.42091 2 7.6 2.17909 7.6 2.4V6.2C7.6 6.42091 7.42091 6.6 7.2 6.6Z" fill="#535352" />
                        </svg>
                    </span>
                    <span className="flex-1">{meeting.location}</span>
                </div>
            )}

            {/* Department */}
            {meeting.department && (
                <div className="flex items-center gap-[4px] text-[14px] font-normal text-[#535352] mb-[10px]">
                    <span className="w-3 h-3">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M3 0V3H0V12H3V9H9V12H12V3H9V0H3ZM3 3H9V6H3V3Z" fill="#535352" />
                        </svg>
                    </span>
                    <span className="text-[#1e88e5]">{meeting.department}</span>
                </div>
            )}

            {/* Footer with time, priority, teams, comments, attendees */}
            <div className="flex items-center gap-[10px] flex-wrap mt-[10px]">
                {/* Time */}
                <div className="flex items-center gap-[5px]">
                    <Clock className="w-5 h-5 text-[#535352]" />
                    <span className="text-[14px] font-normal text-[#535352]">{meeting.time}</span>
                </div>

                {/* Priority */}
                {meeting.priority && <PriorityBadge priority={meeting.priority} />}

                {/* Teams Link */}
                {meeting.teamsLink && (
                    <a
                        href={meeting.teamsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-5 h-5 flex items-center justify-center hover:opacity-80 transition-opacity"
                        aria-label="Microsoft Teams"
                    >
                        <img src={teamsIcon} alt="Teams" className="w-5 h-5" />
                    </a>
                )}

                {/* Attendees Count */}
                {meeting.attendees && meeting.attendees.length > 0 && (
                    <div className="flex items-center gap-[5px]">
                        <MessageCircle className="w-5 h-5 text-[#535352]" />
                        <span className="text-[14px] font-normal text-[#535352]">{meeting.attendees.length}</span>
                    </div>
                )}

                {/* Comments */}
                {meeting.commentCount !== undefined && meeting.commentCount > 0 && (
                    <div className="flex items-center gap-[5px]">
                        <Paperclip className="w-5 h-5 text-[#535352]" />
                        <span className="text-[14px] font-normal text-[#535352]">{meeting.commentCount}</span>
                    </div>
                )}
            </div>

            {/* Menu Button */}
            <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="absolute top-[10px] right-[10px] w-4 h-4 flex items-center justify-center cursor-pointer"
                aria-label="More options"
            >
                <MoreVertical className="w-4 h-4 text-black" />
            </button>

            {/* Menu Dropdown */}
            <TaskMenuDropdown
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                triggerRef={menuButtonRef}
                onEdit={() => {
                    setIsMenuOpen(false);
                    onEdit?.(meeting.id);
                }}
                onDelete={() => {
                    setIsMenuOpen(false);
                    onDelete?.(meeting.id);
                }}
            />
        </div>
    );
};

export default MeetingCard;

