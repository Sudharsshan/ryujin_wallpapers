import React, { useState, useEffect } from 'react';
import { Wallpaper, WallpaperFilterState } from '../models/wallpaper_loader';
import { SORT_OPTIONS, RESOLUTION_FILTERS, SANITY_CATEGORIES, SANITY_GAMES } from '../models/game_categories';
import { CustomDropDownMenu } from '../widgets/CustomDropDownMenu';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import { useTheme } from '../widgets/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bookmark,
  Eye,
  X,
  ListFilter,
  Download,
  Database,
  User,
  Sparkles,
  Mountain,
  Palette,
  Layers,
  ArrowUp,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp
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
}) => {
  const { isDark } = useTheme();
  const [hoveredWallpaperId, setHoveredWallpaperId] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Monitor scroll for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 280) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters = 
    filterState.game !== 'all' ||
    filterState.category !== 'all' ||
    filterState.character !== null ||
    filterState.searchQuery !== '' ||
    filterState.resolutionFilter !== null ||
    filterState.selectedTag !== null ||
    filterState.onlyFavorites;

  // Render intuitive icons only (no plain text) for category types
  const renderCategoryIconOnly = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'character':
        return (
          <span className={`p-1.5 rounded-lg inline-flex ${
            isDark ? "bg-blue-950/60 text-blue-300 ring-1 ring-blue-500/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
          }`} title="Type: Character">
            <User className="w-3.5 h-3.5" />
          </span>
        );
      case 'landscape':
        return (
          <span className={`p-1.5 rounded-lg inline-flex ${
            isDark ? "bg-emerald-950/60 text-emerald-300 ring-1 ring-emerald-500/20" : "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300/40"
          }`} title="Type: Landscape">
            <Mountain className="w-3.5 h-3.5" />
          </span>
        );
      case 'artwork':
        return (
          <span className={`p-1.5 rounded-lg inline-flex ${
            isDark ? "bg-indigo-950/60 text-indigo-300 ring-1 ring-indigo-500/20" : "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300/40"
          }`} title="Type: Artwork">
            <Palette className="w-3.5 h-3.5" />
          </span>
        );
      case 'event':
        return (
          <span className={`p-1.5 rounded-lg inline-flex ${
            isDark ? "bg-rose-950/60 text-rose-300 ring-1 ring-rose-500/20" : "bg-rose-100 text-rose-700 ring-1 ring-rose-300/40"
          }`} title="Type: Event">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
        );
      default:
        return (
          <span className={`p-1.5 rounded-lg inline-flex ${
            isDark ? "bg-blue-950/60 text-blue-300 ring-1 ring-blue-500/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
          }`} title="Type: Official">
            <Layers className="w-3.5 h-3.5" />
          </span>
        );
    }
  };

  // Water level animation key to trigger on filter changes
  const filterKey = `${filterState.game}-${filterState.category}-${filterState.sortBy}-${filterState.resolutionFilter}-${filterState.searchQuery}`;

  return (
    <div className="min-h-screen py-6 px-3 sm:px-6 lg:px-8 max-w-[1600px] mx-auto space-y-6">
      
      {/* 
        Unified Filter Section with Dedicated Subsections (Requirement 2, 3, 4)
        - Games moved inside filter section
        - Categories moved inside filter section
        - Dedicated sub sections indicating the user the type of filter they're selecting
        - NO number of images beside game name (Requirement 3)
        - Mobile collapsible toggle to hide/show filters in mobile view (Requirement 4)
        - Bleeding fade transition type borders instead of strict line style (Requirement 1)
      */}
      <section className={`p-4 sm:p-6 rounded-3xl backdrop-blur-2xl transition-colors ${
        isDark 
          ? "bg-[#091533]/85 shadow-[0_0_25px_rgba(3,7,22,0.6)] ring-1 ring-blue-500/15 text-blue-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        
        {/* Filter Section Header Bar */}
        <div className="flex items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${
              isDark ? "bg-[#112352] text-blue-400 ring-1 ring-blue-400/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
            }`}>
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-sm sm:text-base tracking-wide">
                Wallpaper Filters
              </h2>
              <span className={`text-[11px] font-mono block ${isDark ? "text-blue-300/60" : "text-pink-900/60"}`}>
                Showing <strong className={isDark ? "text-white" : "text-pink-950"}>{wallpapers.length}</strong> of {totalWallpapersCount} wallpapers
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile View: Toggle Button to Hide / Show Filters */}
            <button
              onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
              className={`md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                isDark 
                  ? "bg-[#132658] text-blue-200 ring-1 ring-blue-400/30" 
                  : "bg-pink-100 text-pink-900 ring-1 ring-pink-300/50"
              }`}
            >
              <span>{isMobileFiltersOpen ? "Hide Filters" : "Show Filters"}</span>
              {isMobileFiltersOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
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
                className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-mono cursor-pointer transition-colors ${
                  isDark ? "text-blue-300 hover:text-white" : "text-pink-800 hover:text-pink-950"
                }`}
              >
                <span>Reset</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Subsections Container: Always visible on md+, collapsible on mobile */}
        <div className={`${isMobileFiltersOpen ? 'block' : 'hidden md:block'} space-y-5 pt-3`}>
          
          {/* Subsection 1: Games (NO wallpaper counts, Requirement 3) */}
          <div className="space-y-2">
            <span className={`text-[11px] font-mono uppercase tracking-wider font-semibold block ${
              isDark ? "text-blue-400/80" : "text-pink-800/80"
            }`}>
              Game Universe
            </span>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {SANITY_GAMES.map((game) => {
                const isSelected = filterState.game === game.id;
                return (
                  <button
                    key={game.id}
                    onClick={() => onFilterChange({ game: game.id })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? isDark
                          ? "bg-[#1d3575] text-white shadow-[0_0_12px_rgba(59,130,246,0.35)] ring-1 ring-blue-400/50 font-semibold"
                          : "bg-pink-200/90 text-pink-950 shadow-[0_0_10px_rgba(244,114,182,0.3)] ring-1 ring-pink-400/50 font-semibold"
                        : isDark
                          ? "bg-[#0d1c42]/80 text-blue-200/80 shadow-[0_0_8px_rgba(4,10,28,0.3)] ring-1 ring-blue-500/10 hover:ring-blue-400/30 hover:bg-[#152a5e] hover:text-white"
                          : "bg-white/70 text-pink-900/80 shadow-[0_0_8px_rgba(244,114,182,0.1)] ring-1 ring-pink-200/50 hover:bg-pink-100/60 hover:text-pink-950"
                    }`}
                  >
                    {/* Clean Game Name without any image count */}
                    <span>{game.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subsection 2: Categories */}
          <div className="space-y-2">
            <span className={`text-[11px] font-mono uppercase tracking-wider font-semibold block ${
              isDark ? "text-blue-400/80" : "text-pink-800/80"
            }`}>
              Visual Category
            </span>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {SANITY_CATEGORIES.map((cat) => {
                const isSelected = filterState.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => onFilterChange({ category: cat.id })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? isDark
                          ? "bg-[#1d3575] text-white shadow-[0_0_12px_rgba(59,130,246,0.35)] ring-1 ring-blue-400/50 font-semibold"
                          : "bg-pink-200/90 text-pink-950 shadow-[0_0_10px_rgba(244,114,182,0.3)] ring-1 ring-pink-400/50 font-semibold"
                        : isDark
                          ? "bg-[#0d1c42]/80 text-blue-200/80 shadow-[0_0_8px_rgba(4,10,28,0.3)] ring-1 ring-blue-500/10 hover:ring-blue-400/30 hover:bg-[#152a5e] hover:text-white"
                          : "bg-white/70 text-pink-900/80 shadow-[0_0_8px_rgba(244,114,182,0.1)] ring-1 ring-pink-200/50 hover:bg-pink-100/60 hover:text-pink-950"
                    }`}
                  >
                    <span>{cat.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subsection 3: Sort & Resolutions */}
          <div className="space-y-2">
            <span className={`text-[11px] font-mono uppercase tracking-wider font-semibold block ${
              isDark ? "text-blue-400/80" : "text-pink-800/80"
            }`}>
              Display & Ordering
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Sort By Dropdown */}
              <CustomDropDownMenu
                label="Sort By"
                options={SORT_OPTIONS}
                selectedId={filterState.sortBy}
                onSelect={(sortId) => {
                  onFilterChange({ sortBy: sortId as any });
                }}
                icon={<ListFilter className="w-3.5 h-3.5" />}
                title="SORT ORDER"
              />

              {/* Resolution Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {RESOLUTION_FILTERS.map((r) => {
                  const isSelected = filterState.resolutionFilter === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        onFilterChange({ resolutionFilter: isSelected ? null : r.id });
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-mono cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? isDark
                            ? "bg-[#1d3575] text-white shadow-[0_0_12px_rgba(59,130,246,0.35)] ring-1 ring-blue-400/50 font-semibold"
                            : "bg-pink-200/90 text-pink-950 shadow-[0_0_10px_rgba(244,114,182,0.3)] ring-1 ring-pink-400/50 font-semibold"
                          : isDark
                            ? "bg-[#0d1c42]/80 text-blue-200/80 shadow-[0_0_8px_rgba(4,10,28,0.3)] ring-1 ring-blue-500/10 hover:ring-blue-400/30 hover:bg-[#152a5e] hover:text-white"
                            : "bg-white/70 text-pink-900/80 shadow-[0_0_8px_rgba(244,114,182,0.1)] ring-1 ring-pink-200/50 hover:bg-pink-100/60 hover:text-pink-950"
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

        {/* Active Filters Bar */}
        {hasActiveFilters && (
          <div className={`flex flex-wrap items-center gap-2 pt-3 mt-3 text-xs ${
            isDark ? "border-t border-blue-900/30" : "border-t border-pink-200/40"
          }`}>
            <span className={`font-mono text-[11px] ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
              Active Filters:
            </span>

            {filterState.game !== 'all' && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono ${
                isDark ? "bg-[#15295c] text-blue-200 ring-1 ring-blue-400/30" : "bg-pink-100 text-pink-800 ring-1 ring-pink-300/40"
              }`}>
                Game: {filterState.game}
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ game: 'all' })} />
              </span>
            )}

            {filterState.category !== 'all' && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono ${
                isDark ? "bg-[#15295c] text-blue-200 ring-1 ring-blue-400/30" : "bg-pink-100 text-pink-800 ring-1 ring-pink-300/40"
              }`}>
                Category: {filterState.category}
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ category: 'all' })} />
              </span>
            )}

            {filterState.searchQuery && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono ${
                isDark ? "bg-[#15295c] text-blue-200 ring-1 ring-blue-400/30" : "bg-pink-100 text-pink-800 ring-1 ring-pink-300/40"
              }`}>
                "{filterState.searchQuery}"
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ searchQuery: '' })} />
              </span>
            )}

            {filterState.resolutionFilter && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono ${
                isDark ? "bg-[#15295c] text-blue-200 ring-1 ring-blue-400/30" : "bg-pink-100 text-pink-800 ring-1 ring-pink-300/40"
              }`}>
                Res: {filterState.resolutionFilter}
                <X className="w-3 h-3 cursor-pointer opacity-70 hover:opacity-100" onClick={() => onFilterChange({ resolutionFilter: null })} />
              </span>
            )}

            {filterState.onlyFavorites && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono ${
                isDark ? "bg-[#15295c] text-blue-200 ring-1 ring-blue-400/30" : "bg-pink-100 text-pink-800 ring-1 ring-pink-300/40"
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
                isDark ? "text-blue-300 hover:text-white" : "text-pink-800 hover:text-pink-950"
              }`}
            >
              Clear all
            </button>
          </div>
        )}

      </section>

      {/* Empty State */}
      {wallpapers.length === 0 && (
        <div className={`py-12 px-6 text-center space-y-4 max-w-md mx-auto rounded-3xl backdrop-blur-xl ${
          isDark ? "bg-[#0b1736]/80 ring-1 ring-blue-500/15" : "bg-white/75 ring-1 ring-pink-200/60 shadow-sm"
        }`}>
          <div className={`p-4 rounded-2xl w-14 h-14 mx-auto flex items-center justify-center ${
            isDark ? "bg-[#10214c] text-blue-400 ring-1 ring-blue-400/20" : "bg-pink-100 text-pink-600 ring-1 ring-pink-300/40"
          }`}>
            <Database className="w-6 h-6" />
          </div>

          <div>
            <h3 className={`text-lg font-serif font-bold ${isDark ? "text-blue-50" : "text-pink-950"}`}>
              No Matching Wallpapers
            </h3>
            <p className={`text-xs mt-1 ${isDark ? "text-blue-200/70" : "text-pink-900/70"}`}>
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
        Image Tiles Grid:
        - In mobile view shrink cards to allow max of 2 per row in portrait & landscape (Requirement 7)
          -> grid-cols-2 for mobile screens (< md)
          -> md:grid-cols-3, lg:grid-cols-3, xl:grid-cols-4 for wide & big screens
        - Bleeding fade transition edges instead of strict 1px line (Requirement 1)
        - Like count COMPLETELY REMOVED (Requirement 12)
        - Water level rise animation on render / scrolling / filter change
      */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
        {wallpapers.map((wallpaper, index) => {
          const wallpaperId = wallpaper._id || wallpaper.id;
          const isFav = favorites.includes(wallpaper.id) || favorites.includes(wallpaper._id);
          const isHovered = hoveredWallpaperId === wallpaperId;

          return (
            <motion.div
              key={`${filterKey}-${wallpaperId}`}
              initial={{ opacity: 0, y: 35, clipPath: 'inset(100% 0% 0% 0%)' }}
              whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{
                duration: 0.5,
                delay: (index % 8) * 0.05,
                ease: [0.16, 1, 0.3, 1] // smooth fluid water rise curve
              }}
              className="relative"
              onMouseEnter={() => setHoveredWallpaperId(wallpaperId)}
              onMouseLeave={() => setHoveredWallpaperId(null)}
            >
              {/* Main Image Tile with Bleeding Fade Edges */}
              <div
                onClick={() => onSelectWallpaper(wallpaper)}
                className={`group relative aspect-[16/10] rounded-2xl overflow-hidden cursor-pointer backdrop-blur-md transition-all duration-300 ${
                  isDark 
                    ? "shadow-[0_0_15px_rgba(2,6,23,0.7)] ring-1 ring-blue-500/15 hover:ring-blue-400/50 hover:shadow-[0_0_22px_rgba(59,130,246,0.3)]" 
                    : "shadow-[0_0_12px_rgba(244,114,182,0.18)] ring-1 ring-pink-200/60 hover:ring-pink-400/60 hover:shadow-[0_0_20px_rgba(244,114,182,0.25)]"
                }`}
              >
                {/* Full Image Preview */}
                <img
                  src={wallpaper.imageUrl}
                  alt={wallpaper.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-500 ${
                    isHovered ? 'scale-105 brightness-95' : 'scale-100'
                  }`}
                  loading="lazy"
                />

                {/* Soft gradient to ensure Title visibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />

                {/* Title at Bottom Left with Adaptive Padding */}
                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5 pointer-events-none">
                  <h3 className="font-serif font-bold text-xs sm:text-base text-white tracking-wide leading-snug drop-shadow-md line-clamp-1">
                    {wallpaper.title}
                  </h3>
                </div>

                {/* Subtle visual hover cue overlay */}
                {isHovered && (
                  <div className="absolute inset-0 bg-black/20 transition-opacity pointer-events-none" />
                )}
              </div>

              {/* 
                Pop-Up Metadata Widget Below the Image on Hover
                - Displays metadata below the image in a dedicated pop-up widget
                - Game name is JUST TEXT (plain text, not box-styled)
                - Type represented as ICONS only
                - Like count COMPLETELY REMOVED (Requirement 12)
                - Bleeding fade edges
              */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className={`absolute z-30 left-0 right-0 top-full mt-2 p-3 sm:p-4 rounded-2xl backdrop-blur-2xl shadow-2xl transition-all ${
                      isDark
                        ? "bg-[#08122d]/95 shadow-[0_15px_35px_rgba(2,6,23,0.9)] ring-1 ring-blue-500/25 text-blue-100"
                        : "bg-white/95 shadow-[0_15px_30px_rgba(244,114,182,0.25)] ring-1 ring-pink-200/80 text-pink-950"
                    }`}
                  >
                    {/* Top Row: Game Name (JUST TEXT) & Save (Vault) Button */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {/* Game name as plain text */}
                      <span className={`text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider capitalize truncate ${
                        isDark ? "text-blue-300" : "text-pink-700"
                      }`}>
                        {wallpaper.game.replace(/-/g, ' ')}
                      </span>

                      {/* Save to Vault Button in pop-up */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(wallpaper.id || wallpaper._id);
                        }}
                        className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                          isFav
                            ? isDark ? "bg-blue-600 text-white ring-1 ring-blue-400" : "bg-pink-500 text-white ring-1 ring-pink-400"
                            : isDark
                              ? "bg-[#10224d] text-blue-300 hover:text-white ring-1 ring-blue-500/20 hover:ring-blue-400/40"
                              : "bg-pink-50 text-pink-700 hover:text-pink-900 ring-1 ring-pink-200"
                        }`}
                        title={isFav ? "Saved in Vault" : "Save to Vault"}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isFav ? "fill-current" : ""}`} />
                      </button>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-1 mb-2">
                      <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight line-clamp-1">
                        {wallpaper.title}
                      </h4>
                      <p className={`text-[10px] sm:text-[11px] leading-relaxed line-clamp-2 ${
                        isDark ? "text-blue-200/70" : "text-pink-900/70"
                      }`}>
                        {wallpaper.description || wallpaper.loreText || "High-resolution wallpaper available in 4K original quality."}
                      </p>
                    </div>

                    {/* Bottom Row: Category / Character Icon (No Plain Text) + Downloads ONLY (Like count removed) */}
                    <div className={`flex items-center justify-between pt-2 border-t text-xs ${
                      isDark ? "border-blue-900/30" : "border-pink-200/40"
                    }`}>
                      <div className="flex items-center gap-1.5">
                        {/* Type as Icon Only */}
                        {renderCategoryIconOnly(wallpaper.category)}

                        {/* Character icon indicator if character present */}
                        {wallpaper.character && (
                          <span
                            className={`p-1.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-mono ${
                              isDark ? "bg-blue-950/60 text-blue-300 ring-1 ring-blue-500/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
                            }`}
                            title={`Character: ${wallpaper.character}`}
                          >
                            <User className="w-3.5 h-3.5" />
                            <span className="truncate max-w-[70px] sm:max-w-[90px]">{wallpaper.character}</span>
                          </span>
                        )}
                      </div>

                      {/* Stats: Downloads ONLY (Like count completely removed as per user request 12) */}
                      <div className="flex items-center font-mono text-[11px]">
                        <span className={`flex items-center gap-1 ${isDark ? "text-blue-300/80" : "text-pink-700"}`}>
                          <Download className="w-3 h-3" />
                          {wallpaper.stats?.downloads || 0}
                        </span>
                      </div>
                    </div>

                    {/* Click prompt */}
                    <button
                      onClick={() => onSelectWallpaper(wallpaper)}
                      className={`w-full mt-2.5 py-1.5 px-2 rounded-xl text-[10px] sm:text-[11px] font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isDark
                          ? "bg-[#122452] hover:bg-[#1a3272] text-blue-200 ring-1 ring-blue-400/30"
                          : "bg-pink-50 hover:bg-pink-100 text-pink-900 ring-1 ring-pink-200"
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Full Resolution</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* 
        Scroll to Top Floating Button with Respective Hint
      */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            className="fixed bottom-6 right-6 z-40 flex items-center gap-2 group"
          >
            {/* Respective Hint Badge */}
            <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium backdrop-blur-md shadow-md transition-opacity pointer-events-none opacity-0 group-hover:opacity-100 ${
              isDark
                ? "bg-[#091535]/90 text-blue-200 ring-1 ring-blue-400/30"
                : "bg-white/90 text-pink-900 ring-1 ring-pink-300/50"
            }`}>
              Back to top
            </span>

            {/* Floating Navigation Button with Bleeding Fade Edge */}
            <button
              onClick={scrollToTop}
              className={`p-3 rounded-2xl shadow-2xl backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center ${
                isDark
                  ? "bg-[#142654] text-blue-100 shadow-[0_0_20px_rgba(59,130,246,0.35)] ring-1 ring-blue-400/40 hover:bg-[#1b3472]"
                  : "bg-white text-pink-800 shadow-[0_0_18px_rgba(244,114,182,0.35)] ring-1 ring-pink-300 hover:bg-pink-50"
              }`}
              title="Navigate to top"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
