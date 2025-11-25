import React from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface DeleteTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteTaskModal: React.FC<DeleteTaskModalProps> = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-[10px] w-[371px] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-[15px] right-[15px] w-8 h-8 flex items-center justify-center rounded-full bg-[#232725] text-white hover:bg-[#1F2937] cursor-pointer transition"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="px-[25px] pt-[25px] pb-[19px]">
          <div className="flex items-center gap-[5px] mb-5">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="12" fill="#D93025"/>
                <path d="M12 8V12M12 16H12.01" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h3 className="text-[18px] font-semibold text-black">Delete Task?</h3>
          </div>

          <p className="text-[16px] font-normal text-black mb-[20px]">
            This action cannot be undone and all associated comments and files will be permanently removed.
          </p>

          {/* Buttons */}
          <div className="flex items-center justify-center gap-[10px]">
            <button
              type="button"
              onClick={onClose}
              className="border border-[#cacaca] rounded-[25px] px-[25px] py-[10px] text-[14px] font-semibold text-black hover:bg-[#F3F4F6] cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="border border-[#cacaca] rounded-[25px] px-[25px] py-[10px] text-[14px] font-semibold text-[#d93025] hover:bg-[#F3F4F6] cursor-pointer transition"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DeleteTaskModal;


