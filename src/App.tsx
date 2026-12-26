/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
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
  const bgImg = heroWallpaper?.previewUrl || heroWallpaper?.thumbnailUrl;

  return (
    <div className={`min-h-screen relative flex flex-col justify-between transition-colors duration-200 overflow-x-hidden ${
      isDark
        ? "bg-[#0a0a0b] text-zinc-100 selection:bg-[var(--accent-muted)] selection:text-white"
        : "bg-[#fff8fa] text-pink-950 selection:bg-pink-300/40 selection:text-pink-950"
    }`}>
      
      {/* 
        Background Wallpaper (Requirement 6)
        - Removed the colour mask entirely.
        - Dimmed according to brightness to ensure high contrast, clarity, and readability.
      */}
      {bgImg && (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src={bgImg}
            alt="Atmospheric Realm"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-center scale-105 transition-all duration-700 ${
              isDark 
                ? "brightness-[0.38] contrast-[1.05]" 
                : "brightness-[0.72] contrast-[0.98] opacity-45"
            }`}
          />
          {/* Neutral dim overlay without any color mask */}
          <div className={`absolute inset-0 ${
            isDark ? "bg-black/20" : "bg-black/5"
          }`} />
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
