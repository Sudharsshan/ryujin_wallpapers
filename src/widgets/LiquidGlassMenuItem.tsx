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
      className={`w-full text-left px-3 py-2 rounded-xl transition-colors duration-150 flex items-center justify-between gap-3 text-xs sm:text-sm cursor-pointer select-none border ${
        active
          ? isDark
            ? "bg-blue-950/60 text-blue-200 border-blue-800/60 font-medium"
            : "bg-blue-50 text-blue-800 border-blue-200 font-medium"
          : isDark
            ? "text-slate-300 hover:bg-slate-800/60 hover:text-blue-200 border-transparent"
            : "text-slate-700 hover:bg-slate-100/80 hover:text-blue-700 border-transparent"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && (
          <span className={`shrink-0 ${
            active 
              ? (isDark ? "text-pink-300" : "text-pink-600") 
              : (isDark ? "text-blue-400" : "text-blue-600")
          }`}>
            {icon}
          </span>
        )}
        <div className="truncate">
          <div className="truncate font-medium">{label}</div>
          {description && (
            <div className={`text-[11px] truncate ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              {description}
            </div>
          )}
        </div>
      </div>

      {badge !== undefined && (
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
          active
            ? isDark
              ? "bg-pink-950/60 text-pink-300 border-pink-800/60"
              : "bg-pink-100 text-pink-700 border-pink-200"
            : isDark
              ? "bg-slate-800/80 text-slate-400 border-slate-700"
              : "bg-slate-100 text-slate-500 border-slate-200"
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
};
