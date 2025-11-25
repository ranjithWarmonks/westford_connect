import React from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { Lecture } from './types';

interface ScheduleDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lecture: Lecture | null;
}

const ScheduleDetailsModal: React.FC<ScheduleDetailsModalProps> = ({ isOpen, onClose, lecture }) => {
  if (!isOpen || !lecture) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="relative bg-[#1c2745] rounded-[10px] w-[641px] max-h-[90vh] overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Border */}
        <div className="h-[6px] bg-[#232725] w-full" />

        {/* Header */}
        <div className="px-8 pt-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-[14px] h-px bg-white rotate-90" />
            <h2 className="text-[18px] font-semibold text-white">Schedule Details</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-[#232725] text-white hover:bg-[#1F2937] cursor-pointer transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="bg-white rounded-[10px] mx-[15px] mb-[19px] p-[23px] max-h-[calc(90vh-120px)] overflow-y-auto">
          <div className="flex flex-col gap-[52px]">
            {/* Level */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Level</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.level}</p>
              </div>
            </div>

            {/* Program */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Program</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.program}</p>
              </div>
            </div>

            {/* Module */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Module</label>
              <div className="flex items-center gap-[10px]">
                <div className="w-5 h-5 rounded-[5px] bg-[#93c47d] shrink-0" />
                <div className="border border-[#e6e6e6] rounded-[5px] p-[10px] flex-1">
                  <p className="text-[15px] font-normal text-black">{lecture.module}</p>
                </div>
              </div>
            </div>

            {/* Schedule Date */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Schedule Date</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">
                  {lecture.scheduleDate.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    weekday: 'long',
                  })}
                </p>
              </div>
            </div>

            {/* Schedule Time */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Schedule Time</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.scheduleTime}</p>
              </div>
            </div>

            {/* Days */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Days</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">
                  {lecture.days.join(' | ')}
                </p>
              </div>
            </div>

            {/* Venue */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Venue</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.venue}</p>
              </div>
            </div>

            {/* Mode */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Mode</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">
                  {lecture.mode.charAt(0).toUpperCase() + lecture.mode.slice(1)}
                </p>
              </div>
            </div>

            {/* Batch Code */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Batch Code</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.batchCode}</p>
              </div>
            </div>

            {/* No. of Sessions */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">No. of Sessions</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.noOfSessions}</p>
              </div>
            </div>

            {/* No. of Students */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">No. of Students</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.noOfStudents}</p>
              </div>
            </div>

            {/* Course Admin */}
            <div>
              <label className="text-[15px] font-semibold text-black mb-2 block">Course Admin</label>
              <div className="border border-[#e6e6e6] rounded-[5px] p-[10px]">
                <p className="text-[15px] font-normal text-black">{lecture.courseAdmin}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="px-[15px] pb-[19px] flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#de4a2c] rounded-[25px] px-[25px] py-[10px] text-[14px] font-semibold text-white hover:bg-[#C62828] cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ScheduleDetailsModal;


