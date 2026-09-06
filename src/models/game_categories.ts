import { SanityGame, SanityCategory } from './wallpaper_loader';

export interface GameOption {
  id: 'all' | SanityGame;
  title: string;
  value: string;
  description: string;
  iconName: string;
  wallpaperCount: number;
  featuredTags: string[];
}

export interface CategoryOption {
  id: 'all' | SanityCategory;
  title: string;
  value: string;
  description: string;
}

export const SANITY_GAMES: GameOption[] = [
  {
    id: 'all',
    title: 'All Games',
    value: 'all',
    description: 'Wallpapers across all RPG and anime universes',
    iconName: 'Sparkles',
    wallpaperCount: 18,
    featuredTags: ['All', '4K', 'RPG', 'Featured']
  },
  {
    id: 'wuthering-waves',
    title: 'Wuthering Waves',
    value: 'wuthering-waves',
    description: 'Post-cataclysmic sci-fi action RPG with Resonators',
    iconName: 'Zap',
    wallpaperCount: 4,
    featuredTags: ['Jinhsi', 'Changli', 'Yinlin', 'Jinzhou']
  },
  {
    id: 'genshin-impact',
    title: 'Genshin Impact',
    value: 'genshin-impact',
    description: 'Teyvat elemental open-world fantasy exploration',
    iconName: 'Compass',
    wallpaperCount: 4,
    featuredTags: ['Raiden Shogun', 'Furina', 'Zhongli', 'Inazuma']
  },
  {
    id: 'honkai-star-rail',
    title: 'Honkai Star Rail',
    value: 'honkai-star-rail',
    description: 'Space fantasy turn-based RPG along the Astral Express',
    iconName: 'Sword',
    wallpaperCount: 3,
    featuredTags: ['Acheron', 'Firefly', 'Kafka', 'Penacony']
  },
  {
    id: 'zenless-zone-zero',
    title: 'Zenless Zone Zero',
    value: 'zenless-zone-zero',
    description: 'Urban fantasy action RPG set in post-apocalyptic New Eridu',
    iconName: 'Building2',
    wallpaperCount: 3,
    featuredTags: ['Ellen Joe', 'Jane Doe', 'New Eridu', 'Hollow']
  },
  {
    id: 'honkai-impact-3rd',
    title: 'Honkai Impact 3Rd',
    value: 'honkai-impact-3rd',
    description: 'Valkyries defending earth against the Honkai cataclysm',
    iconName: 'ShieldAlert',
    wallpaperCount: 2,
    featuredTags: ['Elysia', 'Kiana', 'Herrscher', 'Elysian Realm']
  },
  {
    id: 'arknights-endfield',
    title: 'Arknights Endfield',
    value: 'arknights-endfield',
    description: 'Real-time 3D tactical RPG on frontier planet Talos-II',
    iconName: 'Trees',
    wallpaperCount: 2,
    featuredTags: ['Endministrator', 'Perlica', 'Talos-II', 'Tactical']
  },
  {
    id: 'others',
    title: 'Others',
    value: 'others',
    description: 'Other beloved RPG titles and fantasy crossover artwork',
    iconName: 'Shapes',
    wallpaperCount: 2,
    featuredTags: ['Elden Ring', 'NieR', 'Fantasy', 'Crossover']
  },
];

export const SANITY_CATEGORIES: CategoryOption[] = [
  { id: 'all', title: 'All Categories', value: 'all', description: 'All wallpaper classifications' },
  { id: 'character', title: 'Character', value: 'character', description: 'Portraits, combat poses & resonator profiles' },
  { id: 'landscape', title: 'Landscape', value: 'landscape', description: 'Scenery, environments, cities & wilderness' },
  { id: 'artwork', title: 'Artwork', value: 'artwork', description: 'Official splash illustrations & promotional key art' },
  { id: 'event', title: 'Event', value: 'event', description: 'Seasonal festivals, version updates & special campaigns' },
  { id: 'other', title: 'Other', value: 'other', description: 'Emblems, concept art & miscellaneous visuals' },
];

export const POPULAR_CHARACTERS = [
  { name: 'Jinhsi', game: 'wuthering-waves' },
  { name: 'Changli', game: 'wuthering-waves' },
  { name: 'Yinlin', game: 'wuthering-waves' },
  { name: 'Raiden Shogun', game: 'genshin-impact' },
  { name: 'Furina', game: 'genshin-impact' },
  { name: 'Zhongli', game: 'genshin-impact' },
  { name: 'Acheron', game: 'honkai-star-rail' },
  { name: 'Firefly', game: 'honkai-star-rail' },
  { name: 'Kafka', game: 'honkai-star-rail' },
  { name: 'Ellen Joe', game: 'zenless-zone-zero' },
  { name: 'Jane Doe', game: 'zenless-zone-zero' },
  { name: 'Elysia', game: 'honkai-impact-3rd' },
  { name: 'Endministrator', game: 'arknights-endfield' },
];

export const DOMINANT_COLORS = [
  { id: "all", label: "All Colors", hex: "transparent" },
  { id: "blue", label: "Cyan / Blue", hex: "#38bdf8" },
  { id: "purple", label: "Electro / Violet", hex: "#a855f7" },
  { id: "emerald", label: "Dendro / Emerald", hex: "#10b981" },
  { id: "amber", label: "Geo / Gold", hex: "#f59e0b" },
  { id: "crimson", label: "Pyro / Crimson", hex: "#ef4444" },
  { id: "obsidian", label: "Dark / Obsidian", hex: "#1e293b" },
  { id: "silver", label: "Anemo / Silver", hex: "#e2e8f0" },
];

export const RESOLUTION_PRESETS = [
  { label: "Native Original", value: "original", aspect: "auto", width: undefined, height: undefined },
  { label: "4K Ultra HD (3840x2160)", value: "4k_desktop", aspect: "16:9", width: 3840, height: 2160 },
  { label: "1440p QHD (2560x1440)", value: "1440p_desktop", aspect: "16:9", width: 2560, height: 1440 },
  { label: "1080p Full HD (1920x1080)", value: "1080p_desktop", aspect: "16:9", width: 1920, height: 1080 },
  { label: "Mobile Full (1080x1920)", value: "mobile_full", aspect: "9:16", width: 1080, height: 1920 },
  { label: "UltraWide 21:9 (3440x1440)", value: "ultrawide", aspect: "21:9", width: 3440, height: 1440 },
  { label: "Avatar Square (2048x2048)", value: "square", aspect: "1:1", width: 2048, height: 2048 },
];

export const RESOLUTION_FILTERS = [
  { id: "all", label: "All Resolutions" },
  { id: "4k", label: "4K Ultra HD (3840+)" },
  { id: "2k", label: "2K / 1440p High" },
  { id: "1080p", label: "1080p Full HD" },
  { id: "mobile", label: "Mobile Vertical (9:16)" },
  { id: "ultrawide", label: "Ultrawide (21:9)" },
];

export const SORT_OPTIONS = [
  { id: "downloads", label: "Most Downloaded" },
  { id: "likes", label: "Most Liked" },
  { id: "newest", label: "Latest Additions" },
  { id: "alphabetical", label: "Alphabetical Title" },
];


