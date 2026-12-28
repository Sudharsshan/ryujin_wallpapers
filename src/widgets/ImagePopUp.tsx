import React, { useState, useEffect, useRef } from 'react';
import { Wallpaper } from '../models/wallpaper_loader';
import { SanityService } from '../misllaneous/sanity_service';
import { LiquidGlassButton } from './LiquidGlassButton';
import { useTheme } from './ThemeContext';
import {
  X,
  Download,
  Bookmark,
  Sparkles,
  Share2,
  Check,
  Maximize2,
  Minimize2,
  Eye,
  Tag,
  Palette,
  AlertCircle,
  Scan,
  Crop
} from 'lucide-react';

interface ImagePopUpProps {
  wallpaper: Wallpaper | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const ImagePopUp: React.FC<ImagePopUpProps> = ({
  wallpaper,
  onClose,
  isFavorite,
  onToggleFavorite
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');
  const [isPreviewLoaded, setIsPreviewLoaded] = useState(false);
  const [loadedResolution, setLoadedResolution] = useState<{ width: number; height: number } | null>(null);
  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const { isDark } = useTheme();

  const activePreviewUrl = wallpaper
    ? SanityService.getOptimalHeroUrl(
        wallpaper,
        isFullscreen ? (typeof window !== 'undefined' ? window.innerWidth : 1280) : 760
      )
    : '';
  const responsiveSrcSet = wallpaper
    ? SanityService.buildResponsiveSrcSet(wallpaper, isFullscreen ? 2560 : 1920)
    : '';
  const previewSizes = isFullscreen ? '95vw' : '(max-width: 1023px) 94vw, 760px';
  const ambientBackdropUrl = wallpaper?.lqip || wallpaper?.metadata?.lqip || wallpaper?.thumbnailUrl || '';
  const isUltrawide = SanityService.isUltrawideWallpaper(wallpaper);

  useEffect(() => {
    setLoadedResolution(null);
    setDownloadError(null);
    setDownloadSuccess(false);
    setFitMode('contain');
    setIsPreviewLoaded(false);
    const img = previewImgRef.current;
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      setLoadedResolution({ width: img.naturalWidth, height: img.naturalHeight });
      setIsPreviewLoaded(true);
    }
  }, [activePreviewUrl, wallpaper?._id]);

  if (!wallpaper) return null;

  const originalDims = wallpaper.metadata?.dimensions;
  const aspectRatioLabel = originalDims?.aspectRatio
    ? `${originalDims.aspectRatio.toFixed(2)}:1`
    : null;

  // Download full-resolution wallpaper exclusively through the rate-limited server proxy
  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadError(null);
    setDownloadSuccess(false);

    try {
      const response = await fetch(
        `/api/download?id=${encodeURIComponent(wallpaper._id)}`
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        if (response.status === 429) {
          setDownloadError(
            errData?.error || "Daily download limit reached (15/day). Please try again tomorrow."
          );
          return;
        }
        setDownloadError(errData?.error || "Unable to download wallpaper. Please try again.");
        return;
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const contentDisposition = response.headers.get("content-disposition") || "";
      const filenameMatch = contentDisposition.match(/filename="([^"]+)"/i);
      const cleanTitle = wallpaper.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'wallpaper';
      const filename = filenameMatch?.[1] || `${cleanTitle}-wallpaper.jpg`;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Download error:', err);
      setDownloadError("Unable to download wallpaper. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/wallpapers?id=${encodeURIComponent(wallpaper._id)}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto backdrop-blur-md bg-black/80 animate-in fade-in duration-200">
      
      {/* Click outside to close backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Main Pop-Up Modal Card */}
      <div className={`relative z-10 w-full ${isFullscreen ? "max-w-7xl" : "max-w-6xl"} rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl my-auto transition-colors ${
        isDark
          ? "shadow-[0_0_50px_rgba(0,0,0,0.92)] ring-1 ring-white/12 text-zinc-100"
          : "shadow-[0_0_40px_rgba(244,114,182,0.3)] ring-1 ring-pink-300/40 text-pink-950"
      }`}>
        
        {/* Cheap Modal Ambient Layer (uses LQIP or 640px thumb only, never preview/hero) */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {ambientBackdropUrl && (
            <img
              src={ambientBackdropUrl}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover blur-3xl opacity-35 brightness-75"
            />
          )}
          <div className={`absolute inset-0 backdrop-blur-2xl ${
            isDark
              ? "bg-[#0c0c0e]/90"
              : "bg-pink-100/75"
          }`} />
        </div>

        {/* Content Container */}
        <div className="relative z-10">
          
          {/* Top Header Bar */}
          <div className={`flex items-center justify-between px-5 py-3.5 ${
            isDark ? "bg-black/45 border-b border-white/8" : "bg-white/50 border-b border-pink-200/40"
          }`}>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-mono px-2.5 py-1 rounded-xl font-medium ${
                isDark
                  ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)]"
                  : "bg-pink-100 text-pink-900 ring-1 ring-pink-300/50"
              }`}>
                {wallpaper.game.replace(/-/g, ' ').toUpperCase()}
              </span>
              <span className={`text-xs font-mono px-2.5 py-1 rounded-xl capitalize ${
                isDark ? "bg-[#1a1a1d]/85 text-zinc-300" : "bg-white/70 text-pink-800"
              }`}>
                {wallpaper.category}
              </span>
              {isUltrawide && (
                <span className={`text-xs font-mono px-2 py-0.5 rounded-xl ${
                  isDark ? "bg-zinc-800/80 text-zinc-200 ring-1 ring-white/12" : "bg-white/80 text-pink-900 ring-1 ring-pink-300/50"
                }`}>
                  Ultrawide
                </span>
              )}
              {wallpaper.featured && (
                <span className={`text-xs font-mono px-2 py-0.5 rounded-xl flex items-center gap-1 ${
                  isDark ? "bg-zinc-800/80 text-[var(--accent-hex)] ring-1 ring-[var(--accent-border)]" : "bg-amber-50 text-amber-800 ring-1 ring-amber-300/50"
                }`}>
                  <Sparkles className="w-3 h-3" />
                  Featured
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setFitMode((prev) => (prev === 'contain' ? 'cover' : 'contain'))}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                  isDark
                    ? "bg-[#1a1a1d]/85 text-zinc-300 hover:text-white ring-1 ring-white/10 hover:ring-[var(--accent-border)]"
                    : "bg-white/80 text-pink-700 hover:text-pink-950 ring-1 ring-pink-200"
                }`}
                title={fitMode === 'contain' ? "Switch to fill crop" : "Switch to full frame fit"}
              >
                {fitMode === 'contain' ? <Scan className="w-3.5 h-3.5" /> : <Crop className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{fitMode === 'contain' ? "Fit" : "Fill"}</span>
              </button>

              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isDark 
                    ? "bg-[#1a1a1d]/85 text-zinc-300 hover:text-white ring-1 ring-white/10 hover:ring-[var(--accent-border)]" 
                    : "bg-white/80 text-pink-700 hover:text-pink-950 ring-1 ring-pink-200"
                }`}
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Preview"}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={onClose}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isDark 
                    ? "bg-[#1a1a1d]/85 text-zinc-300 hover:text-rose-400 ring-1 ring-white/10 hover:ring-rose-500/40" 
                    : "bg-white/80 text-pink-700 hover:text-rose-600 ring-1 ring-pink-200"
                }`}
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Modal Body: Left Preview, Right Details */}
          <div className={`grid ${isFullscreen ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"} max-h-[82vh] overflow-y-auto custom-scrollbar`}>
            
            {/* Wallpaper Preview Area */}
            <div className={`${isFullscreen ? "col-span-1 min-h-[70vh]" : "lg:col-span-8"} relative bg-black/80 flex items-center justify-center p-4 min-h-[320px] sm:min-h-[440px]`}>
              <div
                className={`relative w-full overflow-hidden rounded-2xl shadow-2xl bg-black/60 flex items-center justify-center ${
                  isUltrawide ? "aspect-[21/9]" : "aspect-[16/9]"
                } ${isFullscreen ? "max-h-[72vh]" : "max-h-[65vh]"}`}
              >
                {(wallpaper.lqip || wallpaper.metadata?.lqip) && (
                  <img
                    src={wallpaper.lqip || wallpaper.metadata?.lqip}
                    alt=""
                    aria-hidden="true"
                    className={`absolute inset-0 w-full h-full blur-xl opacity-80 ${
                      fitMode === 'cover' ? "object-cover" : "object-contain"
                    }`}
                  />
                )}
                <img
                  ref={previewImgRef}
                  src={activePreviewUrl}
                  srcSet={responsiveSrcSet || undefined}
                  sizes={previewSizes}
                  alt={wallpaper.title}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                      setLoadedResolution({ width: img.naturalWidth, height: img.naturalHeight });
                    }
                    setIsPreviewLoaded(true);
                  }}
                  className={`relative z-10 w-full h-full transition-opacity duration-300 select-none ${
                    isPreviewLoaded ? "opacity-100" : "opacity-0"
                  } ${
                    fitMode === 'cover'
                      ? "object-cover object-center"
                      : "object-contain"
                  }`}
                />
              </div>

              <div
                className="absolute bottom-6 left-6 z-20 flex items-center gap-2 font-mono text-xs bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl text-zinc-200 ring-1 ring-white/15"
                title="Original download resolution"
              >
                <Eye className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-300"}`} />
                <span>
                  {originalDims?.width && originalDims?.height
                    ? `${originalDims.width} × ${originalDims.height}${aspectRatioLabel ? ` · ${aspectRatioLabel}` : ''}`
                    : loadedResolution
                      ? `${loadedResolution.width} × ${loadedResolution.height}`
                      : "Loading resolution..."}
                </span>
              </div>
            </div>

            {/* Right Details & Action Panel */}
            {!isFullscreen && (
              <div className={`lg:col-span-4 p-6 flex flex-col justify-between space-y-6 ${
                isDark ? "bg-[#121214]/75 lg:border-l border-white/8" : "bg-white/50 lg:border-l border-pink-200/40"
              }`}>
                
                <div className="space-y-4">
                  
                  {/* Wallpaper Title */}
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
                      {wallpaper.title}
                    </h2>
                    {wallpaper.character && (
                      <p className={`text-xs sm:text-sm font-medium mt-1 flex items-center gap-1.5 ${
                        isDark ? "text-[var(--accent-text)]" : "text-pink-700"
                      }`}>
                        <span>Character:</span>
                        <strong className="underline underline-offset-4">{wallpaper.character}</strong>
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  {wallpaper.description && (
                    <p className={`text-xs leading-relaxed ${
                      isDark ? "text-zinc-300/85" : "text-pink-900/80"
                    }`}>
                      {wallpaper.description}
                    </p>
                  )}

                  {/* Stats & Dominant Color */}
                  <div className={`flex items-center gap-4 text-xs font-mono py-2.5 ${
                    isDark ? "border-y border-white/8 text-zinc-300" : "border-y border-pink-200/40 text-pink-800/80"
                  }`}>
                    <span className="flex items-center gap-1.5">
                      <Download className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-600"}`} />
                      <strong>{wallpaper.stats?.downloads || 0}</strong> downloads
                    </span>

                    {wallpaper.dominantColor && (
                      <span className="flex items-center gap-1.5 ml-auto">
                        <Palette className="w-3 h-3" />
                        <span
                          className="w-3 h-3 rounded-full ring-1 ring-white/30 inline-block"
                          style={{ backgroundColor: wallpaper.dominantColor }}
                        />
                      </span>
                    )}
                  </div>

                  {/* Tags */}
                  {wallpaper.tags && wallpaper.tags.length > 0 && (
                    <div>
                      <span className={`text-[11px] font-mono flex items-center gap-1 mb-1.5 ${
                        isDark ? "text-zinc-400" : "text-pink-800/70"
                      }`}>
                        <Tag className="w-3 h-3" /> Tags:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {wallpaper.tags.map(tag => (
                          <span
                            key={tag}
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-xl ${
                              isDark
                                ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)]"
                                : "bg-white/80 text-pink-800 ring-1 ring-pink-200"
                            }`}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

                {/* Action Buttons Row */}
                <div className="space-y-2 pt-3">
                  {downloadError && (
                    <div
                      role="alert"
                      className={`flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs leading-snug ${
                        isDark
                          ? "bg-rose-950/60 text-rose-200 ring-1 ring-rose-500/35"
                          : "bg-rose-50 text-rose-800 ring-1 ring-rose-300/70"
                      }`}
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{downloadError}</span>
                    </div>
                  )}

                  <LiquidGlassButton
                    variant="accent"
                    size="lg"
                    className="w-full"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    icon={
                      downloadSuccess 
                        ? <Check className="w-4 h-4" /> 
                        : <Download className={`w-4 h-4 ${isDownloading ? 'animate-bounce' : ''}`} />
                    }
                  >
                    {isDownloading ? "Preparing Asset..." : downloadSuccess ? "Downloaded!" : "Download Full Resolution"}
                  </LiquidGlassButton>

                  <div className="flex items-center gap-2">
                    <LiquidGlassButton
                      variant={isFavorite ? "accent" : "secondary"}
                      size="md"
                      className="flex-1"
                      onClick={() => {
                        onToggleFavorite(wallpaper.id || wallpaper._id);
                      }}
                      icon={<Bookmark className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />}
                    >
                      {isFavorite ? "In Vault" : "Save to Vault"}
                    </LiquidGlassButton>

                    <LiquidGlassButton
                      variant="secondary"
                      size="md"
                      onClick={handleShare}
                      icon={copiedLink ? <Check className={`w-4 h-4 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-600"}`} /> : <Share2 className="w-4 h-4" />}
                      title="Copy Shareable Link"
                    >
                      {copiedLink ? "Copied" : "Link"}
                    </LiquidGlassButton>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
