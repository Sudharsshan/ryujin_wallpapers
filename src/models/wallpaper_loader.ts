export type SanityGame = 
  | 'wuthering-waves'
  | 'genshin-impact'
  | 'honkai-star-rail'
  | 'honkai-impact-3rd'
  | 'zenless-zone-zero'
  | 'arknights-endfield'
  | 'others';

export type SanityCategory = 
  | 'character'
  | 'landscape'
  | 'artwork'
  | 'event'
  | 'other';

export interface SanityImageHotspot {
  x: number;
  y: number;
  height: number;
  width: number;
}

export interface SanityPaletteSwatch {
  background?: string;
  foreground?: string;
  population?: number;
  title?: string;
}

export interface SanityImagePalette {
  dominant?: SanityPaletteSwatch;
  vibrant?: SanityPaletteSwatch;
  lightVibrant?: SanityPaletteSwatch;
  darkVibrant?: SanityPaletteSwatch;
  muted?: SanityPaletteSwatch;
  lightMuted?: SanityPaletteSwatch;
  darkMuted?: SanityPaletteSwatch;
}

export interface SanityImageAsset {
  _id?: string;
  url: string;
  metadata?: {
    dimensions?: {
      width: number;
      height: number;
      aspectRatio?: number;
    };
    palette?: SanityImagePalette;
    lqip?: string;
  };
}

export interface SanityImage {
  asset: SanityImageAsset;
  hotspot?: SanityImageHotspot;
}

export interface SanityStats {
  downloads: number;
  likes: number;
}

export interface SanitySlug {
  _type: 'slug';
  current: string;
}

export interface WallpaperImageVariants {
  w640: string;
  w1280: string;
  w1920?: string;
  w2560?: string;
}

export interface SanityImageMetadata {
  dimensions?: {
    width: number;
    height: number;
    aspectRatio: number;
  };
  palette?: SanityImagePalette;
  lqip?: string;
}

/**
 * Public representation of a published wallpaper returned by /api/sanity/wallpapers.
 * Raw full-resolution asset URLs are intentionally kept server-side only.
 */
export interface Wallpaper {
  _id: string;
  _type: 'wallpaper';
  id: string; // convenient alias for _id
  title: string;
  slug: SanitySlug | string;
  game: SanityGame;
  character?: string;
  category: SanityCategory;
  thumbnailUrl: string;
  previewUrl: string;
  heroUrl: string;
  variants: WallpaperImageVariants;
  metadata?: SanityImageMetadata;
  lqip?: string;
  description?: string;
  tags?: string[];
  featured?: boolean;
  published?: boolean;
  stats?: SanityStats;
  
  // UI Presentation & formatting helpers
  dimensions: {
    width: number;
    height: number;
    aspectRatio: number;
  };
  resolutionCategory: "4k" | "2k" | "1080p" | "mobile" | "ultrawide";
  dominantColor?: string;
  palette?: SanityImagePalette;
  manaScore?: number;
  loreText?: string;
  createdAt: string;
  _createdAt?: string;
}

export interface WallpaperFilterState {
  game: string; // 'all' or SanityGame
  category: string; // 'all' or SanityCategory
  character: string | null;
  searchQuery: string;
  sortBy: 'downloads' | 'likes' | 'newest' | 'alphabetical';
  selectedTag: string | null;
  dominantColor: string | null;
  resolutionFilter: string | null;
  onlyFeatured: boolean;
  onlyFavorites: boolean;
  onlyPublished: boolean;
}

export interface WallpaperLoaderState {
  wallpapers: Wallpaper[];
  filteredWallpapers: Wallpaper[];
  isLoading: boolean;
  hasMore: boolean;
  page: number;
  heroWallpaper: Wallpaper | null;
  activeFilter: WallpaperFilterState;
  favorites: string[];
}


