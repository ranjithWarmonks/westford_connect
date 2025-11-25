import React from 'react';
import { Share2, X } from 'lucide-react';
import type { Brochure } from './types';

export type ShareBrochureModalProps = {
  brochure: Brochure | null;
  onClose: () => void;
  onCopy: (link: string) => void;
};

const ShareBrochureModal: React.FC<ShareBrochureModalProps> = ({ brochure, onClose, onCopy }) => {
  if (!brochure) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 px-4" onClick={onClose}>
      <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-md p-6 space-y-6" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-start gap-2.5">
          <Share2 className="w-6 h-6 stroke-2" />
          <h2 className="text-lg font-semibold">Share this Brochure</h2>
        </header>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 h-6 w-6 inline-flex items-center justify-center rounded-full text-white bg-[#232725] hover:bg-[#1F2937] transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-3 h-3 stroke-3" />
        </button>

        <div className="flex flex-col gap-[5px]">
          <label className="text-[15px] font-semibold">
            Brochure Link
          </label>
          <div className="flex items-center gap-3">
            <input
              readOnly
              value={brochure.link}
              className="flex-1 rounded-[5px] border border-[#E6E6E6] p-2.5 text-[15px] text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 px-[18px]">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center rounded-full border border-[#E4E7EC] px-4 py-2.5 text-sm font-semibold text-[#475467] hover:bg-[#F3F4F6] transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onCopy(brochure.link)}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#C92A2E] transition cursor-pointer"
          >
            Copy Link
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareBrochureModal;
