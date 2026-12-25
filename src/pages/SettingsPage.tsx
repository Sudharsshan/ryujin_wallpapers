import React from 'react';
import { useTheme } from '../widgets/ThemeContext';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import {
  RefreshCw,
  Sun,
  Moon,
  Trash2,
  Images
} from 'lucide-react';

interface SettingsPageProps {
  totalWallpapersCount: number;
  onRefreshSanity: () => void;
  isLoading: boolean;
  onClearFavorites: () => void;
  favoritesCount: number;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  totalWallpapersCount,
  onRefreshSanity,
  isLoading,
  onClearFavorites,
  favoritesCount
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-[80vh] py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      
      {/* Settings Header */}
      <div>
        <h1 className={`text-2xl sm:text-3xl font-serif font-bold tracking-tight ${
          isDark ? "text-zinc-100" : "text-pink-950"
        }`}>
          Settings
        </h1>
        <p className={`text-xs sm:text-sm mt-1 leading-relaxed ${
          isDark ? "text-zinc-400" : "text-pink-900/70"
        }`}>
          Manage appearance, saved bookmarks, and your wallpaper library.
        </p>
      </div>

      {/* Section 1: Wallpaper Library */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#131315]/85 shadow-[0_0_25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 text-zinc-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${
              isDark ? "bg-[var(--accent-soft)] text-[var(--accent-hex)] ring-1 ring-[var(--accent-border)]" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
            }`}>
              <Images className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-serif font-bold text-base ${isDark ? "text-zinc-100" : "text-pink-950"}`}>
                Wallpaper Library
              </h2>
              <p className={`text-xs font-mono mt-0.5 ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
                {totalWallpapersCount} available wallpapers
              </p>
            </div>
          </div>

          <LiquidGlassButton
            variant="secondary"
            size="sm"
            icon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            onClick={onRefreshSanity}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh Library"}
          </LiquidGlassButton>
        </div>
      </div>

      {/* Section 2: Preferences & Storage */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#131315]/85 shadow-[0_0_25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 text-zinc-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <h2 className={`font-serif font-bold text-base mb-4 ${isDark ? "text-zinc-100" : "text-pink-950"}`}>
          Preferences & Storage
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Theme Switcher */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Theme Mode</span>
              <span className={`text-[11px] ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
                Currently {isDark ? "Dark (Dynamic Highlight)" : "Light (Baby Pink)"}
              </span>
            </div>
            <button
              onClick={toggleTheme}
              className={`mt-3 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                isDark 
                  ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)] hover:bg-[var(--accent-muted)]" 
                  : "bg-pink-100 text-pink-900 ring-1 ring-pink-300 hover:bg-pink-200"
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>Toggle Theme</span>
            </button>
          </div>

          {/* Clear Vault */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Vault Bookmarks</span>
              <span className={`text-[11px] ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
                {favoritesCount} saved wallpapers
              </span>
            </div>
            <button
              onClick={onClearFavorites}
              disabled={favoritesCount === 0}
              className={`mt-3 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                favoritesCount > 0
                  ? isDark 
                    ? "bg-rose-950/50 text-rose-200 ring-1 ring-rose-500/30 hover:bg-rose-900/60" 
                    : "bg-rose-100 text-rose-700 ring-1 ring-rose-300 hover:bg-rose-200"
                  : "opacity-40 cursor-not-allowed"
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Vault</span>
            </button>
          </div>

        </div>
      </div>

    </div>
  );
};
