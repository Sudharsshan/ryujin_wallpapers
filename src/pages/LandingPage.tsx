import React from 'react';
import { Wallpaper } from '../models/wallpaper_loader';
import { SANITY_GAMES, GameOption } from '../models/game_categories';
import { RevealText } from '../widgets/RevealText';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import { ArrowRight } from 'lucide-react';
import { useTheme } from '../widgets/ThemeContext';

interface LandingPageProps {
  heroWallpaper: Wallpaper | null;
  onExploreAll: () => void;
  onSelectGame: (gameId: string) => void;
  onSummonHeroBackground?: () => void;
  onSelectWallpaper: (wallpaper: Wallpaper) => void;
  featuredWallpapers: Wallpaper[];
  totalWallpapersCount?: number;
  gameCounts?: Record<string, number>;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onExploreAll,
  onSelectGame,
  onSelectWallpaper,
  featuredWallpapers,
}) => {
  const { isDark } = useTheme();

  // Sort games alphabetically by title (excluding 'all')
  const sortedGames = [...SANITY_GAMES.filter(g => g.id !== 'all')].sort((a, b) => 
    a.title.localeCompare(b.title)
  );

  return (
    <div className="relative w-full overflow-hidden">
      
      {/* Hero Section */}
      <section className="relative min-h-[50vh] sm:min-h-[55vh] flex items-center justify-center pt-8 pb-12 px-4 sm:px-6 lg:px-8">
        
        {/* Hero Content Container */}
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6 my-auto">
          
          {/* Title */}
          <div className="space-y-3">
            <RevealText
              text="RYUJIN WALLPAPERS"
              className={`text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight font-serif ${
                isDark ? "text-blue-50" : "text-pink-950"
              }`}
            />
            <p className={`max-w-xl mx-auto text-sm sm:text-base font-normal leading-relaxed ${
              isDark ? "text-blue-200/80" : "text-pink-900/80"
            }`}>
              Curated collection of 4K, ultrawide, and portrait wallpapers from beloved gaming universes.
            </p>
          </div>

          {/* Action Button: No wallpaper count in button */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <LiquidGlassButton
              variant="accent"
              size="lg"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={onExploreAll}
            >
              Browse Wallpapers
            </LiquidGlassButton>
          </div>

        </div>
      </section>

      {/* Games Cards Section */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-xl sm:text-2xl font-serif font-bold ${
              isDark ? "text-blue-50" : "text-pink-950"
            }`}>
              Games
            </h2>
          </div>
          <button
            onClick={onExploreAll}
            className={`text-xs font-mono flex items-center gap-1 cursor-pointer transition-colors ${
              isDark ? "text-blue-300/80 hover:text-white" : "text-pink-800/80 hover:text-pink-950"
            }`}
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 
          Game Cards Grid:
          - Alphabetical
          - No icons
          - Wallpaper count REMOVED (Requirement 8)
          - Bleeding fade edges instead of strict 1px line (Requirement 1)
        */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {sortedGames.map((game: GameOption) => {
            return (
              <div
                key={game.id}
                onClick={() => onSelectGame(game.id)}
                className={`group rounded-2xl p-4 sm:p-5 backdrop-blur-md transition-all duration-200 cursor-pointer flex items-center justify-between ${
                  isDark
                    ? "bg-[#0c193c]/70 shadow-[0_0_15px_rgba(4,10,28,0.5)] ring-1 ring-blue-500/15 hover:ring-blue-400/40 hover:bg-[#132454]/80"
                    : "bg-white/70 shadow-[0_0_12px_rgba(244,114,182,0.12)] ring-1 ring-pink-200/50 hover:ring-pink-300 hover:bg-pink-50/70"
                }`}
              >
                {/* Game Title Clean Without Wallpaper Count */}
                <h3 className={`text-base font-serif font-semibold transition-colors ${
                  isDark ? "text-blue-100 group-hover:text-white" : "text-pink-950 group-hover:text-pink-800"
                }`}>
                  {game.title}
                </h3>

                <ArrowRight className={`w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${
                  isDark ? "text-blue-400" : "text-pink-500"
                }`} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Wallpapers Preview */}
      {featuredWallpapers.length > 0 && (
        <section className={`py-10 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto ${
          isDark ? "border-t border-blue-900/30" : "border-t border-pink-200/40"
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl sm:text-2xl font-serif font-bold ${
              isDark ? "text-blue-50" : "text-pink-950"
            }`}>
              Featured Wallpapers
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredWallpapers.slice(0, 3).map((wallpaper) => (
              <div
                key={wallpaper._id || wallpaper.id}
                onClick={() => onSelectWallpaper(wallpaper)}
                className={`group relative aspect-[16/10] rounded-2xl overflow-hidden backdrop-blur-md transition-all duration-300 cursor-pointer ${
                  isDark
                    ? "shadow-[0_0_20px_rgba(2,6,23,0.7)] ring-1 ring-blue-500/20 hover:ring-blue-400/50"
                    : "shadow-[0_0_16px_rgba(244,114,182,0.18)] ring-1 ring-pink-200/60 hover:ring-pink-300"
                }`}
              >
                <img
                  src={wallpaper.thumbnailUrl || wallpaper.imageUrl}
                  alt={wallpaper.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Title Bottom Left with generous padding */}
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h4 className="font-serif font-bold text-base text-white tracking-wide truncate">
                    {wallpaper.title}
                  </h4>
                  <p className="text-xs font-mono text-blue-200/80 capitalize mt-0.5">
                    {wallpaper.game.replace(/-/g, ' ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
};
