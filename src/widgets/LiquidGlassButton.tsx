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

  // Bleeding fade transition border style instead of strict 1px line
  const baseStyle = "relative group inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 backdrop-blur-md overflow-hidden cursor-pointer select-none";

  let variantStyle = "";
  if (isDark) {
    // Deep blue theme for dark mode
    switch (variant) {
      case 'primary':
        variantStyle = active
          ? "bg-[#162758] text-blue-50 shadow-[0_0_15px_rgba(59,130,246,0.35)] ring-1 ring-blue-400/30"
          : "bg-[#0d1b3d]/80 text-blue-100 shadow-[0_0_10px_rgba(15,23,42,0.6)] ring-1 ring-blue-500/15 hover:ring-blue-400/40 hover:bg-[#142654] hover:text-white";
        break;
      case 'accent':
        variantStyle = "bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white shadow-[0_0_18px_rgba(59,130,246,0.4)] ring-1 ring-blue-300/30 hover:shadow-[0_0_22px_rgba(59,130,246,0.6)] hover:opacity-95";
        break;
      case 'secondary':
        variantStyle = "bg-[#0a1633]/80 text-blue-200/90 shadow-[0_0_10px_rgba(10,22,51,0.5)] ring-1 ring-blue-500/10 hover:ring-blue-400/30 hover:bg-[#11224d] hover:text-white";
        break;
      case 'ghost':
        variantStyle = "bg-transparent text-blue-200/70 hover:text-white hover:bg-blue-950/40";
        break;
      case 'danger':
        variantStyle = "bg-rose-950/50 text-rose-200 shadow-[0_0_12px_rgba(225,29,72,0.25)] ring-1 ring-rose-500/20 hover:bg-rose-900/60";
        break;
    }
  } else {
    // Baby pink (low opacity) theme for light mode
    switch (variant) {
      case 'primary':
        variantStyle = active
          ? "bg-pink-200/70 text-pink-950 shadow-[0_0_12px_rgba(244,114,182,0.3)] ring-1 ring-pink-400/40"
          : "bg-white/75 text-pink-950 shadow-[0_0_10px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 hover:bg-pink-100/60 hover:ring-pink-400/40";
        break;
      case 'accent':
        variantStyle = "bg-gradient-to-r from-pink-500/90 to-rose-400/90 text-white shadow-[0_0_16px_rgba(244,114,182,0.35)] ring-1 ring-pink-300/40 hover:opacity-95";
        break;
      case 'secondary':
        variantStyle = "bg-pink-50/70 text-pink-900/90 shadow-[0_0_8px_rgba(244,114,182,0.12)] ring-1 ring-pink-200/50 hover:bg-pink-100/50 hover:text-pink-950";
        break;
      case 'ghost':
        variantStyle = "bg-transparent text-pink-800/80 hover:text-pink-950 hover:bg-pink-100/40";
        break;
      case 'danger':
        variantStyle = "bg-rose-100/60 text-rose-700 shadow-[0_0_8px_rgba(244,63,94,0.15)] ring-1 ring-rose-300/40 hover:bg-rose-200/60";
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
      {/* Soft Bleeding Shimmer */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out pointer-events-none" />
      
      {icon && <span className="transition-transform group-hover:scale-105 duration-150 shrink-0">{icon}</span>}
      <span className="relative z-10 font-medium whitespace-nowrap">{children}</span>
    </button>
  );
};
