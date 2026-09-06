import React, { useState } from 'react';
import { Wallpaper, WallpaperFilterState } from '../models/wallpaper_loader';
import { SORT_OPTIONS, RESOLUTION_FILTERS, SANITY_CATEGORIES } from '../models/game_categories';
import { GameSelector } from '../widgets/GameSelector';
import { CustomDropDownMenu } from '../widgets/CustomDropDownMenu';
import { SoundEffects } from '../widgets/SoundEffects';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import { SANITY_CONFIG, SanityService } from '../misllaneous/sanity_service';
import { useTheme } from '../widgets/ThemeContext';
import {
  Bookmark,
  Eye,
  X,
  ListFilter,
  Monitor,
  Download,
  Heart,
  Code2,
  RefreshCw,
  ExternalLink,
  Database,
  CheckCircle2,
  Copy,
  Gamepad2,
  User,
  Sparkles,
  Mountain,
  Palette,
  Layers,
  Info
} from 'lucide-react';

interface WallpapersPageProps {
  wallpapers: Wallpaper[];
  filterState: WallpaperFilterState;
  onFilterChange: (updated: Partial<WallpaperFilterState>) => void;
  onSelectWallpaper: (wallpaper: Wallpaper) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  totalWallpapersCount: number;
  gameCounts?: Record<string, number>;
  onRefreshSanity?: () => void;
  isLoading?: boolean;
}

export const WallpapersPage: React.FC<WallpapersPageProps> = ({
  wallpapers,
  filterState,
  onFilterChange,
  onSelectWallpaper,
  favorites,
  onToggleFavorite,
  totalWallpapersCount,
  gameCounts = {},
  onRefreshSanity,
  isLoading = false,
}) => {
  const [showGroqDebug, setShowGroqDebug] = useState(false);
  const [copiedGroq, setCopiedGroq] = useState(false);
  const { isDark } = useTheme();

  const hasActiveFilters = 
    filterState.game !== 'all' ||
    filterState.category !== 'all' ||
    filterState.character !== null ||
    filterState.searchQuery !== '' ||
    filterState.resolutionFilter !== null ||
    filterState.selectedTag !== null ||
    filterState.onlyFavorites;

  const currentGroqQuery = SanityService.buildGroqQuery(filterState);

  const handleCopyGroq = () => {
    navigator.clipboard.writeText(currentGroqQuery);
    setCopiedGroq(true);
    setTimeout(() => setCopiedGroq(false), 2000);
  };

  // Render intuitive icons for wallpaper category types instead of plain text
  const renderCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'character':
        return (
          <span className="flex items-center gap-1.5 text-blue-300" title="Type: Character">
            <User className="w-4 h-4" />
            <span className="text-[11px] font-mono">Character</span>
          </span>
        );
      case 'landscape':
        return (
          <span className="flex items-center gap-1.5 text-emerald-300" title="Type: Landscape">
            <Mountain className="w-4 h-4" />
            <span className="text-[11px] font-mono">Landscape</span>
          </span>
        );
      case 'artwork':
        return (
          <span className="flex items-center gap-1.5 text-purple-300" title="Type: Artwork">
            <Palette className="w-4 h-4" />
            <span className="text-[11px] font-mono">Artwork</span>
          </span>
        );
      case 'event':
        return (
          <span className="flex items-center gap-1.5 text-pink-300" title="Type: Event">
            <Sparkles className="w-4 h-4" />
            <span className="text-[11px] font-mono">Event</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 text-slate-300" title="Type: Other">
            <Layers className="w-4 h-4" />
            <span className="text-[11px] font-mono">Official</span>
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      
      {/* Game Selector Horizontal Bar (Clean Names Only) */}
      <GameSelector
        selectedGameId={filterState.game}
        onSelectGame={(gameId) => {
          SoundEffects.playClick();
          onFilterChange({ game: gameId });
        }}
        activeCountMap={gameCounts}
      />

      {/* Category Pills Bar (Featured Button Removed) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        <span className={`text-xs font-mono shrink-0 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          Category:
        </span>
        {SANITY_CATEGORIES.map((cat) => {
          const isSelected = filterState.category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                SoundEffects.playClick();
                onFilterChange({ category: cat.id });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer shrink-0 transition-all ${
                isSelected
                  ? isDark
                    ? "bg-blue-950/70 text-blue-200 border-blue-500/50 shadow-xs"
                    : "bg-blue-50 text-blue-800 border-blue-300 shadow-xs"
                  : isDark
                    ? "bg-slate-900/60 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200"
                    : "bg-white/80 text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {cat.title}
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar (Colors Filter Removed) */}
      <div className={`space-y-3 p-4 rounded-2xl border backdrop-blur-md transition-colors ${
        isDark ? "bg-[#0f1526]/75 border-slate-800/80" : "bg-white/85 border-slate-200/90 shadow-xs"
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Sort Dropdown */}
            <CustomDropDownMenu
              label="Sort By"
              options={SORT_OPTIONS}
              selectedId={filterState.sortBy}
              onSelect={(sortId) => {
                SoundEffects.playClick();
                onFilterChange({ sortBy: sortId as any });
              }}
              icon={<ListFilter className="w-3.5 h-3.5" />}
              title="ORDER"
            />

            {/* Resolution Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {RESOLUTION_FILTERS.map((r) => {
                const isSelected = filterState.resolutionFilter === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      SoundEffects.playClick();
                      onFilterChange({ resolutionFilter: isSelected ? null : r.id });
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-mono border cursor-pointer shrink-0 transition-colors ${
                      isSelected
                        ? isDark
                          ? "bg-blue-950/70 text-blue-200 border-blue-500/50 font-medium"
                          : "bg-blue-50 text-blue-800 border-blue-300 font-medium"
                        : isDark
                          ? "bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Live Count & GROQ Inspector */}
          <div className="flex items-center gap-2">
            <span className={`text-xs font-mono px-2.5 py-1 rounded-lg border ${
              isDark 
                ? "text-slate-400 bg-slate-900/80 border-slate-800" 
                : "text-slate-600 bg-slate-100 border-slate-200"
            }`}>
              Showing <strong className={isDark ? "text-slate-100" : "text-slate-900"}>{wallpapers.length}</strong> / {totalWallpapersCount}
            </span>

            <button
              onClick={() => setShowGroqDebug(!showGroqDebug)}
              className={`p-2 rounded-xl text-xs font-mono border transition-colors flex items-center gap-1.5 cursor-pointer ${
                showGroqDebug 
                  ? isDark ? "bg-blue-950 text-blue-200 border-blue-700" : "bg-blue-50 text-blue-800 border-blue-300"
                  : isDark ? "bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200" : "bg-white text-slate-600 border-slate-200 hover:text-slate-900"
              }`}
              title="Inspect Live GROQ Query"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">GROQ</span>
            </button>

            {onRefreshSanity && (
              <button
                onClick={onRefreshSanity}
                disabled={isLoading}
                className={`p-2 rounded-xl text-xs font-mono border transition-colors cursor-pointer ${
                  isDark ? "bg-slate-900/80 text-slate-400 border-slate-800 hover:text-blue-300" : "bg-white text-slate-600 border-slate-200 hover:text-blue-600"
                } ${isLoading ? 'animate-spin text-blue-400' : ''}`}
                title="Sync from Sanity Studio"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Live GROQ Inspector Panel */}
        {showGroqDebug && (
          <div className={`p-3.5 rounded-xl border font-mono text-xs space-y-2 ${
            isDark ? "bg-[#090d18] border-blue-950 text-blue-300/90" : "bg-slate-50 border-blue-100 text-blue-900"
          }`}>
            <div className={`flex items-center justify-between text-[11px] pb-1 border-b ${
              isDark ? "text-slate-400 border-slate-800" : "text-slate-500 border-slate-200"
            }`}>
              <span className="flex items-center gap-1">
                <Database className={`w-3 h-3 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                Live Sanity Query
              </span>
              <button
                onClick={handleCopyGroq}
                className={`flex items-center gap-1 cursor-pointer px-2 py-0.5 rounded border transition-colors ${
                  isDark ? "hover:text-white bg-slate-900 border-slate-800" : "hover:text-slate-900 bg-white border-slate-200"
                }`}
              >
                {copiedGroq ? <CheckCircle2 className="w-3 h-3 text-pink-500" /> : <Copy className="w-3 h-3" />}
                <span>{copiedGroq ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap p-2 rounded-lg text-[11px]">
              {currentGroqQuery}
            </pre>
          </div>
        )}

        {/* Active Filters Bar */}
        {hasActiveFilters && (
          <div className={`flex flex-wrap items-center gap-2 pt-2 border-t text-xs ${
            isDark ? "border-slate-800/80" : "border-slate-100"
          }`}>
            <span className={`font-mono text-[11px] ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              Active Filters:
            </span>

            {filterState.game !== 'all' && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono ${
                isDark ? "bg-blue-950/60 text-blue-300 border-blue-800/60" : "bg-blue-50 text-blue-700 border-blue-200"
              }`}>
                Game: {filterState.game}
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ game: 'all' })} />
              </span>
            )}

            {filterState.category !== 'all' && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                isDark ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-700 border-slate-200"
              }`}>
                Category: {filterState.category}
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ category: 'all' })} />
              </span>
            )}

            {filterState.searchQuery && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                isDark ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-700 border-slate-200"
              }`}>
                "{filterState.searchQuery}"
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ searchQuery: '' })} />
              </span>
            )}

            {filterState.resolutionFilter && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                isDark ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-slate-100 text-slate-700 border-slate-200"
              }`}>
                Res: {filterState.resolutionFilter}
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ resolutionFilter: null })} />
              </span>
            )}

            {filterState.onlyFavorites && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                isDark ? "bg-slate-800 text-pink-300 border-slate-700" : "bg-pink-50 text-pink-700 border-pink-200"
              }`}>
                Vault Only
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ onlyFavorites: false })} />
              </span>
            )}

            <button
              onClick={() => onFilterChange({
                game: 'all',
                category: 'all',
                character: null,
                searchQuery: '',
                resolutionFilter: null,
                selectedTag: null,
                onlyFavorites: false,
              })}
              className={`underline text-[11px] font-mono ml-auto cursor-pointer ${
                isDark ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {wallpapers.length === 0 && (
        <div className={`py-12 px-6 text-center space-y-4 max-w-md mx-auto rounded-3xl border backdrop-blur-md ${
          isDark ? "bg-[#0f1526]/80 border-slate-800" : "bg-white/80 border-slate-200 shadow-sm"
        }`}>
          <div className={`p-4 rounded-2xl border w-14 h-14 mx-auto flex items-center justify-center ${
            isDark ? "bg-slate-950 border-slate-800 text-blue-400" : "bg-blue-50 border-blue-200 text-blue-600"
          }`}>
            <Database className="w-6 h-6" />
          </div>

          <div>
            <h3 className={`text-lg font-serif font-bold ${isDark ? "text-slate-100" : "text-slate-900"}`}>
              No Matching Wallpapers
            </h3>
            <p className={`text-xs mt-1 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              No wallpapers matched your active search and filter criteria.
            </p>
          </div>

          <LiquidGlassButton
            variant="secondary"
            size="sm"
            onClick={() => onFilterChange({
              game: 'all',
              category: 'all',
              character: null,
              searchQuery: '',
              resolutionFilter: null,
              selectedTag: null,
              onlyFavorites: false,
            })}
          >
            Reset Filters
          </LiquidGlassButton>
        </div>
      )}

      {/* 
        Complete Image Tiles (No separate section below)
        Larger tile size: Roughly 3 images per row (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
        Title displayed at bottom left of the image with decent padding
        On hover: subtle darkening overlay with pop-up card showing details, icons for type, game, and save button
      */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {wallpapers.map((wallpaper) => {
          const isFav = favorites.includes(wallpaper.id) || favorites.includes(wallpaper._id);

          return (
            <div
              key={wallpaper._id || wallpaper.id}
              onClick={() => {
                SoundEffects.playClick();
                onSelectWallpaper(wallpaper);
              }}
              className={`group relative aspect-[16/10] rounded-2xl overflow-hidden border cursor-pointer backdrop-blur-md transition-all duration-300 shadow-sm hover:shadow-xl ${
                isDark 
                  ? "border-slate-800/90 hover:border-blue-500/50 hover:shadow-black/60" 
                  : "border-slate-200/90 hover:border-blue-300 hover:shadow-slate-300/40"
              }`}
            >
              {/* Full Image Preview */}
              <img
                src={wallpaper.imageUrl}
                alt={wallpaper.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />

              {/* Default Soft Gradient Overlay to ensure Title visibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent transition-opacity duration-200 group-hover:opacity-0" />

              {/* Title in Bottom Left with Decent Padding (Visible when not hovering) */}
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 transition-opacity duration-200 group-hover:opacity-0 pointer-events-none">
                <h3 className="font-serif font-bold text-base sm:text-lg text-white tracking-wide leading-snug drop-shadow-md">
                  {wallpaper.title}
                </h3>
              </div>

              {/* 
                ON HOVER: Subtle Darkening Around the Target Image 
                + Pop-Up / Dropdown Menu with Details, Type Icons, Game Name, and Save Button
              */}
              <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between">
                
                {/* Top Row: Game Name Badge & Save (Vault) Button */}
                <div className="flex items-center justify-between gap-2 transform -translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                  {/* Game Badge */}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono bg-black/70 text-blue-200 border border-blue-400/30 backdrop-blur-md capitalize">
                    <Gamepad2 className="w-3.5 h-3.5 text-blue-400" />
                    <span>{wallpaper.game.replace(/-/g, ' ')}</span>
                  </span>

                  {/* Save to Vault Button (Moved to on-hover widget) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      SoundEffects.playClick();
                      onToggleFavorite(wallpaper.id || wallpaper._id);
                    }}
                    className={`p-2 rounded-xl backdrop-blur-md border transition-all cursor-pointer ${
                      isFav
                        ? "bg-pink-950/80 text-pink-300 border-pink-500"
                        : "bg-black/60 text-slate-300 hover:text-white border-white/20 hover:border-pink-400/60"
                    }`}
                    title={isFav ? "Saved in Vault" : "Save to Vault"}
                  >
                    <Bookmark className={`w-4 h-4 ${isFav ? "fill-pink-400 text-pink-400" : ""}`} />
                  </button>
                </div>

                {/* Bottom Card: Title, Description, Type as Icons, and Quick Action */}
                <div className="space-y-3 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                  
                  <div>
                    <h3 className="font-serif font-bold text-base sm:text-lg text-white leading-snug tracking-wide">
                      {wallpaper.title}
                    </h3>

                    {/* Image Description snippet */}
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 mt-1">
                      {wallpaper.description || wallpaper.loreText || "High-resolution gaming wallpaper available in multiple formats."}
                    </p>
                  </div>

                  {/* Type / Category as Icons (No plain text as requested) + Stats */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs">
                    <div className="flex items-center gap-2">
                      {/* Category Icon Badge */}
                      <div className="px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 backdrop-blur-md">
                        {renderCategoryIcon(wallpaper.category)}
                      </div>

                      {/* Character indicator if present */}
                      {wallpaper.character && (
                        <span className="text-[11px] font-mono text-pink-300 px-2 py-1 rounded-lg bg-black/60 border border-white/10 truncate max-w-[110px]">
                          👤 {wallpaper.character}
                        </span>
                      )}
                    </div>

                    {/* Stats & Click prompt */}
                    <div className="flex items-center gap-3 font-mono text-xs text-slate-300">
                      <span className="flex items-center gap-1">
                        <Download className="w-3.5 h-3.5 text-blue-300" />
                        {wallpaper.stats?.downloads || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-pink-400" />
                        {wallpaper.stats?.likes || 0}
                      </span>
                    </div>
                  </div>

                  {/* Visual cue to click for full resolution popup */}
                  <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] font-mono text-blue-300 bg-blue-950/40 rounded-lg border border-blue-500/20">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Click to open full resolution & download</span>
                  </div>

                </div>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
