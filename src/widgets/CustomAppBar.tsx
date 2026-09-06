import React, { useState } from 'react';
import { Search, Bookmark, Volume2, VolumeX, Shield, Sun, Moon, Home, Grid, Settings } from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { SoundEffects } from './SoundEffects';
import { useTheme } from './ThemeContext';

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
  wallpapersCount,
  favoritesCount,
  onOpenVault,
}) => {
  const [isMuted, setIsMuted] = useState(SoundEffects.getMuted());
  const { isDark, toggleTheme } = useTheme();

  const handleToggleMute = () => {
    const muted = SoundEffects.toggleMute();
    setIsMuted(muted);
    if (!muted) SoundEffects.playClick();
  };

  return (
    <header className={`sticky top-0 z-40 w-full backdrop-blur-md transition-colors duration-200 border-b ${
      isDark 
        ? "bg-[#0b0f19]/90 border-slate-800/80" 
        : "bg-white/85 border-slate-200/80"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
        
        {/* Brand Identity: Ryujin Wallpapers (No 'Vault' word) */}
        <div 
          className="flex items-center gap-2.5 shrink-0 cursor-pointer select-none"
          onClick={() => {
            SoundEffects.playClick();
            onSelectTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <div className={`p-1.5 rounded-xl border transition-all ${
            isDark
              ? "bg-slate-900/90 border-slate-800 text-blue-400"
              : "bg-blue-50/80 border-blue-200/80 text-blue-600"
          }`}>
            <Shield className="w-5 h-5" />
          </div>

          <h1 className={`font-serif font-bold text-base sm:text-lg tracking-wide whitespace-nowrap ${
            isDark ? "text-slate-100" : "text-slate-900"
          }`}>
            Ryujin Wallpapers
          </h1>
        </div>

        {/* Navigation Buttons Moved to Top Bar: Home, Wallpapers, Settings */}
        <nav className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={() => {
              SoundEffects.playClick();
              onSelectTab('home');
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
              activeTab === 'home'
                ? isDark
                  ? "bg-blue-950/70 text-blue-200 border-blue-500/50 shadow-xs"
                  : "bg-blue-50 text-blue-900 border-blue-300 shadow-xs"
                : isDark
                  ? "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/60"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-100/70"
            }`}
          >
            <Home className={`w-3.5 h-3.5 ${activeTab === 'home' ? (isDark ? 'text-blue-300' : 'text-blue-600') : ''}`} />
            <span>Home</span>
          </button>

          <button
            onClick={() => {
              SoundEffects.playClick();
              onSelectTab('wallpapers');
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
              activeTab === 'wallpapers'
                ? isDark
                  ? "bg-blue-950/70 text-blue-200 border-blue-500/50 shadow-xs"
                  : "bg-blue-50 text-blue-900 border-blue-300 shadow-xs"
                : isDark
                  ? "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/60"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-100/70"
            }`}
          >
            <Grid className={`w-3.5 h-3.5 ${activeTab === 'wallpapers' ? (isDark ? 'text-pink-300' : 'text-pink-600') : ''}`} />
            <span className="hidden sm:inline">Wallpapers</span>
            <span className="sm:hidden">Gallery</span>
            {wallpapersCount > 0 && (
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeTab === 'wallpapers'
                  ? isDark ? "bg-blue-900/80 text-pink-300" : "bg-blue-100 text-pink-700"
                  : isDark ? "bg-slate-900 text-slate-400" : "bg-slate-100 text-slate-500"
              }`}>
                {wallpapersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              SoundEffects.playClick();
              onSelectTab('settings');
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
              activeTab === 'settings'
                ? isDark
                  ? "bg-blue-950/70 text-blue-200 border-blue-500/50 shadow-xs"
                  : "bg-blue-50 text-blue-900 border-blue-300 shadow-xs"
                : isDark
                  ? "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/60"
                  : "text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-100/70"
            }`}
          >
            <Settings className={`w-3.5 h-3.5 ${activeTab === 'settings' ? (isDark ? 'text-pink-300' : 'text-pink-600') : ''}`} />
            <span>Settings</span>
          </button>
        </nav>

        {/* Shrunk Search Bar (Accommodates top bar nav) */}
        <div className="flex-1 max-w-xs sm:max-w-sm relative hidden min-[540px]:block">
          <div className="relative flex items-center">
            <Search className={`w-3.5 h-3.5 absolute left-3 pointer-events-none ${
              isDark ? "text-slate-500" : "text-slate-400"
            }`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search wallpapers..."
              className={`w-full pl-9 pr-8 py-1.5 rounded-xl text-xs transition-all focus:outline-none ${
                isDark
                  ? "bg-slate-900/80 text-slate-100 border border-slate-800 focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/20 placeholder:text-slate-500"
                  : "bg-slate-100/70 text-slate-800 border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 placeholder:text-slate-400"
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className={`absolute right-2.5 text-xs cursor-pointer ${
                  isDark ? "text-slate-500 hover:text-slate-200" : "text-slate-400 hover:text-slate-700"
                }`}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Right Action Icons: Theme, Audio, Vault */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Theme Toggle (Dark / Light Mode) */}
          <button
            onClick={() => {
              SoundEffects.playClick();
              toggleTheme();
            }}
            className={`p-2 rounded-xl transition-colors cursor-pointer border ${
              isDark
                ? "bg-slate-900/80 text-slate-300 hover:text-pink-300 border-slate-800 hover:border-slate-700"
                : "bg-white/80 text-slate-600 hover:text-pink-600 border-slate-200 hover:border-slate-300"
            }`}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? <Sun className="w-4 h-4 text-pink-300" /> : <Moon className="w-4 h-4 text-blue-600" />}
          </button>

          {/* Sound FX Toggle */}
          <button
            onClick={handleToggleMute}
            className={`p-2 rounded-xl transition-colors cursor-pointer border ${
              isDark
                ? "bg-slate-900/80 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700"
                : "bg-white/80 text-slate-500 hover:text-slate-800 border-slate-200 hover:border-slate-300"
            }`}
            title={isMuted ? "Unmute Sound" : "Mute Sound"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className={`w-4 h-4 ${isDark ? "text-slate-300" : "text-slate-600"}`} />}
          </button>

          {/* Saved Vault (Favorites) Button */}
          <LiquidGlassButton
            variant="secondary"
            size="sm"
            icon={<Bookmark className={`w-3.5 h-3.5 ${isDark ? "text-pink-400" : "text-pink-600"}`} />}
            onClick={() => {
              SoundEffects.playClick();
              onOpenVault();
            }}
            title="Saved Vault"
          >
            <span className="hidden sm:inline">Vault</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono border ${
              isDark
                ? "bg-slate-800 text-pink-300 border-slate-700"
                : "bg-pink-50 text-pink-700 border-pink-200"
            }`}>
              {favoritesCount}
            </span>
          </LiquidGlassButton>

        </div>

      </div>

      {/* Mobile Search Bar for extra small screens */}
      <div className="px-4 pb-2.5 min-[540px]:hidden">
        <div className="relative flex items-center">
          <Search className={`w-3.5 h-3.5 absolute left-3 pointer-events-none ${
            isDark ? "text-slate-500" : "text-slate-400"
          }`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search wallpapers..."
            className={`w-full pl-9 pr-8 py-1.5 rounded-xl text-xs transition-all focus:outline-none ${
              isDark
                ? "bg-slate-900/80 text-slate-100 border border-slate-800 focus:border-blue-500/80 placeholder:text-slate-500"
                : "bg-slate-100/70 text-slate-800 border border-slate-200 focus:border-blue-400 placeholder:text-slate-400"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className={`absolute right-2.5 text-xs cursor-pointer ${
                isDark ? "text-slate-500 hover:text-slate-200" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              ×
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
