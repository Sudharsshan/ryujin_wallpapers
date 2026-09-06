export interface TileSpan {
  colSpan: number; // 1, 2, or 3 columns in grid
  rowSpan: number; // 1, 2, or 3 row height factor
  isFeatured?: boolean;
}

export type TileWeightType = 'portrait' | 'landscape' | 'panoramic' | 'square' | 'hero';

export const TILE_SPANS: Record<TileWeightType, TileSpan> = {
  portrait: { colSpan: 1, rowSpan: 2 },
  landscape: { colSpan: 2, rowSpan: 1 },
  panoramic: { colSpan: 3, rowSpan: 1 },
  square: { colSpan: 1, rowSpan: 1 },
  hero: { colSpan: 2, rowSpan: 2, isFeatured: true },
};

/**
 * Calculates responsive tile span classes for Tailwind grid layouts
 */
export function getTileSpanClass(aspectRatio: number, isFeatured: boolean = false): string {
  if (isFeatured) {
    return "col-span-1 md:col-span-2 row-span-2";
  }

  // Portrait (e.g. mobile 9:16 = ~0.56)
  if (aspectRatio < 0.75) {
    return "col-span-1 row-span-2";
  }
  // Ultra Wide / Panoramic (e.g. 21:9 = ~2.33)
  if (aspectRatio > 2.0) {
    return "col-span-1 sm:col-span-2 lg:col-span-3 row-span-1";
  }
  // Landscape (e.g. 16:9 = ~1.77)
  if (aspectRatio > 1.3) {
    return "col-span-1 sm:col-span-2 row-span-1";
  }
  // Square or subtle portrait
  return "col-span-1 row-span-1";
}
