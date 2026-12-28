import React, { useState, useEffect, useRef } from 'react';
import { Wallpaper } from '../models/wallpaper_loader';
import { SANITY_GAMES, GameOption } from '../models/game_categories';
import { SanityService } from '../misllaneous/sanity_service';
import { RevealText } from '../widgets/RevealText';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import { ArrowRight, RefreshCw, Scan, Crop } from 'lucide-react';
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
  onSummonHeroBackground,
  onSelectWallpaper,
  featuredWallpapers,
}) => {
  const { isDark } = useTheme();
  const [heroFitMode, setHeroFitMode] = useState<'contain' | 'cover'>('cover');
  const [isHeroLoaded, setIsHeroLoaded] = useState(false);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  const isHeroUltrawide = SanityService.isUltrawideWallpaper(heroWallpaper);
  const heroDims = heroWallpaper?.metadata?.dimensions;
  const isHeroTallOrSquare = Boolean(heroDims?.aspectRatio && heroDims.aspectRatio < 1.6);
  const showHeroFitToggle = isHeroUltrawide || isHeroTallOrSquare;
  // Cap hero showcase at 1920w (max-w-5xl container is 1024px CSS wide; reserves 2560w for fullscreen modal).
  const heroSrc = heroWallpaper?.heroUrl || heroWallpaper?.previewUrl || heroWallpaper?.thumbnailUrl || '';
  const heroSrcSet = SanityService.buildResponsiveSrcSet(heroWallpaper, 1920);
  const heroLqip = heroWallpaper?.lqip || heroWallpaper?.metadata?.lqip;

  useEffect(() => {
    setIsHeroLoaded(false);
    setHeroFitMode(showHeroFitToggle ? 'contain' : 'cover');
    const img = heroImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsHeroLoaded(true);
    }
  }, [heroWallpaper?._id, heroSrc, showHeroFitToggle]);

  // Sort games alphabetically by title (excluding 'all')
  const sortedGames = [...SANITY_GAMES.filter(g => g.id !== 'all')].sort((a, b) => 
    a.title.localeCompare(b.title)
  );

  return (
    <div className="relative w-full overflow-hidden">
      
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center pt-10 pb-10 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Hero Content Container */}
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
          
          {/* Title */}
          <div className="space-y-3">
            <RevealText
              text="RYUJIN WALLPAPERS"
              className={`text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight font-serif ${
                isDark ? "text-zinc-100" : "text-pink-950"
              }`}
            />
            <p className={`max-w-xl mx-auto text-sm sm:text-base font-normal leading-relaxed ${
              isDark ? "text-zinc-300/80" : "text-pink-900/80"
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
              onClick={onExploreAll}
            >
              Browse Wallpapers
            </LiquidGlassButton>
          </div>

        </div>

        {/* Crisp Responsive Hero Showcase Frame */}
        {heroWallpaper && heroSrc && (
          <div className="relative z-10 w-full max-w-5xl mx-auto">
            <div
              onClick={() => onSelectWallpaper(heroWallpaper)}
              className={`group relative w-full overflow-hidden rounded-3xl cursor-pointer backdrop-blur-md transition-all duration-300 ${
                isHeroUltrawide ? "aspect-[21/9]" : "aspect-[16/9]"
              } ${
                isDark
                  ? "bg-[#0e0e10] shadow-[0_18px_50px_rgba(0,0,0,0.7)] ring-1 ring-white/12 hover:ring-[var(--accent-border-strong)]"
                  : "bg-pink-50/80 shadow-[0_18px_40px_rgba(244,114,182,0.2)] ring-1 ring-pink-200/70 hover:ring-pink-300"
              }`}
            >
              {heroLqip && (
                <img
                  src={heroLqip}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-105 opacity-75"
                />
              )}

              <img
                ref={heroImgRef}
                src={heroSrc}
                srcSet={heroSrcSet || undefined}
                sizes="(max-width: 1120px) 94vw, 1024px"
                alt={heroWallpaper.title}
                referrerPolicy="no-referrer"
                decoding="async"
                fetchPriority="high"
                onLoad={() => setIsHeroLoaded(true)}
                className={`relative z-10 w-full h-full transition-opacity duration-500 ${
                  isHeroLoaded ? "opacity-100" : "opacity-0"
                } ${heroFitMode === 'contain' ? "object-contain" : "object-cover object-center"}`}
              />

              <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

              {/* Showcase Caption & Framing Controls */}
              <div className="absolute inset-x-0 bottom-0 z-30 p-4 sm:p-5 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-serif font-bold text-sm sm:text-lg text-white truncate">
                    {heroWallpaper.title}
                  </p>
                  <p className={`text-[11px] font-mono mt-0.5 flex items-center gap-2 ${
                    isDark ? "text-zinc-300" : "text-pink-100"
                  }`}>
                    <span className="capitalize">{heroWallpaper.game.replace(/-/g, ' ')}</span>
                    {heroDims?.width && heroDims?.height && (
                      <span className="opacity-80">
                        · {heroDims.width} × {heroDims.height}
                      </span>
                    )}
                  </p>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {showHeroFitToggle && (
                    <button
                      onClick={() => setHeroFitMode((prev) => (prev === 'contain' ? 'cover' : 'contain'))}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-mono bg-black/65 text-zinc-200 hover:text-white ring-1 ring-white/15 backdrop-blur-md transition-colors cursor-pointer"
                      title={heroFitMode === 'contain' ? "Fill frame" : "Fit full frame"}
                    >
                      {heroFitMode === 'contain' ? <Scan className="w-3.5 h-3.5" /> : <Crop className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">{heroFitMode === 'contain' ? "Fit" : "Fill"}</span>
                    </button>
                  )}
                  {onSummonHeroBackground && (
                    <button
                      onClick={onSummonHeroBackground}
                      className="p-1.5 rounded-xl bg-black/65 text-zinc-200 hover:text-white ring-1 ring-white/15 backdrop-blur-md transition-colors cursor-pointer"
                      title="Show another wallpaper"
                      aria-label="Show another wallpaper"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Games Cards Section */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-xl sm:text-2xl font-serif font-bold ${
              isDark ? "text-zinc-100" : "text-pink-950"
            }`}>
              Games
            </h2>
          </div>
        </div>

        {/* 
          Game Cards Grid:
          - Alphabetical
          - No icons
          - No wallpaper count
        */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {sortedGames.map((game: GameOption) => {
            return (
              <div
                key={game.id}
                onClick={() => onSelectGame(game.id)}
                className={`group rounded-2xl p-4 sm:p-5 backdrop-blur-md transition-all duration-200 cursor-pointer flex items-center justify-between ${
                  isDark
                    ? "bg-[#151517]/75 shadow-[0_0_15px_rgba(0,0,0,0.45)] ring-1 ring-white/8 hover:ring-[var(--accent-border)] hover:bg-[#1e1e21]/85 hover:shadow-[0_0_20px_var(--accent-glow)]"
                    : "bg-white/70 shadow-[0_0_12px_rgba(244,114,182,0.12)] ring-1 ring-pink-200/50 hover:ring-pink-300 hover:bg-pink-50/70"
                }`}
              >
                {/* Game Title Clean Without Wallpaper Count */}
                <h3 className={`text-base font-serif font-semibold transition-colors ${
                  isDark ? "text-zinc-200 group-hover:text-white" : "text-pink-950 group-hover:text-pink-800"
                }`}>
                  {game.title}
                </h3>

                <ArrowRight className={`w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${
                  isDark ? "text-[var(--accent-hex)]" : "text-pink-500"
                }`} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Wallpapers Preview */}
      {featuredWallpapers.length > 0 && (
        <section className={`py-10 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto ${
          isDark ? "border-t border-white/8" : "border-t border-pink-200/40"
        }`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl sm:text-2xl font-serif font-bold ${
              isDark ? "text-zinc-100" : "text-pink-950"
            }`}>
              Featured Wallpapers
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredWallpapers.slice(0, 3).map((wallpaper) => {
              const cardLqip = wallpaper.lqip || wallpaper.metadata?.lqip;
              return (
                <div
                  key={wallpaper._id || wallpaper.id}
                  onClick={() => onSelectWallpaper(wallpaper)}
                  className={`group relative aspect-[16/10] rounded-2xl overflow-hidden backdrop-blur-md transition-all duration-300 cursor-pointer ${
                    isDark
                      ? "bg-[#121214] shadow-[0_0_20px_rgba(0,0,0,0.7)] ring-1 ring-white/10 hover:ring-[var(--accent-border-strong)] hover:shadow-[0_0_24px_var(--accent-glow)]"
                      : "bg-pink-50 shadow-[0_0_16px_rgba(244,114,182,0.18)] ring-1 ring-pink-200/60 hover:ring-pink-300"
                  }`}
                >
                  {cardLqip && (
                    <img
                      src={cardLqip}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-md"
                    />
                  )}
                  <img
                    src={wallpaper.thumbnailUrl}
                    alt={wallpaper.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="relative z-10 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Title Bottom Left with generous padding */}
                  <div className="absolute bottom-0 left-0 right-0 z-30 p-5">
                    <h4 className="font-serif font-bold text-base text-white tracking-wide truncate">
                      {wallpaper.title}
                    </h4>
                    <p className={`text-xs font-mono capitalize mt-0.5 ${
                      isDark ? "text-[var(--accent-text)] opacity-85" : "text-pink-200/90"
                    }`}>
                      {wallpaper.game.replace(/-/g, ' ')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
};
