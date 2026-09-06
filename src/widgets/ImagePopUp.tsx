import React, { useState } from 'react';
import { Wallpaper } from '../models/wallpaper_loader';
import { RESOLUTION_PRESETS } from '../models/game_categories';
import { LiquidGlassButton } from './LiquidGlassButton';
import { useTheme } from './ThemeContext';
import { motion, AnimatePresence } from 'motion/react';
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
  Monitor,
  Info,
  AlertCircle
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
  if (!wallpaper) return null;

  const [selectedPreset, setSelectedPreset] = useState(RESOLUTION_PRESETS[0]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageRatio, setImageRatio] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { isDark } = useTheme();

  // Show snackbar / hint notification
  const triggerSnackbar = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Check if preset aspect ratio matches natural image resolution (Requirement 10)
  const doesPresetMatchImage = (preset: typeof RESOLUTION_PRESETS[0]) => {
    if (preset.value === 'original' || !preset.width || !preset.height) {
      return true;
    }
    if (!imageRatio) {
      // Default assume standard horizontal 16:9 until measured
      return preset.aspect === '16:9';
    }

    const presetRatio = preset.width / preset.height;
    // Allow small epsilon tolerance for standard resolutions
    return Math.abs(imageRatio - presetRatio) < 0.18;
  };

  // Handle high-resolution download via Sanity Asset CDN
  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      let downloadUrl = wallpaper.fullResUrl || wallpaper.imageUrl;

      // Append Sanity image transformations if target width or height is specified
      if (selectedPreset.width && selectedPreset.height) {
        const sep = downloadUrl.includes('?') ? '&' : '?';
        downloadUrl = `${downloadUrl}${sep}w=${selectedPreset.width}&h=${selectedPreset.height}&fit=crop&crop=center&q=95&auto=format`;
      }

      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      const cleanTitle = wallpaper.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
      link.download = `${cleanTitle}-${selectedPreset.value}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Download error:', err);
      // Fallback direct open in new tab
      window.open(wallpaper.fullResUrl || wallpaper.imageUrl, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(wallpaper.fullResUrl || wallpaper.imageUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto backdrop-blur-md bg-black/80 animate-in fade-in duration-200">
      
      {/* Click outside to close backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* 
        Main Pop-Up Modal Card
        - Target image background with dull mask that matches app theme (Requirement 11)
        - Bleeding fade edges instead of strict 1px line (Requirement 1)
        - Deep Blue (dark) & Baby Pink low-opacity (light)
      */}
      <div className={`relative z-10 w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl my-auto transition-colors ${
        isDark
          ? "shadow-[0_0_50px_rgba(2,6,23,0.9)] ring-1 ring-blue-500/20 text-blue-100"
          : "shadow-[0_0_40px_rgba(244,114,182,0.3)] ring-1 ring-pink-300/40 text-pink-950"
      }`}>
        
        {/* Target Image Background Layer with Dull Theme Mask (Requirement 11) */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src={wallpaper.fullResUrl || wallpaper.imageUrl}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover scale-110 blur-3xl opacity-35 brightness-75"
          />
          {/* Dull Theme Mask Layer */}
          <div className={`absolute inset-0 backdrop-blur-2xl ${
            isDark
              ? "bg-[#060e22]/90" // Deep Blue dull mask
              : "bg-pink-100/75"  // Baby Pink low-opacity dull mask
          }`} />
        </div>

        {/* Content Container (z-10 above target image background) */}
        <div className="relative z-10">
          
          {/* Top Header Bar */}
          <div className={`flex items-center justify-between px-5 py-3.5 ${
            isDark ? "bg-[#050b1a]/60 border-b border-blue-900/30" : "bg-white/50 border-b border-pink-200/40"
          }`}>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono px-2.5 py-1 rounded-xl font-medium ${
                isDark
                  ? "bg-[#0f1f48] text-blue-200 ring-1 ring-blue-400/30"
                  : "bg-pink-100 text-pink-900 ring-1 ring-pink-300/50"
              }`}>
                {wallpaper.game.replace(/-/g, ' ').toUpperCase()}
              </span>
              <span className={`text-xs font-mono px-2.5 py-1 rounded-xl capitalize ${
                isDark ? "bg-[#091535]/80 text-blue-300/80" : "bg-white/70 text-pink-800"
              }`}>
                {wallpaper.category}
              </span>
              {wallpaper.featured && (
                <span className={`text-xs font-mono px-2 py-0.5 rounded-xl flex items-center gap-1 ${
                  isDark ? "bg-amber-950/60 text-amber-300 ring-1 ring-amber-500/30" : "bg-amber-50 text-amber-800 ring-1 ring-amber-300/50"
                }`}>
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Featured
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isDark 
                    ? "bg-[#0c1838]/80 text-blue-300 hover:text-white ring-1 ring-blue-500/20 hover:ring-blue-400/40" 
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
                    ? "bg-[#0c1838]/80 text-blue-300 hover:text-rose-400 ring-1 ring-blue-500/20 hover:ring-rose-500/40" 
                    : "bg-white/80 text-pink-700 hover:text-rose-600 ring-1 ring-pink-200"
                }`}
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Modal Body: Left Preview, Right Details */}
          <div className={`grid ${isFullscreen ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"} max-h-[80vh] overflow-y-auto custom-scrollbar`}>
            
            {/* Wallpaper Preview Area */}
            <div className={`${isFullscreen ? "col-span-1 min-h-[70vh]" : "lg:col-span-7"} relative bg-black/75 flex items-center justify-center p-4 min-h-[350px] sm:min-h-[450px]`}>
              <img
                src={wallpaper.fullResUrl || wallpaper.imageUrl}
                alt={wallpaper.title}
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  const target = e.currentTarget;
                  if (target.naturalWidth && target.naturalHeight) {
                    setImageRatio(target.naturalWidth / target.naturalHeight);
                  }
                }}
                className="max-h-[65vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl transition-transform duration-300"
              />

              <div className="absolute bottom-4 left-4 flex items-center gap-2 font-mono text-xs bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl text-blue-100 ring-1 ring-white/15">
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                <span>Full HD / 4K Sanity Asset</span>
              </div>
            </div>

            {/* Right Details & Action Panel */}
            {!isFullscreen && (
              <div className={`lg:col-span-5 p-6 flex flex-col justify-between space-y-6 ${
                isDark ? "bg-[#08122d]/70 lg:border-l border-blue-900/30" : "bg-white/50 lg:border-l border-pink-200/40"
              }`}>
                
                <div className="space-y-4">
                  
                  {/* Wallpaper Title */}
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
                      {wallpaper.title}
                    </h2>
                    {wallpaper.character && (
                      <p className={`text-xs sm:text-sm font-medium mt-1 flex items-center gap-1.5 ${
                        isDark ? "text-blue-300" : "text-pink-700"
                      }`}>
                        <span>Character:</span>
                        <strong className="underline underline-offset-4">{wallpaper.character}</strong>
                      </p>
                    )}
                  </div>

                  {/* Lore or Description */}
                  {wallpaper.description && (
                    <p className={`text-xs leading-relaxed ${
                      isDark ? "text-blue-200/80" : "text-pink-900/80"
                    }`}>
                      {wallpaper.description}
                    </p>
                  )}

                  {/* Stats (DOWNLOADS ONLY - Like count completely removed, Requirement 12) & Dominant Color */}
                  <div className={`flex items-center gap-4 text-xs font-mono py-2.5 ${
                    isDark ? "border-y border-blue-900/30 text-blue-300/80" : "border-y border-pink-200/40 text-pink-800/80"
                  }`}>
                    <span className="flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-blue-400" />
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
                        isDark ? "text-blue-400/70" : "text-pink-800/70"
                      }`}>
                        <Tag className="w-3 h-3" /> Tags:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {wallpaper.tags.map(tag => (
                          <span
                            key={tag}
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-xl ${
                              isDark
                                ? "bg-[#0f1f48] text-blue-200 ring-1 ring-blue-500/20"
                                : "bg-white/80 text-pink-800 ring-1 ring-pink-200"
                            }`}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 
                    Target Format & Aspect Ratio Buttons
                    - Disable buttons that do NOT match the image resolution
                    - When tapped, show snackbar hint that feature will be implemented soon (Requirement 10)
                  */}
                  <div className="space-y-2 pt-1">
                    <span className={`text-[11px] font-mono flex items-center justify-between font-medium ${
                      isDark ? "text-blue-300" : "text-pink-800"
                    }`}>
                      <span className="flex items-center gap-1.5">
                        <Monitor className="w-3.5 h-3.5" /> Select Format / Aspect Ratio
                      </span>
                      <span className={`text-[10px] font-mono ${isDark ? "text-blue-400/50" : "text-pink-800/50"}`}>
                        {selectedPreset.aspect}
                      </span>
                    </span>

                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                      {RESOLUTION_PRESETS.map((preset) => {
                        const isSelected = selectedPreset.value === preset.value;
                        const isMatching = doesPresetMatchImage(preset);

                        return (
                          <button
                            key={preset.value}
                            onClick={() => {
                              if (!isMatching) {
                                triggerSnackbar(
                                  `Crop & resize for ${preset.aspect} (${preset.label.split(' (')[0]}) will be implemented soon!`
                                );
                                return;
                              }
                              setSelectedPreset(preset);
                            }}
                            className={`p-2 rounded-xl text-left transition-all text-xs ${
                              isSelected
                                ? isDark
                                  ? "bg-[#182b5e] ring-1 ring-blue-400/60 text-white shadow-sm"
                                  : "bg-pink-200/90 ring-1 ring-pink-400/60 text-pink-950 shadow-sm"
                                : !isMatching
                                  ? isDark
                                    ? "bg-[#0b1633]/40 text-blue-400/40 ring-1 ring-blue-900/20 cursor-not-allowed opacity-60"
                                    : "bg-gray-100/50 text-gray-400 ring-1 ring-gray-200/40 cursor-not-allowed opacity-60"
                                  : isDark
                                    ? "bg-[#0b1736]/70 text-blue-200/80 ring-1 ring-blue-500/15 hover:ring-blue-400/35 hover:text-white cursor-pointer"
                                    : "bg-white/70 text-pink-900/80 ring-1 ring-pink-200/50 hover:ring-pink-300 hover:text-pink-950 cursor-pointer"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium truncate">{preset.label.split(' (')[0]}</span>
                              {!isMatching && (
                                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-amber-500/20 text-amber-300 ml-1">
                                  Soon
                                </span>
                              )}
                            </div>
                            <div className={`text-[10px] font-mono ${
                              isSelected 
                                ? (isDark ? "text-blue-300" : "text-pink-700") 
                                : (isDark ? "text-blue-400/50" : "text-pink-800/50")
                            }`}>
                              {preset.aspect} {preset.width ? `• ${preset.width}×${preset.height}` : '• Original'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Action Buttons Row */}
                <div className="space-y-2 pt-3">
                  <LiquidGlassButton
                    variant="accent"
                    size="lg"
                    className="w-full"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    icon={
                      downloadSuccess 
                        ? <Check className="w-4 h-4 text-emerald-300" /> 
                        : <Download className={`w-4 h-4 ${isDownloading ? 'animate-bounce' : ''}`} />
                    }
                  >
                    {isDownloading ? "Preparing Asset..." : downloadSuccess ? "Downloaded!" : `Download ${selectedPreset.label.split(' (')[0]}`}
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
                      icon={copiedLink ? <Check className="w-4 h-4 text-blue-400" /> : <Share2 className="w-4 h-4" />}
                      title="Copy Direct Image Link"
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

      {/* 
        Snackbar / Hint Notification for Non-Matching Aspect Ratios (Requirement 10)
      */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            className={`fixed bottom-8 z-50 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-2xl flex items-center gap-2.5 text-xs sm:text-sm font-medium ${
              isDark
                ? "bg-[#0f1f48]/95 text-blue-100 ring-1 ring-blue-400/40 shadow-black/80"
                : "bg-white/95 text-pink-950 ring-1 ring-pink-300/80 shadow-pink-200/50"
            }`}
          >
            <AlertCircle className={`w-4 h-4 shrink-0 ${isDark ? "text-amber-400" : "text-amber-600"}`} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
