import React from 'react';
import { Shield, X } from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { useTheme } from './ThemeContext';

export const CreditsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl bg-black/80 animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />

      <div className={`relative w-full max-w-md rounded-3xl p-6 sm:p-8 z-10 transition-colors ${
        isDark
          ? "bg-[#141416]/95 shadow-[0_0_35px_rgba(0,0,0,0.85)] ring-1 ring-white/12 text-zinc-100"
          : "bg-white/95 shadow-[0_0_30px_rgba(244,114,182,0.3)] ring-1 ring-pink-300/40 text-pink-950"
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-colors cursor-pointer ${
            isDark
              ? "bg-[#1c1c1f] text-zinc-300 hover:text-white ring-1 ring-white/10 hover:ring-[var(--accent-border)]"
              : "bg-pink-50 text-pink-700 hover:text-pink-950 ring-1 ring-pink-200"
          }`}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className={`p-3 rounded-2xl ${
            isDark
              ? "bg-[var(--accent-soft)] text-[var(--accent-hex)] ring-1 ring-[var(--accent-border)]"
              : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/50"
          }`}>
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold">Ryujin Wallpapers</h3>
            <p className={`text-xs ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>About this collection</p>
          </div>
        </div>

        <div className={`space-y-3 text-xs leading-relaxed ${isDark ? "text-zinc-300" : "text-pink-900/80"}`}>
          <p>
            Ryujin Wallpapers is a curated collection of high-resolution 4K, ultrawide, and portrait wallpapers from beloved gaming universes.
          </p>
          <p className={isDark ? "text-zinc-400" : "text-pink-800/70"}>
            All artwork and game characters belong to their respective creators and publishers. Saved bookmarks are stored locally in your browser.
          </p>
        </div>

        <div className={`mt-6 pt-4 flex justify-end ${isDark ? "border-t border-white/10" : "border-t border-pink-200/40"}`}>
          <LiquidGlassButton variant="primary" onClick={onClose}>
            Close
          </LiquidGlassButton>
        </div>
      </div>
    </div>
  );
};

export const FooterCredits: React.FC<{ onOpenCredits: () => void }> = ({ onOpenCredits }) => {
  const { isDark } = useTheme();

  return (
    <footer className={`w-full backdrop-blur-xl py-8 px-4 mt-20 transition-colors ${
      isDark
        ? "bg-[#0d0d0f]/82 text-zinc-400 ring-1 ring-white/8"
        : "bg-white/60 text-pink-900/70 ring-1 ring-pink-200/40"
    }`}>
      <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Shield className={`w-4 h-4 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-500"}`} />
          <span className={`font-serif font-medium ${isDark ? "text-zinc-100" : "text-pink-950"}`}>Ryujin Wallpapers</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onOpenCredits}
            className={`transition-colors cursor-pointer ${
              isDark ? "hover:text-[var(--accent-hex)]" : "hover:text-pink-950"
            }`}
          >
            About
          </button>
        </div>
      </div>
    </footer>
  );
};
