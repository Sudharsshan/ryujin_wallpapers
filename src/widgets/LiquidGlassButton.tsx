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
    // Subtle charcoal/black dark mode with dynamic highlight from the home wallpaper
    switch (variant) {
      case 'primary':
        variantStyle = active
          ? "bg-[var(--accent-soft)] text-[var(--accent-text)] shadow-[0_0_15px_var(--accent-glow)] ring-1 ring-[var(--accent-border)]"
          : "bg-zinc-900/80 text-zinc-100 shadow-[0_0_10px_rgba(0,0,0,0.55)] ring-1 ring-white/10 hover:ring-[var(--accent-border)] hover:bg-zinc-800/85 hover:text-white";
        break;
      case 'accent':
        variantStyle = "bg-[var(--accent-solid)] text-[var(--accent-contrast)] shadow-[0_0_18px_var(--accent-glow)] ring-1 ring-[var(--accent-border-strong)] hover:brightness-105 hover:shadow-[0_0_24px_var(--accent-glow)]";
        break;
      case 'secondary':
        variantStyle = "bg-[#161618]/85 text-zinc-200 shadow-[0_0_10px_rgba(0,0,0,0.5)] ring-1 ring-white/8 hover:ring-[var(--accent-border)] hover:bg-[#1f1f22]/90 hover:text-white";
        break;
      case 'ghost':
        variantStyle = "bg-transparent text-zinc-300/80 hover:text-white hover:bg-white/6";
        break;
      case 'danger':
        variantStyle = "bg-rose-950/50 text-rose-200 shadow-[0_0_12px_rgba(225,29,72,0.2)] ring-1 ring-rose-500/20 hover:bg-rose-900/60";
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
