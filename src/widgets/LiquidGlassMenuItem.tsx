import React from 'react';
import { useTheme } from './ThemeContext';

interface LiquidGlassMenuItemProps {
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  badge?: string | number;
  onClick: () => void;
  description?: string;
}

export const LiquidGlassMenuItem: React.FC<LiquidGlassMenuItemProps> = ({
  label,
  icon,
  active = false,
  badge,
  onClick,
  description
}) => {
  const { isDark } = useTheme();

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2 rounded-xl transition-all duration-150 flex items-center justify-between gap-3 text-xs sm:text-sm cursor-pointer select-none ${
        active
          ? isDark
            ? "bg-[#182a5a] text-blue-50 shadow-[0_0_10px_rgba(59,130,246,0.3)] ring-1 ring-blue-400/30 font-medium"
            : "bg-pink-100 text-pink-950 shadow-[0_0_8px_rgba(244,114,182,0.25)] ring-1 ring-pink-300/40 font-medium"
          : isDark
            ? "text-blue-200/80 hover:bg-[#12234e]/70 hover:text-white"
            : "text-pink-950/80 hover:bg-pink-50 hover:text-pink-950"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && (
          <span className={`shrink-0 ${
            active 
              ? (isDark ? "text-blue-300" : "text-pink-600") 
              : (isDark ? "text-blue-400" : "text-pink-500")
          }`}>
            {icon}
          </span>
        )}
        <div className="truncate">
          <div className="truncate font-medium">{label}</div>
          {description && (
            <div className={`text-[11px] truncate ${isDark ? "text-blue-300/50" : "text-pink-900/50"}`}>
              {description}
            </div>
          )}
        </div>
      </div>

      {badge !== undefined && (
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
          active
            ? isDark
              ? "bg-blue-900/80 text-blue-200 ring-1 ring-blue-500/40"
              : "bg-pink-200 text-pink-900 ring-1 ring-pink-300/50"
            : isDark
              ? "bg-[#0c1836] text-blue-300/70"
              : "bg-pink-50 text-pink-700"
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
};
