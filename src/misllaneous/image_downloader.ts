import { Wallpaper } from '../models/wallpaper_loader';

export interface DownloadOptions {
  presetKey: string;
  targetWidth?: number;
  targetHeight?: number;
}

/**
 * Image Downloader Helper for Alloy RPG Wallpapers
 * Renders high-resolution image onto a offscreen HTML5 canvas with target aspect ratio cropping,
 * converts to PNG blob, and initiates a direct browser file download.
 */
export async function downloadWallpaper(
  wallpaper: Wallpaper,
  options: DownloadOptions
): Promise<boolean> {
  try {
    const srcUrl = wallpaper.fullResUrl || wallpaper.imageUrl;

    // Load image into HTML Image element
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load full resolution wallpaper asset"));
      img.src = srcUrl;
    });

    let width = img.naturalWidth || wallpaper.dimensions.width;
    let height = img.naturalHeight || wallpaper.dimensions.height;

    // Override target dimensions if requested preset
    if (options.targetWidth && options.targetHeight) {
      width = options.targetWidth;
      height = options.targetHeight;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context creation failed");

    // Enable high quality image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Calculate aspect ratio crop (center cover)
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const targetAspect = width / height;

    let drawW = img.naturalWidth;
    let drawH = img.naturalHeight;
    let offsetX = 0;
    let offsetY = 0;

    if (imgAspect > targetAspect) {
      // Source image is wider than target
      drawW = img.naturalHeight * targetAspect;
      offsetX = (img.naturalWidth - drawW) / 2;
    } else {
      // Source image is taller than target
      drawH = img.naturalWidth / targetAspect;
      offsetY = (img.naturalHeight - drawH) / 2;
    }

    // Draw image onto canvas
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH, 0, 0, width, height);

    // Optional subtle RPG watermark at bottom right
    ctx.font = "bold 14px 'Cinzel', sans-serif, system-ui";
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.textAlign = "right";
    const gameLabel = (wallpaper.game || "SANITY-VAULT").toUpperCase();
    ctx.fillText(`ALLOY VAULT • ${gameLabel}`, width - 24, height - 24);

    // Convert to Blob & download
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png", 0.95));
    if (!blob) throw new Error("Blob generation failed");

    const blobUrl = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.href = blobUrl;

    const safeTitle = wallpaper.title.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
    const safeGame = (wallpaper.game || "rpg").replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
    downloadAnchor.download = `alloy-${safeGame}-${safeTitle}-${options.presetKey}.png`;

    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(blobUrl);

    return true;
  } catch (error) {
    console.error("Wallpaper download error:", error);
    // Fallback: direct window download / open in new tab
    const fallbackLink = document.createElement("a");
    fallbackLink.href = wallpaper.fullResUrl || wallpaper.imageUrl;
    fallbackLink.target = "_blank";
    fallbackLink.download = `${wallpaper.title}.jpg`;
    fallbackLink.click();
    return false;
  }
}
