import { Wallpaper, WallpaperFilterState, SanityGame, SanityCategory } from '../models/wallpaper_loader';

/**
 * Sanity Live Service Repository
 * Fetches through secure backend runtime gateway (/api/sanity/wallpapers)
 * Zero credentials or tokens exposed to client code
 */
export class SanityService {
  private static cachedWallpapers: Wallpaper[] = [];
  private static isInitialized = false;
  private static lastFetchError: string | null = null;

  /**
   * Helper to format compressed preview URLs (capped at 1280px wide; never constructs full-res URLs).
   */
  public static buildSanityImageUrl(imageOrRef: any, width: number = 640): string {
    if (!imageOrRef) return '';

    const safeWidth = Math.min(1280, Math.max(160, Math.round(width)));
    const quality = safeWidth > 640 ? 80 : 75;

    const applyPreviewParams = (rawUrl: string): string => {
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
        parsed.searchParams.set('w', String(safeWidth));
        parsed.searchParams.set('q', String(quality));
        parsed.searchParams.set('auto', 'format');
        return parsed.toString();
      } catch {
        return '';
      }
    };

    if (typeof imageOrRef === 'string') {
      return applyPreviewParams(imageOrRef);
    }

    if (typeof imageOrRef?.url === 'string') {
      return applyPreviewParams(imageOrRef.url);
    }

    return '';
  }

  /**
   * Transform wallpaper document from /api/sanity/wallpapers into typed Wallpaper entity
   */
  public static normalizeSanityDoc(doc: any): Wallpaper {
    const thumbnailUrl = doc.thumbnailUrl || this.buildSanityImageUrl(doc.previewUrl, 640);
    const previewUrl = doc.previewUrl || this.buildSanityImageUrl(doc.thumbnailUrl, 1280) || thumbnailUrl;
    const metadata = doc.metadata || doc.image?.asset?.metadata;

    // Parse dimensions from metadata (fallback to standard 16:9 ratio if missing)
    let width = 1920;
    let height = 1080;
    if (metadata?.dimensions?.width && metadata?.dimensions?.height) {
      width = metadata.dimensions.width;
      height = metadata.dimensions.height;
    }

    const aspectRatio = width / (height || 1);
    let resolutionCategory: "4k" | "2k" | "1080p" | "mobile" | "ultrawide" = "1080p";
    if (aspectRatio > 2.2) {
      resolutionCategory = "ultrawide";
    } else if (aspectRatio < 0.8) {
      resolutionCategory = "mobile";
    } else if (width >= 3800) {
      resolutionCategory = "4k";
    } else if (width >= 2500) {
      resolutionCategory = "2k";
    } else {
      resolutionCategory = "1080p";
    }

    const resolvedId = doc._id || doc.id || `doc-${Math.random().toString(36).substring(2, 9)}`;

    return {
      _id: resolvedId,
      _type: 'wallpaper',
      id: resolvedId,
      title: doc.title || 'Untitled Wallpaper',
      slug: doc.slug || { _type: 'slug', current: (doc.title || 'wallpaper').toLowerCase().replace(/\s+/g, '-') },
      game: (doc.game || 'wuthering-waves') as SanityGame,
      character: doc.character || undefined,
      category: (doc.category || 'character') as SanityCategory,
      thumbnailUrl,
      previewUrl,
      metadata: metadata
        ? {
            dimensions: metadata.dimensions,
            palette: metadata.palette,
            lqip: metadata.lqip,
          }
        : undefined,
      description: doc.description || undefined,
      tags: Array.isArray(doc.tags) ? doc.tags : [],
      featured: Boolean(doc.featured),
      published: doc.published !== false,
      stats: {
        downloads: doc.stats?.downloads ?? 0,
        likes: doc.stats?.likes ?? 0,
      },
      dimensions: {
        width,
        height,
        aspectRatio
      },
      resolutionCategory,
      dominantColor: doc.dominantColor || undefined,
      palette: metadata?.palette || undefined,
      createdAt: doc._createdAt ? doc._createdAt.substring(0, 10) : new Date().toISOString().substring(0, 10),
      _createdAt: doc._createdAt
    };
  }

  /**
   * @deprecated Queries are executed exclusively server-side in /api/sanity/wallpapers.
   */
  public static buildGroqQuery(_filter?: WallpaperFilterState): string {
    return '';
  }

  /**
   * Fetch all raw documents from Sanity
   */
  public static async fetchRawSanityWallpapers(): Promise<Wallpaper[]> {
    // Connect strictly through backend runtime gateway (Express locally, Vercel Function in production)
    try {
      const proxyRes = await fetch("/api/sanity/wallpapers");
      if (proxyRes.ok) {
        const json = await proxyRes.json();
        if (Array.isArray(json.result)) {
          this.lastFetchError = null;
          const normalized = json.result.map((doc: any) => this.normalizeSanityDoc(doc));
          this.cachedWallpapers = normalized;
          this.isInitialized = true;
          return normalized;
        }
      } else {
        const errJson = await proxyRes.json().catch(() => ({}));
        this.lastFetchError = errJson?.error || 'Failed to load wallpapers';
      }
    } catch (err: any) {
      console.error("Wallpaper fetch error:", err);
      this.lastFetchError = 'Unable to load wallpapers';
    }

    return this.cachedWallpapers;
  }

  /**
   * Get wallpapers according to active filters
   */
  public static async getWallpapers(filter: WallpaperFilterState, forceRefresh = false): Promise<Wallpaper[]> {
    if (!this.isInitialized || forceRefresh) {
      await this.fetchRawSanityWallpapers();
    }

    let list = [...this.cachedWallpapers];

    // Filter: Published only
    if (filter.onlyPublished) {
      list = list.filter(w => w.published !== false);
    }

    // Filter: Game
    if (filter.game && filter.game !== "all") {
      list = list.filter(w => w.game === filter.game);
    }

    // Filter: Category
    if (filter.category && filter.category !== "all") {
      list = list.filter(w => w.category === filter.category);
    }

    // Filter: Character
    if (filter.character) {
      list = list.filter(w => w.character && w.character.toLowerCase() === filter.character!.toLowerCase());
    }

    // Filter: Dominant Color
    if (filter.dominantColor && filter.dominantColor !== "all") {
      list = list.filter(w => w.dominantColor === filter.dominantColor);
    }

    // Filter: Resolution category
    if (filter.resolutionFilter && filter.resolutionFilter !== "all") {
      list = list.filter(w => w.resolutionCategory === filter.resolutionFilter);
    }

    // Filter: Search query
    if (filter.searchQuery.trim()) {
      const q = filter.searchQuery.toLowerCase();
      list = list.filter(w => 
        w.title.toLowerCase().includes(q) ||
        (w.character && w.character.toLowerCase().includes(q)) ||
        w.game.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        (w.description && w.description.toLowerCase().includes(q)) ||
        (w.tags && w.tags.some(t => t.toLowerCase().includes(q)))
      );
    }

    // Filter: Selected Tag
    if (filter.selectedTag) {
      list = list.filter(w => w.tags && w.tags.map(t => t.toLowerCase()).includes(filter.selectedTag!.toLowerCase()));
    }

    // Filter: Featured only
    if (filter.onlyFeatured) {
      list = list.filter(w => w.featured === true);
    }

    // Filter: Saved Vault only
    if (filter.onlyFavorites) {
      const favs = this.getFavorites();
      list = list.filter(w => favs.includes(w.id) || favs.includes(w._id));
    }

    // Sorting
    switch (filter.sortBy) {
      case "likes":
        list.sort((a, b) => (b.stats?.likes ?? 0) - (a.stats?.likes ?? 0));
        break;
      case "newest":
        list.sort((a, b) => new Date(b._createdAt || b.createdAt).getTime() - new Date(a._createdAt || a.createdAt).getTime());
        break;
      case "alphabetical":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "downloads":
      default:
        list.sort((a, b) => (b.stats?.downloads ?? 0) - (a.stats?.downloads ?? 0));
        break;
    }

    return list;
  }

  /**
   * Get dynamic count map for game categories based on current live dataset
   */
  public static getGameCounts(): Record<string, number> {
    const counts: Record<string, number> = { all: this.cachedWallpapers.length };
    for (const w of this.cachedWallpapers) {
      counts[w.game] = (counts[w.game] || 0) + 1;
    }
    return counts;
  }

  /**
   * Get dynamic count map for categories
   */
  public static getCategoryCounts(): Record<string, number> {
    const counts: Record<string, number> = { all: this.cachedWallpapers.length };
    for (const w of this.cachedWallpapers) {
      counts[w.category] = (counts[w.category] || 0) + 1;
    }
    return counts;
  }

  /**
   * Get list of favorite wallpaper IDs
   */
  public static getFavorites(): string[] {
    try {
      const favs = localStorage.getItem("ryujin_wallpapers_favorites");
      return favs ? JSON.parse(favs) : [];
    } catch {
      return [];
    }
  }

  /**
   * Toggle wallpaper in user favorites vault
   */
  public static toggleFavorite(id: string): string[] {
    try {
      let favs = this.getFavorites();
      if (favs.includes(id)) {
        favs = favs.filter(fId => fId !== id);
      } else {
        favs.push(id);
      }
      localStorage.setItem("ryujin_wallpapers_favorites", JSON.stringify(favs));
      return favs;
    } catch {
      return [];
    }
  }

  /**
   * Pick random hero wallpaper for top background
   */
  public static getRandomHero(currentId?: string): Wallpaper | null {
    if (this.cachedWallpapers.length === 0) return null;
    const pool = this.cachedWallpapers.filter(w => w.id !== currentId && w._id !== currentId);
    if (pool.length === 0) return this.cachedWallpapers[0] || null;
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex] || this.cachedWallpapers[0];
  }

  /**
   * Get total number of live wallpapers in dataset
   */
  public static getTotalCount(): number {
    return this.cachedWallpapers.length;
  }

  /**
   * Get any fetch error
   */
  public static getLastError(): string | null {
    return this.lastFetchError;
  }
}
