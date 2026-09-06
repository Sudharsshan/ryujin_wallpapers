import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { LiquidGlassMenuItem } from './LiquidGlassMenuItem';
import { useTheme } from './ThemeContext';

interface OptionItem {
  id: string;
  label: string;
  description?: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

interface CustomDropDownMenuProps {
  label: string;
  options: OptionItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  icon?: React.ReactNode;
  align?: 'left' | 'right';
  title?: string;
}

export const CustomDropDownMenu: React.FC<CustomDropDownMenuProps> = ({
  label,
  options,
  selectedId,
  onSelect,
  icon,
  align = 'left',
  title
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { isDark } = useTheme();

  const selectedOption = options.find(o => o.id === selectedId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 backdrop-blur-md border cursor-pointer ${
          isOpen
            ? isDark
              ? "bg-blue-950/70 text-blue-200 border-blue-500/50 shadow-sm"
              : "bg-blue-50 text-blue-800 border-blue-300 shadow-sm"
            : isDark
              ? "bg-slate-900/60 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-slate-100"
              : "bg-white/80 text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900"
        }`}
      >
        {icon && <span className={isDark ? "text-blue-400" : "text-blue-600"}>{icon}</span>}
        <span className="truncate max-w-[140px] sm:max-w-[180px]">
          {selectedOption ? selectedOption.label : label}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${
          isOpen 
            ? `rotate-180 ${isDark ? "text-pink-400" : "text-pink-600"}` 
            : (isDark ? "text-slate-500" : "text-slate-400")
        }`} />
      </button>

      {isOpen && (
        <div
          className={`absolute z-50 mt-2 w-60 sm:w-64 rounded-2xl backdrop-blur-xl border p-1.5 space-y-0.5 animate-in fade-in zoom-in-95 duration-100 ${
            isDark
              ? "bg-[#0f1523]/95 border-slate-800 shadow-2xl shadow-black/40"
              : "bg-white/95 border-slate-200 shadow-xl shadow-slate-200/50"
          } ${align === 'right' ? "right-0" : "left-0"}`}
        >
          {title && (
            <div className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono border-b mb-1 ${
              isDark 
                ? "text-slate-500 border-slate-800/80" 
                : "text-slate-400 border-slate-100"
            }`}>
              {title}
            </div>
          )}
          <div className="max-h-64 overflow-y-auto space-y-0.5 custom-scrollbar">
            {options.map((option) => (
              <LiquidGlassMenuItem
                key={option.id}
                label={option.label}
                description={option.description}
                badge={option.badge}
                icon={option.icon}
                active={option.id === selectedId}
                onClick={() => {
                  onSelect(option.id);
                  setIsOpen(false);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
