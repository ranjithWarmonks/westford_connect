import React from 'react';
import { Check } from 'lucide-react';
import SortIcon from '../../assets/icons/brochures/sort.svg';
import { cn } from '../../lib/utils/cn';

export type SortOption = {
  value: string;
  label: string;
};

type SortDropdownProps = {
  value: string;
  options: SortOption[];
  onChange: (value: string) => void;
};

const SortDropdown: React.FC<SortDropdownProps> = ({ value, options, onChange }) => {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full hover:bg-[#F3F4F6] transition cursor-pointer my-2"
      >
        <img src={SortIcon} alt="Sort Icon" className="w-8 h-8" />
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 w-[218px] rounded-2xl border border-[#E4E7EC] bg-[#232725] shadow-lg">
          <div className="p-[15px] pb-2.5 flex items-center justify-between">
            <span className="text-base font-semibold text-white">Sort By</span>
          </div>
          <hr className='border-white' />
          <div className="p-[15px] pt-1">
            {options.map((option) => {
              const isActive = option.value === value;
              return (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full flex items-center gap-2.5 py-2 text-sm text-left text-white hover:bg-[#3A3D3F] cursor-pointer'
                  )}
                >
                  {isActive ? <Check className="w-5 h-5 rounded-full bg-[#0198F1] border text-white" /> : <span className="w-5 h-5 rounded-full bg-[#D9D9D9] border" />}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SortDropdown;
