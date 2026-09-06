import React from 'react';
import { useTheme } from './ThemeContext';

interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  active?: boolean;
}

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  active = false,
  className = "",
  ...props
}) => {
  const { isDark } = useTheme();

  const baseStyle = "relative group inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 backdrop-blur-md overflow-hidden border cursor-pointer select-none";

  let variantStyle = "";
  if (isDark) {
    switch (variant) {
      case 'primary':
        variantStyle = active
          ? "bg-blue-950/70 text-blue-200 border-blue-500/60 shadow-sm shadow-blue-950"
          : "bg-slate-900/70 text-slate-200 border-slate-800 hover:border-blue-500/40 hover:bg-blue-950/40 hover:text-blue-200";
        break;
      case 'accent':
        variantStyle = "bg-gradient-to-r from-blue-600/30 via-indigo-600/25 to-pink-600/30 text-slate-100 border-blue-500/40 hover:border-pink-400/60 hover:from-blue-600/40 hover:to-pink-600/40 shadow-sm shadow-blue-950/50";
        break;
      case 'secondary':
        variantStyle = "bg-slate-900/60 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60 hover:text-slate-100";
        break;
      case 'ghost':
        variantStyle = "bg-transparent text-slate-400 border-transparent hover:text-blue-300 hover:bg-slate-800/50";
        break;
      case 'danger':
        variantStyle = "bg-rose-950/40 text-rose-300 border-rose-900/50 hover:border-rose-700 hover:bg-rose-900/40";
        break;
    }
  } else {
    switch (variant) {
      case 'primary':
        variantStyle = active
          ? "bg-blue-50 text-blue-700 border-blue-300 shadow-sm"
          : "bg-white/80 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 shadow-xs";
        break;
      case 'accent':
        variantStyle = "bg-gradient-to-r from-blue-600 to-pink-600 text-white border-transparent hover:opacity-95 shadow-sm shadow-blue-500/20";
        break;
      case 'secondary':
        variantStyle = "bg-white/80 text-slate-600 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 shadow-xs";
        break;
      case 'ghost':
        variantStyle = "bg-transparent text-slate-500 border-transparent hover:text-blue-600 hover:bg-slate-100/80";
        break;
      case 'danger':
        variantStyle = "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100";
        break;
    }
  }

  let sizeStyle = "";
  switch (size) {
    case 'sm':
      sizeStyle = "px-3 py-1.5 text-xs gap-1.5";
      break;
    case 'md':
      sizeStyle = "px-4 py-2 text-xs sm:text-sm gap-2";
      break;
    case 'lg':
      sizeStyle = "px-5 py-2.5 text-sm sm:text-base gap-2";
      break;
  }

  return (
    <button
      className={`${baseStyle} ${variantStyle} ${sizeStyle} ${className}`}
      {...props}
    >
      {/* Gentle Subtle Shimmer */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out pointer-events-none" />
      
      {icon && <span className="transition-transform group-hover:scale-105 duration-150 shrink-0">{icon}</span>}
      <span className="relative z-10 font-medium whitespace-nowrap">{children}</span>
    </button>
  );
};
