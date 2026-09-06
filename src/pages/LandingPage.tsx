import React from 'react';
import { Wallpaper } from '../models/wallpaper_loader';
import { SANITY_GAMES, GameOption } from '../models/game_categories';
import { RevealText } from '../widgets/RevealText';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import { SoundEffects } from '../widgets/SoundEffects';
import { ArrowRight, Gamepad2, Sparkles, Compass, Building2, Trees, Shapes, ShieldAlert, Zap, Sword } from 'lucide-react';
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
  heroWallpaper,
  onExploreAll,
  onSelectGame,
  onSelectWallpaper,
  featuredWallpapers,
  totalWallpapersCount = 0,
  gameCounts = {},
}) => {
  const { isDark } = useTheme();

  const getGameIcon = (iconName: string) => {
    switch (iconName) {
      case 'Compass': return <Compass className="w-5 h-5" />;
      case 'Building2': return <Building2 className="w-5 h-5" />;
      case 'Trees': return <Trees className="w-5 h-5" />;
      case 'Shapes': return <Shapes className="w-5 h-5" />;
      case 'ShieldAlert': return <ShieldAlert className="w-5 h-5" />;
      case 'Zap': return <Zap className="w-5 h-5" />;
      case 'Sword': return <Sword className="w-5 h-5" />;
      case 'Sparkles':
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className="relative w-full overflow-hidden">
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] sm:min-h-[65vh] flex items-center justify-center pt-10 pb-16 px-4 sm:px-6 lg:px-8">
        
        {/* Hero Content Container */}
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6 sm:space-y-8 my-auto">
          
          {/* Minimalist Subtitle Indicator */}
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono backdrop-blur-md border ${
            isDark
              ? "bg-blue-950/40 border-blue-800/40 text-blue-300"
              : "bg-blue-50/80 border-blue-200 text-blue-700"
          }`}>
            <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
            <span>High-Resolution RPG & Anime Archive</span>
          </div>

          {/* Title */}
          <div className="space-y-3">
            <RevealText
              text="RYUJIN WALLPAPERS"
              className={`text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight font-serif ${
                isDark ? "text-slate-100" : "text-slate-900"
              }`}
            />
            <p className={`max-w-xl mx-auto text-sm sm:text-base font-normal leading-relaxed ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}>
              Curated collection of 4K, ultrawide, and portrait wallpapers from beloved gaming universes.
            </p>
          </div>

          {/* Action Button */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <LiquidGlassButton
              variant="accent"
              size="lg"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={() => {
                SoundEffects.playClick();
                onExploreAll();
              }}
            >
              Browse Wallpapers ({totalWallpapersCount})
            </LiquidGlassButton>
          </div>

          {/* Minimal Stats */}
          <div className={`pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto border backdrop-blur-md p-3.5 rounded-2xl ${
            isDark
              ? "bg-[#0f1526]/60 border-slate-800/80"
              : "bg-white/70 border-slate-200/90 shadow-xs"
          }`}>
            <div>
              <div className={`text-xl font-mono font-bold ${isDark ? "text-blue-300" : "text-blue-600"}`}>
                {totalWallpapersCount}
              </div>
              <div className={`text-[11px] font-mono uppercase ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Wallpapers
              </div>
            </div>
            <div>
              <div className={`text-xl font-mono font-bold ${isDark ? "text-pink-300" : "text-pink-600"}`}>
                4K & Ultra HD
              </div>
              <div className={`text-[11px] font-mono uppercase ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Original Quality
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className={`text-xl font-mono font-bold ${isDark ? "text-blue-200" : "text-blue-700"}`}>
                7 Universes
              </div>
              <div className={`text-[11px] font-mono uppercase ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Game Realms
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Game Worlds Minimal Cards Section */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-xl sm:text-2xl font-serif font-bold ${
              isDark ? "text-slate-100" : "text-slate-900"
            }`}>
              Game Universes
            </h2>
          </div>
          <button
            onClick={onExploreAll}
            className={`text-xs font-mono flex items-center gap-1 cursor-pointer transition-colors ${
              isDark ? "text-slate-400 hover:text-slate-100" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Minimal Game Cards Grid - Only Game Name and Wallpaper Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SANITY_GAMES.filter(g => g.id !== 'all').map((game: GameOption) => {
            const count = gameCounts[game.id] ?? 0;
            return (
              <div
                key={game.id}
                onClick={() => {
                  SoundEffects.playClick();
                  onSelectGame(game.id);
                }}
                className={`group rounded-2xl border p-4 backdrop-blur-md transition-all duration-200 cursor-pointer flex items-center justify-between ${
                  isDark
                    ? "bg-[#0f1526]/70 border-slate-800 hover:border-blue-500/50 hover:bg-[#131b30]/80"
                    : "bg-white/80 border-slate-200 hover:border-blue-300 hover:bg-white shadow-xs"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl border transition-colors ${
                    isDark 
                      ? "bg-slate-900/80 border-slate-800 text-blue-300 group-hover:text-pink-300" 
                      : "bg-blue-50 border-blue-200 text-blue-600 group-hover:text-pink-600"
                  }`}>
                    {getGameIcon(game.iconName)}
                  </div>

                  <h3 className={`text-base font-serif font-semibold transition-colors ${
                    isDark ? "text-slate-100 group-hover:text-blue-200" : "text-slate-900 group-hover:text-blue-700"
                  }`}>
                    {game.title}
                  </h3>
                </div>

                {/* Wallpaper Number Badge */}
                <span className={`text-xs font-mono px-2.5 py-1 rounded-full border ${
                  isDark
                    ? "bg-slate-900/80 text-pink-300 border-slate-800 group-hover:border-pink-500/40"
                    : "bg-pink-50 text-pink-700 border-pink-200 group-hover:border-pink-300"
                }`}>
                  {count} {count === 1 ? 'wallpaper' : 'wallpapers'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Wallpapers Preview */}
      {featuredWallpapers.length > 0 && (
        <section className={`py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t ${
          isDark ? "border-slate-800/80" : "border-slate-200/80"
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl sm:text-2xl font-serif font-bold ${
              isDark ? "text-slate-100" : "text-slate-900"
            }`}>
              Featured Wallpapers
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredWallpapers.slice(0, 3).map((wallpaper) => (
              <div
                key={wallpaper._id || wallpaper.id}
                onClick={() => {
                  SoundEffects.playClick();
                  onSelectWallpaper(wallpaper);
                }}
                className={`group relative aspect-[16/10] rounded-2xl border overflow-hidden backdrop-blur-md transition-all duration-200 cursor-pointer ${
                  isDark
                    ? "border-slate-800 hover:border-pink-500/40"
                    : "border-slate-200 hover:border-pink-300 shadow-xs"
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
                  <p className="text-xs font-mono text-slate-300 capitalize mt-0.5">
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
