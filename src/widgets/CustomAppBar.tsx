import React, { useState } from 'react';
import { Search, Bookmark, Shield, Sun, Moon, Grid, Settings, Menu, X } from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { useTheme } from './ThemeContext';
import { motion, AnimatePresence } from 'motion/react';

interface CustomAppBarProps {
  activeTab: 'home' | 'wallpapers' | 'settings';
  onSelectTab: (tab: 'home' | 'wallpapers' | 'settings') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  wallpapersCount: number;
  favoritesCount: number;
  onOpenVault: () => void;
}

export const CustomAppBar: React.FC<CustomAppBarProps> = ({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  favoritesCount,
  onOpenVault,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className={`sticky top-0 z-40 w-full backdrop-blur-xl transition-colors duration-200 ${
      isDark 
        ? "bg-[#0d0d0f]/82 shadow-[0_4px_25px_rgba(0,0,0,0.6)] ring-1 ring-white/8" 
        : "bg-white/65 shadow-[0_4px_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/25"
    }`}>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        
        {/* Brand Identity: Ryujin Wallpapers (clicking navigates to Home) */}
        <div 
          className="flex items-center gap-2.5 shrink-0 cursor-pointer select-none group"
          onClick={() => {
            onSelectTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          title="Home - Ryujin Wallpapers"
        >
          <div className={`p-2 rounded-xl transition-all duration-300 ${
            isDark
              ? "bg-[var(--accent-soft)] text-[var(--accent-hex)] shadow-[0_0_12px_var(--accent-glow)] ring-1 ring-[var(--accent-border)] group-hover:ring-[var(--accent-border-strong)]"
              : "bg-pink-100/80 text-pink-700 shadow-[0_0_10px_rgba(244,114,182,0.25)] ring-1 ring-pink-300/40 group-hover:ring-pink-400"
          }`}>
            <Shield className="w-5 h-5" />
          </div>

          <h1 className={`font-serif font-bold text-base sm:text-lg tracking-wide whitespace-nowrap ${
            isDark ? "text-zinc-100 group-hover:text-white" : "text-pink-950 group-hover:text-pink-800"
          }`}>
            Ryujin Wallpapers
          </h1>
        </div>

        {/* Desktop Navigation (Home button removed, mapped to brand title) */}
        <nav className="hidden md:flex items-center gap-2 shrink-0">
          <button
            onClick={() => onSelectTab('wallpapers')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'wallpapers'
                ? isDark
                  ? "bg-[var(--accent-soft)] text-[var(--accent-text)] shadow-[0_0_12px_var(--accent-glow)] ring-1 ring-[var(--accent-border)]"
                  : "bg-pink-100/90 text-pink-950 shadow-[0_0_10px_rgba(244,114,182,0.25)] ring-1 ring-pink-300/50"
                : isDark
                  ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/6"
                  : "text-pink-900/70 hover:text-pink-950 hover:bg-pink-50/70"
            }`}
          >
            <Grid className={`w-3.5 h-3.5 ${activeTab === 'wallpapers' ? (isDark ? 'text-[var(--accent-hex)]' : 'text-pink-600') : ''}`} />
            <span>Wallpapers</span>
          </button>

          <button
            onClick={() => onSelectTab('settings')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'settings'
                ? isDark
                  ? "bg-[var(--accent-soft)] text-[var(--accent-text)] shadow-[0_0_12px_var(--accent-glow)] ring-1 ring-[var(--accent-border)]"
                  : "bg-pink-100/90 text-pink-950 shadow-[0_0_10px_rgba(244,114,182,0.25)] ring-1 ring-pink-300/50"
                : isDark
                  ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/6"
                  : "text-pink-900/70 hover:text-pink-950 hover:bg-pink-50/70"
            }`}
          >
            <Settings className={`w-3.5 h-3.5 ${activeTab === 'settings' ? (isDark ? 'text-[var(--accent-hex)]' : 'text-pink-600') : ''}`} />
            <span>Settings</span>
          </button>
        </nav>

        {/* 
          Desktop Search Widget: Only appears on Wallpapers page in the same position, hidden elsewhere
        */}
        <div className="hidden md:flex flex-1 max-w-xs sm:max-w-sm relative">
          {activeTab === 'wallpapers' && (
            <div className="relative w-full flex items-center animate-in fade-in duration-200">
              <Search className={`w-3.5 h-3.5 absolute left-3 pointer-events-none ${
                isDark ? "text-[var(--accent-hex)] opacity-80" : "text-pink-500/70"
              }`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search wallpapers..."
                className={`w-full pl-9 pr-8 py-1.5 rounded-xl text-xs transition-all focus:outline-none ${
                  isDark
                    ? "bg-[#17171a]/85 text-zinc-100 shadow-[0_0_10px_rgba(0,0,0,0.45)] ring-1 ring-white/10 focus:ring-[var(--accent-border-strong)] placeholder:text-zinc-500"
                    : "bg-white/70 text-pink-950 shadow-[0_0_8px_rgba(244,114,182,0.15)] ring-1 ring-pink-200/60 focus:ring-pink-400/60 placeholder:text-pink-900/40"
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className={`absolute right-2.5 text-xs cursor-pointer ${
                    isDark ? "text-[var(--accent-hex)] hover:text-white" : "text-pink-500 hover:text-pink-900"
                  }`}
                >
                  ×
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop Action Icons: Theme Toggle & Vault Button */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDark
                ? "bg-[#161618]/85 text-zinc-300 hover:text-white shadow-[0_0_10px_rgba(0,0,0,0.45)] ring-1 ring-white/10 hover:ring-[var(--accent-border)]"
                : "bg-white/75 text-pink-700 hover:text-pink-950 shadow-[0_0_8px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 hover:ring-pink-400/50"
            }`}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? <Sun className="w-4 h-4 text-[var(--accent-hex)]" /> : <Moon className="w-4 h-4 text-pink-600" />}
          </button>

          {/* Saved Vault (Favorites) Button */}
          <LiquidGlassButton
            variant="secondary"
            size="sm"
            icon={<Bookmark className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-600"}`} />}
            onClick={onOpenVault}
            title="Saved Vault"
          >
            <span>Vault</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
              isDark
                ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)]"
                : "bg-pink-100 text-pink-800 ring-1 ring-pink-300/40"
            }`}>
              {favoritesCount}
            </span>
          </LiquidGlassButton>
        </div>

        {/* Mobile View: Dedicated Hamburger Menu Button on Right End */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDark
                ? "bg-[#161618]/90 text-zinc-200 shadow-[0_0_10px_rgba(0,0,0,0.5)] ring-1 ring-white/10 hover:ring-[var(--accent-border)]"
                : "bg-white/80 text-pink-700 shadow-[0_0_8px_rgba(244,114,182,0.2)] ring-1 ring-pink-200 hover:ring-pink-300"
            }`}
            title="Menu"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Dedicated Search Bar on Wallpapers Page (Rendered below top bar for ease of access) */}
      {activeTab === 'wallpapers' && (
        <div className="px-4 pb-3 md:hidden">
          <div className="relative flex items-center">
            <Search className={`w-3.5 h-3.5 absolute left-3 pointer-events-none ${
              isDark ? "text-[var(--accent-hex)] opacity-80" : "text-pink-500/70"
            }`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search wallpapers..."
              className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs transition-all focus:outline-none ${
                isDark
                  ? "bg-[#17171a]/90 text-zinc-100 ring-1 ring-white/10 focus:ring-[var(--accent-border-strong)] placeholder:text-zinc-500"
                  : "bg-white/80 text-pink-950 ring-1 ring-pink-200 focus:ring-pink-400 placeholder:text-pink-900/40"
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className={`absolute right-3 text-sm cursor-pointer ${
                  isDark ? "text-[var(--accent-hex)] hover:text-white" : "text-pink-500 hover:text-pink-800"
                }`}
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}

      {/* 
        Mobile Drawer / Pop-up Menu with Smooth Pop-Up & Close Animation
      */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`md:hidden px-4 py-3.5 backdrop-blur-2xl transition-all space-y-2.5 origin-top ${
              isDark
                ? "bg-[#111113]/95 shadow-[0_15px_30px_rgba(0,0,0,0.85)] ring-1 ring-white/10 text-zinc-100"
                : "bg-white/95 shadow-[0_15px_25px_rgba(244,114,182,0.2)] ring-1 ring-pink-200/60 text-pink-950"
            }`}
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onSelectTab('wallpapers');
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                  activeTab === 'wallpapers'
                    ? isDark ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)]" : "bg-pink-100 text-pink-950 ring-1 ring-pink-300"
                    : isDark ? "bg-[#1a1a1d]/80 text-zinc-300 hover:bg-[#232327]" : "bg-white/80 text-pink-800 hover:bg-pink-50"
                }`}
              >
                <Grid className={`w-4 h-4 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-500"}`} />
                <span>Wallpapers</span>
              </button>

              <button
                onClick={() => {
                  onSelectTab('settings');
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                  activeTab === 'settings'
                    ? isDark ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)]" : "bg-pink-100 text-pink-950 ring-1 ring-pink-300"
                    : isDark ? "bg-[#1a1a1d]/80 text-zinc-300 hover:bg-[#232327]" : "bg-white/80 text-pink-800 hover:bg-pink-50"
                }`}
              >
                <Settings className={`w-4 h-4 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-500"}`} />
                <span>Settings</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 gap-2">
              <button
                onClick={() => {
                  toggleTheme();
                }}
                className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                  isDark ? "bg-[#1a1a1d]/80 text-zinc-200 hover:bg-[#232327]" : "bg-white/80 text-pink-700 hover:bg-pink-50"
                }`}
              >
                {isDark ? <Sun className="w-4 h-4 text-[var(--accent-hex)]" /> : <Moon className="w-4 h-4" />}
                <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
              </button>

              <button
                onClick={() => {
                  onOpenVault();
                  setIsMobileMenuOpen(false);
                }}
                className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                  isDark
                    ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)]"
                    : "bg-pink-100 text-pink-900 ring-1 ring-pink-300/40"
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-500"}`} />
                <span>Vault ({favoritesCount})</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
};
