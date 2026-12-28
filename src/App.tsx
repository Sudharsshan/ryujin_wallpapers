/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Wallpaper, WallpaperFilterState } from './models/wallpaper_loader';
import { SanityService } from './misllaneous/sanity_service';
import { SpotlightEffect } from './misllaneous/spotlight_painter';
import { CustomAppBar } from './widgets/CustomAppBar';
import { ImagePopUp } from './widgets/ImagePopUp';
import { CreditsModal, FooterCredits } from './widgets/Credits';
import { LandingPage } from './pages/LandingPage';
import { WallpapersPage } from './pages/WallpapersPage';
import { SettingsPage } from './pages/SettingsPage';
import { ThemeProvider, useTheme } from './widgets/ThemeContext';

function MainApp() {
  const { isDark, setAccentFromWallpaper } = useTheme();
  const [activeTab, setActiveTab] = useState<'home' | 'wallpapers' | 'settings'>('home');
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [gameCounts, setGameCounts] = useState<Record<string, number>>({});
  const [heroWallpaper, setHeroWallpaper] = useState<Wallpaper | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedWallpaper, setSelectedWallpaper] = useState<Wallpaper | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isBackdropLoaded, setIsBackdropLoaded] = useState<boolean>(false);
  const backdropImgRef = useRef<HTMLImageElement | null>(null);
  
  // Modals state
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);

  // Schema-aligned Filter state
  const [filterState, setFilterState] = useState<WallpaperFilterState>({
    game: 'all',
    category: 'all',
    character: null,
    searchQuery: '',
    sortBy: 'downloads',
    dominantColor: null,
    resolutionFilter: null,
    selectedTag: null,
    onlyFavorites: false,
    onlyFeatured: false,
    onlyPublished: true,
  });

  // Load dataset from Sanity
  const loadData = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    try {
      const data = await SanityService.getWallpapers(filterState, forceRefresh);
      setWallpapers(data);
      setTotalCount(SanityService.getTotalCount());
      setGameCounts(SanityService.getGameCounts());
      const favs = SanityService.getFavorites();
      setFavorites(favs);

      if (data.length > 0 && !heroWallpaper) {
        setHeroWallpaper(SanityService.getRandomHero());
      }
    } catch (err) {
      console.error("Error loading Sanity wallpapers:", err);
    } finally {
      setIsLoading(false);
    }
  }, [filterState, heroWallpaper]);

  // Open a shared wallpaper link (?id=<wallpaperId>) when wallpapers finish loading
  useEffect(() => {
    if (typeof window === 'undefined' || wallpapers.length === 0 || selectedWallpaper) return;
    const sharedId = new URLSearchParams(window.location.search).get('id');
    if (!sharedId) return;
    const match = wallpapers.find(w => w._id === sharedId || w.id === sharedId);
    if (match) {
      setActiveTab('wallpapers');
      setSelectedWallpaper(match);
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
    }
  }, [wallpapers, selectedWallpaper]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep dark mode highlight color synced to the displayed home page wallpaper
  useEffect(() => {
    setAccentFromWallpaper(heroWallpaper);
  }, [heroWallpaper, setAccentFromWallpaper]);

  // Global search handler: resets custom filters and directs to wallpapers
  const handleGlobalSearch = (query: string) => {
    setFilterState({
      game: 'all',
      category: 'all',
      character: null,
      searchQuery: query,
      sortBy: 'downloads',
      dominantColor: null,
      resolutionFilter: null,
      selectedTag: null,
      onlyFavorites: false,
      onlyFeatured: false,
      onlyPublished: true,
    });
    if (activeTab !== 'wallpapers') {
      setActiveTab('wallpapers');
    }
  };

  const handleFilterChange = (updated: Partial<WallpaperFilterState>) => {
    setFilterState(prev => ({ ...prev, ...updated }));
    if (activeTab !== 'wallpapers') {
      setActiveTab('wallpapers');
    }
  };

  const handleToggleFavorite = (id: string) => {
    const updatedFavs = SanityService.toggleFavorite(id);
    setFavorites(updatedFavs);
  };

  const handleClearFavorites = () => {
    try {
      localStorage.removeItem('ryujin_favs');
    } catch (e) {}
    setFavorites([]);
  };

  const handleSummonHeroBackground = () => {
    const newHero = SanityService.getRandomHero(heroWallpaper?.id || heroWallpaper?._id);
    setHeroWallpaper(newHero);
  };

  const handleRefreshSanity = () => {
    loadData(true);
  };

  const featuredWallpapers = wallpapers.filter(w => w.featured);
  // Decoupled ambient backdrop: capped at 1280w (never fetches 1920w/2560w behind blur/vignette).
  const ambientBackdropSrc = heroWallpaper?.previewUrl || heroWallpaper?.thumbnailUrl || '';
  const ambientBackdropSrcSet = SanityService.buildResponsiveSrcSet(heroWallpaper, 1280);
  const ambientLqip = heroWallpaper?.lqip || heroWallpaper?.metadata?.lqip;

  useEffect(() => {
    setIsBackdropLoaded(false);
    const img = backdropImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsBackdropLoaded(true);
    }
  }, [heroWallpaper?._id, ambientBackdropSrc]);

  return (
    <div className={`min-h-screen relative flex flex-col justify-between transition-colors duration-200 overflow-x-hidden ${
      isDark
        ? "bg-[#0a0a0b] text-zinc-100 selection:bg-[var(--accent-muted)] selection:text-white"
        : "bg-[#fff8fa] text-pink-950 selection:bg-pink-300/40 selection:text-pink-950"
    }`}>
      
      {/* Decoupled Ambient Backdrop: LQIP first, smooth fade-in, no scale-105 upscaling */}
      {ambientBackdropSrc && (
        <div className={`fixed inset-0 z-0 pointer-events-none overflow-hidden ${isDark ? "bg-[#0a0a0b]" : "bg-[#fff8fa]"}`}>
          {ambientLqip && (
            <img
              src={ambientLqip}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-cover object-center blur-2xl transition-opacity duration-500 ${
                isDark ? "brightness-[0.34]" : "brightness-[0.72] opacity-40"
              }`}
            />
          )}
          <img
            ref={backdropImgRef}
            src={ambientBackdropSrc}
            srcSet={ambientBackdropSrcSet || undefined}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            decoding="async"
            fetchPriority="low"
            onLoad={() => setIsBackdropLoaded(true)}
            className={`absolute inset-0 w-full h-full object-cover object-center blur-[3px] transition-opacity duration-700 ${
              isBackdropLoaded ? "opacity-100" : "opacity-0"
            } ${
              isDark
                ? "brightness-[0.36] contrast-[1.04]"
                : "brightness-[0.74] contrast-[0.98] opacity-40"
            }`}
          />
          {/* Neutral radial vignette & scrim overlay */}
          <div
            className={`absolute inset-0 ${
              isDark
                ? "bg-[radial-gradient(ellipse_at_center,rgba(10,10,11,0.12)_0%,rgba(10,10,11,0.62)_65%,rgba(10,10,11,0.92)_100%)]"
                : "bg-[radial-gradient(ellipse_at_center,rgba(255,248,250,0.18)_0%,rgba(255,248,250,0.55)_70%,rgba(255,248,250,0.85)_100%)]"
            }`}
          />
        </div>
      )}

      {/* 
        Spotlight Effect: Subtle, limited only to home page
      */}
      {activeTab === 'home' && <SpotlightEffect size={280} />}

      {/* Top Application Bar with Navigation, Title, and Hamburger Menu */}
      <CustomAppBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchQuery={filterState.searchQuery}
        onSearchChange={handleGlobalSearch}
        wallpapersCount={totalCount}
        favoritesCount={favorites.length}
        onOpenVault={() => {
          handleFilterChange({ onlyFavorites: true });
        }}
      />

      {/* Main View Router */}
      <main className="relative z-10 flex-1 w-full">
        {activeTab === 'home' && (
          <LandingPage
            heroWallpaper={heroWallpaper}
            onExploreAll={() => setActiveTab('wallpapers')}
            onSelectGame={(gameId) => handleFilterChange({ game: gameId })}
            onSummonHeroBackground={handleSummonHeroBackground}
            onSelectWallpaper={(w) => setSelectedWallpaper(w)}
            featuredWallpapers={featuredWallpapers}
            totalWallpapersCount={totalCount}
            gameCounts={gameCounts}
          />
        )}

        {activeTab === 'wallpapers' && (
          <WallpapersPage
            wallpapers={wallpapers}
            filterState={filterState}
            onFilterChange={handleFilterChange}
            onSelectWallpaper={(w) => setSelectedWallpaper(w)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            totalWallpapersCount={totalCount}
            gameCounts={gameCounts}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            totalWallpapersCount={totalCount}
            onRefreshSanity={handleRefreshSanity}
            isLoading={isLoading}
            onClearFavorites={handleClearFavorites}
            favoritesCount={favorites.length}
          />
        )}
      </main>

      {/* Footer Credits */}
      <div className="relative z-10">
        <FooterCredits onOpenCredits={() => setIsCreditsOpen(true)} />
      </div>

      {/* High Res Wallpaper PopUp Modal */}
      <ImagePopUp
        wallpaper={selectedWallpaper}
        onClose={() => setSelectedWallpaper(null)}
        isFavorite={selectedWallpaper ? (favorites.includes(selectedWallpaper.id) || favorites.includes(selectedWallpaper._id)) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Credits & Architecture Modal */}
      <CreditsModal
        isOpen={isCreditsOpen}
        onClose={() => setIsCreditsOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}
