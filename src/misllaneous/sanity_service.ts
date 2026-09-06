import { Wallpaper, WallpaperFilterState, SanityGame, SanityCategory } from '../models/wallpaper_loader';

export const SANITY_CONFIG = {
  projectId: 'qpxp9bet',
  dataset: 'production',
  apiVersion: '2023-08-01',
  studioUrl: 'https://ryujin-wallpapers.sanity.studio',
  title: 'Ryujin Wallpapers'
};

/**
 * Sanity Live Service Repository
 * Directly connects to Sanity API for Project ID: qpxp9bet (dataset: production)
 */
export class SanityService {
  private static cachedWallpapers: Wallpaper[] = [];
  private static isInitialized = false;
  private static lastFetchError: string | null = null;

  /**
   * Resolve Sanity image asset reference into CDN URL if raw asset ref is returned
   */
  public static buildSanityImageUrl(imageOrRef: any, width?: number): string {
    if (!imageOrRef) return '';

    // If direct url string
    if (typeof imageOrRef === 'string') {
      if (imageOrRef.startsWith('http')) {
        return width ? `${imageOrRef}${imageOrRef.includes('?') ? '&' : '?'}w=${width}&auto=format` : imageOrRef;
      }
    }

    // If image object with asset url already expanded
    if (imageOrRef?.asset?.url) {
      const url = imageOrRef.asset.url;
      return width ? `${url}${url.includes('?') ? '&' : '?'}w=${width}&auto=format` : url;
    }

    // If image object with asset _ref: e.g. "image-70f9d92b8d91f24d...-3840x2160-jpg"
    const ref = imageOrRef?.asset?._ref || imageOrRef?._ref || (typeof imageOrRef === 'string' && imageOrRef.startsWith('image-') ? imageOrRef : null);
    if (ref && ref.startsWith('image-')) {
      const parts = ref.split('-');
      if (parts.length >= 4) {
        const id = parts[1];
        const dimensions = parts[2];
        const format = parts[3];
        const cdnUrl = `https://cdn.sanity.io/images/${SANITY_CONFIG.projectId}/${SANITY_CONFIG.dataset}/${id}-${dimensions}.${format}`;
        return width ? `${cdnUrl}?w=${width}&auto=format` : cdnUrl;
      }
    }

    if (imageOrRef?.url) {
      return width ? `${imageOrRef.url}?w=${width}&auto=format` : imageOrRef.url;
    }

    return '';
  }

  /**
   * Transform raw Sanity document into typed Wallpaper entity
   */
  public static normalizeSanityDoc(doc: any): Wallpaper {
    const rawImage = doc.image;
    const imageUrl = doc.imageUrl || this.buildSanityImageUrl(rawImage);
    const thumbnailUrl = doc.thumbnailUrl || this.buildSanityImageUrl(rawImage, 800) || imageUrl;
    const fullResUrl = doc.fullResUrl || this.buildSanityImageUrl(rawImage, 3840) || imageUrl;

    // Parse dimensions if present in metadata or estimate from 16:9
    let width = 3840;
    let height = 2160;
    if (doc.image?.asset?.metadata?.dimensions) {
      width = doc.image.asset.metadata.dimensions.width;
      height = doc.image.asset.metadata.dimensions.height;
    } else if (typeof rawImage?.asset?._ref === 'string') {
      const parts = rawImage.asset._ref.split('-');
      if (parts.length >= 3 && parts[2].includes('x')) {
        const [w, h] = parts[2].split('x').map(Number);
        if (w && h) {
          width = w;
          height = h;
        }
      }
    }

    const aspectRatio = width / (height || 1);
    let resolutionCategory: "4k" | "2k" | "1080p" | "mobile" | "ultrawide" = "4k";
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

    return {
      _id: doc._id || `doc-${Math.random().toString(36).substring(2, 9)}`,
      _type: 'wallpaper',
      id: doc._id || doc.id || `doc-${Math.random().toString(36).substring(2, 9)}`,
      title: doc.title || 'Untitled Wallpaper',
      slug: doc.slug || { _type: 'slug', current: (doc.title || 'wallpaper').toLowerCase().replace(/\s+/g, '-') },
      game: (doc.game || 'wuthering-waves') as SanityGame,
      character: doc.character || undefined,
      category: (doc.category || 'character') as SanityCategory,
      image: doc.image || imageUrl,
      imageUrl,
      thumbnailUrl,
      fullResUrl,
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
      createdAt: doc._createdAt ? doc._createdAt.substring(0, 10) : new Date().toISOString().substring(0, 10),
      _createdAt: doc._createdAt
    };
  }

  /**
   * Build official GROQ Query based on current filter state
   */
  public static buildGroqQuery(filter?: WallpaperFilterState): string {
    const conditions: string[] = ['_type == "wallpaper"'];

    if (!filter) {
      return `*[_type == "wallpaper" && (!defined(published) || published == true)] {
        _id,
        _type,
        _createdAt,
        title,
        slug,
        game,
        character,
        category,
        "imageUrl": coalesce(image.asset->url, image),
        "thumbnailUrl": coalesce(image.asset->url + "?w=800&auto=format", image),
        "fullResUrl": coalesce(image.asset->url + "?w=3840&auto=format", image),
        image {
          ...,
          asset-> {
            _id,
            url,
            metadata {
              dimensions,
              palette,
              lqip
            }
          }
        },
        description,
        tags,
        featured,
        published,
        stats
      } | order(_createdAt desc)`;
    }

    if (filter.onlyPublished) {
      conditions.push('(!defined(published) || published == true)');
    }

    if (filter.game && filter.game !== 'all') {
      conditions.push(`game == "${filter.game}"`);
    }

    if (filter.category && filter.category !== 'all') {
      conditions.push(`category == "${filter.category}"`);
    }

    if (filter.character) {
      conditions.push(`character == "${filter.character}"`);
    }

    if (filter.onlyFeatured) {
      conditions.push('featured == true');
    }

    if (filter.selectedTag) {
      conditions.push(`"${filter.selectedTag}" in tags`);
    }

    if (filter.searchQuery && filter.searchQuery.trim()) {
      const q = filter.searchQuery.trim();
      conditions.push(`(title match "*${q}*" || character match "*${q}*" || description match "*${q}*" || tags[] match "*${q}*")`);
    }

    let orderClause = 'order(_createdAt desc)';
    if (filter.sortBy === 'downloads') {
      orderClause = 'order(coalesce(stats.downloads, 0) desc)';
    } else if (filter.sortBy === 'likes') {
      orderClause = 'order(coalesce(stats.likes, 0) desc)';
    } else if (filter.sortBy === 'alphabetical') {
      orderClause = 'order(title asc)';
    } else if (filter.sortBy === 'newest') {
      orderClause = 'order(_createdAt desc)';
    }

    return `*[${conditions.join(' && ')}] {
      _id,
      _type,
      _createdAt,
      title,
      slug,
      game,
      character,
      category,
      "imageUrl": coalesce(image.asset->url, image),
      "thumbnailUrl": coalesce(image.asset->url + "?w=800&auto=format", image),
      "fullResUrl": coalesce(image.asset->url + "?w=3840&auto=format", image),
      image {
        ...,
        asset-> {
          _id,
          url,
          metadata {
            dimensions,
            palette,
            lqip
          }
        }
      },
      description,
      tags,
      featured,
      published,
      stats
    } | ${orderClause}`;
  }

  /**
   * Fetch all raw documents from Sanity
   */
  public static async fetchRawSanityWallpapers(): Promise<Wallpaper[]> {
    const groq = this.buildGroqQuery();
    
    // Attempt 1: Direct Sanity CDN Query
    const cdnUrl = `https://${SANITY_CONFIG.projectId}.apicdn.sanity.io/v${SANITY_CONFIG.apiVersion}/data/query/${SANITY_CONFIG.dataset}?query=${encodeURIComponent(groq)}`;

    try {
      const response = await fetch(cdnUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (response.ok) {
        const json = await response.json();
        if (Array.isArray(json.result)) {
          this.lastFetchError = null;
          const normalized = json.result.map((doc: any) => this.normalizeSanityDoc(doc));
          this.cachedWallpapers = normalized;
          this.isInitialized = true;
          return normalized;
        }
      }
    } catch (err: any) {
      console.warn("Direct Sanity CDN query failed (possibly CORS), attempting backend proxy fallback:", err);
    }

    // Attempt 2: Local Express Proxy Endpoint
    try {
      const proxyUrl = `/api/sanity/wallpapers?groq=${encodeURIComponent(groq)}`;
      const proxyRes = await fetch(proxyUrl);
      if (proxyRes.ok) {
        const json = await proxyRes.json();
        if (Array.isArray(json.result)) {
          this.lastFetchError = null;
          const normalized = json.result.map((doc: any) => this.normalizeSanityDoc(doc));
          this.cachedWallpapers = normalized;
          this.isInitialized = true;
          return normalized;
        }
      }
    } catch (err: any) {
      console.error("Sanity proxy fetch error:", err);
      this.lastFetchError = err?.message || 'Failed to fetch from Sanity Studio';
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
