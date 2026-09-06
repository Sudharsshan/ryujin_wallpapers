import { Wallpaper } from '../models/wallpaper_loader';

/**
 * Tile Weights & Layout Calculator
 * Determines column spans, aspect weights, and ordering for masonry grid rendering
 */
export function calculateTileWeight(wallpaper: Wallpaper): {
  aspectClass: string;
  badgeColor: string;
} {
  const aspect = wallpaper.dimensions?.aspectRatio || 1.77;

  let badgeColor = "bg-slate-800/80 text-slate-300 border-slate-700";
  
  if (wallpaper.game === "wuthering-waves") {
    badgeColor = "bg-cyan-950/80 text-cyan-300 border-cyan-800/60";
  } else if (wallpaper.game === "genshin-impact") {
    badgeColor = "bg-amber-950/80 text-amber-300 border-amber-800/60";
  } else if (wallpaper.game === "honkai-star-rail") {
    badgeColor = "bg-purple-950/80 text-purple-300 border-purple-800/60";
  } else if (wallpaper.game === "zenless-zone-zero") {
    badgeColor = "bg-emerald-950/80 text-emerald-300 border-emerald-800/60";
  } else if (wallpaper.game === "honkai-impact-3rd") {
    badgeColor = "bg-rose-950/80 text-rose-300 border-rose-800/60";
  } else if (wallpaper.game === "arknights-endfield") {
    badgeColor = "bg-sky-950/80 text-sky-300 border-sky-800/60";
  }

  let aspectClass = "aspect-[16/9]";
  if (aspect < 0.7) {
    aspectClass = "aspect-[9/16]";
  } else if (aspect > 2.0) {
    aspectClass = "aspect-[21/9]";
  } else if (aspect >= 0.9 && aspect <= 1.1) {
    aspectClass = "aspect-[1/1]";
  }

  return { aspectClass, badgeColor };
}

