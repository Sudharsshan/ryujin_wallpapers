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
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 backdrop-blur-md cursor-pointer ${
          isOpen
            ? isDark
              ? "bg-[var(--accent-soft)] text-[var(--accent-text)] shadow-[0_0_15px_var(--accent-glow)] ring-1 ring-[var(--accent-border)]"
              : "bg-pink-200/80 text-pink-950 shadow-[0_0_12px_rgba(244,114,182,0.3)] ring-1 ring-pink-400/40"
            : isDark
              ? "bg-[#1a1a1d]/85 text-zinc-200 shadow-[0_0_10px_rgba(0,0,0,0.45)] ring-1 ring-white/10 hover:ring-[var(--accent-border)] hover:bg-[#232327] hover:text-white"
              : "bg-white/70 text-pink-950/90 shadow-[0_0_10px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 hover:bg-pink-100/60 hover:text-pink-950"
        }`}
      >
        {icon && <span className={isDark ? "text-[var(--accent-hex)]" : "text-pink-600"}>{icon}</span>}
        <span className="truncate max-w-[140px] sm:max-w-[180px]">
          {selectedOption ? selectedOption.label : label}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${
          isOpen 
            ? isDark ? "rotate-180 text-[var(--accent-hex)]" : "rotate-180 text-pink-600"
            : (isDark ? "text-zinc-400" : "text-pink-500/60")
        }`} />
      </button>

      {isOpen && (
        <div
          className={`absolute z-50 mt-2 w-60 sm:w-64 rounded-2xl backdrop-blur-2xl p-1.5 space-y-0.5 animate-in fade-in zoom-in-95 duration-150 ${
            isDark
              ? "bg-[#141416]/95 shadow-[0_0_30px_rgba(0,0,0,0.85)] ring-1 ring-white/12 text-zinc-100"
              : "bg-white/95 shadow-[0_0_25px_rgba(244,114,182,0.25)] ring-1 ring-pink-300/40 text-pink-950"
          } ${align === 'right' ? "right-0" : "left-0"}`}
        >
          {title && (
            <div className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-mono mb-1 ${
              isDark 
                ? "text-zinc-500" 
                : "text-pink-900/40"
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
