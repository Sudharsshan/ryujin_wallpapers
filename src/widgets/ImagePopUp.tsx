import React, { useState } from 'react';
import { Wallpaper } from '../models/wallpaper_loader';
import { RESOLUTION_PRESETS } from '../models/game_categories';
import { LiquidGlassButton } from './LiquidGlassButton';
import { SoundEffects } from './SoundEffects';
import { useTheme } from './ThemeContext';
import {
  X,
  Download,
  Bookmark,
  Sparkles,
  Heart,
  Share2,
  Check,
  Maximize2,
  Minimize2,
  Eye,
  Tag,
  Palette,
  Monitor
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
  const { isDark } = useTheme();

  // Handle high-resolution download via Sanity Asset CDN
  const handleDownload = async () => {
    SoundEffects.playSummon();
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto backdrop-blur-md bg-black/75 animate-in fade-in duration-200">
      
      {/* Click outside to close backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className={`relative z-10 w-full max-w-5xl rounded-3xl border overflow-hidden shadow-2xl backdrop-blur-xl my-auto transition-colors ${
        isDark
          ? "bg-[#0b0f19]/95 border-slate-800 text-slate-100"
          : "bg-white/95 border-slate-200 text-slate-900"
      }`}>
        
        {/* Top Header Bar */}
        <div className={`flex items-center justify-between px-5 py-3.5 border-b ${
          isDark ? "border-slate-800/80 bg-slate-950/40" : "border-slate-200/80 bg-slate-50/50"
        }`}>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-mono px-2.5 py-1 rounded-lg border font-medium ${
              isDark
                ? "bg-blue-950/60 text-blue-300 border-blue-800/50"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }`}>
              {wallpaper.game.replace(/-/g, ' ').toUpperCase()}
            </span>
            <span className={`text-xs font-mono px-2 py-0.5 rounded border capitalize ${
              isDark ? "bg-slate-900 text-slate-400 border-slate-800" : "bg-white text-slate-600 border-slate-200"
            }`}>
              {wallpaper.category}
            </span>
            {wallpaper.featured && (
              <span className={`text-xs font-mono px-2 py-0.5 rounded border flex items-center gap-1 ${
                isDark ? "bg-pink-950/60 text-pink-300 border-pink-800/50" : "bg-pink-50 text-pink-700 border-pink-200"
              }`}>
                <Sparkles className="w-3 h-3 text-pink-400" />
                Featured
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className={`p-2 rounded-xl transition-colors cursor-pointer border ${
                isDark 
                  ? "bg-slate-900 text-slate-400 hover:text-white border-slate-800" 
                  : "bg-white text-slate-500 hover:text-slate-900 border-slate-200"
              }`}
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Preview"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors cursor-pointer border ${
                isDark 
                  ? "bg-slate-900 text-slate-400 hover:text-rose-400 border-slate-800" 
                  : "bg-white text-slate-500 hover:text-rose-600 border-slate-200"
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
          <div className={`${isFullscreen ? "col-span-1 min-h-[70vh]" : "lg:col-span-7"} relative bg-black/90 flex items-center justify-center p-4 min-h-[350px] sm:min-h-[450px]`}>
            <img
              src={wallpaper.fullResUrl || wallpaper.imageUrl}
              alt={wallpaper.title}
              referrerPolicy="no-referrer"
              className="max-h-[65vh] w-auto max-w-full object-contain rounded-xl shadow-2xl transition-transform duration-300"
            />

            <div className="absolute bottom-4 left-4 flex items-center gap-2 font-mono text-xs bg-black/70 backdrop-blur-md px-3 py-1 rounded-xl text-slate-300 border border-white/10">
              <Eye className="w-3.5 h-3.5 text-blue-300" />
              <span>Full HD / 4K Sanity Asset</span>
            </div>
          </div>

          {/* Right Details & Action Panel */}
          {!isFullscreen && (
            <div className={`lg:col-span-5 p-6 flex flex-col justify-between space-y-6 border-t lg:border-t-0 lg:border-l ${
              isDark ? "border-slate-800/80 bg-[#0d1222]/50" : "border-slate-200/80 bg-slate-50/40"
            }`}>
              
              <div className="space-y-4">
                
                {/* Wallpaper Title */}
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
                    {wallpaper.title}
                  </h2>
                  {wallpaper.character && (
                    <p className={`text-xs sm:text-sm font-medium mt-1 flex items-center gap-1.5 ${
                      isDark ? "text-pink-300" : "text-pink-600"
                    }`}>
                      <span>Character:</span>
                      <strong className="underline underline-offset-4">{wallpaper.character}</strong>
                    </p>
                  )}
                </div>

                {/* Lore or Description */}
                {wallpaper.description && (
                  <p className={`text-xs leading-relaxed ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}>
                    {wallpaper.description}
                  </p>
                )}

                {/* Stats & Dominant Color */}
                <div className={`flex items-center gap-4 text-xs font-mono py-2 border-y ${
                  isDark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"
                }`}>
                  <span className="flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" />
                    <strong>{wallpaper.stats?.downloads || 0}</strong> downloads
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-pink-500" />
                    <strong>{wallpaper.stats?.likes || 0}</strong> likes
                  </span>
                  {wallpaper.dominantColor && (
                    <span className="flex items-center gap-1.5 ml-auto">
                      <Palette className="w-3 h-3" />
                      <span
                        className="w-3 h-3 rounded-full border border-white/20 inline-block"
                        style={{ backgroundColor: wallpaper.dominantColor }}
                      />
                    </span>
                  )}
                </div>

                {/* Tags */}
                {wallpaper.tags && wallpaper.tags.length > 0 && (
                  <div>
                    <span className={`text-[11px] font-mono flex items-center gap-1 mb-1.5 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}>
                      <Tag className="w-3 h-3" /> Tags:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {wallpaper.tags.map(tag => (
                        <span
                          key={tag}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            isDark
                              ? "bg-slate-900/80 text-slate-300 border-slate-800"
                              : "bg-white text-slate-700 border-slate-200"
                          }`}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Target Format & Resolution Presets */}
                <div className="space-y-2 pt-1">
                  <span className={`text-[11px] font-mono flex items-center justify-between font-medium ${
                    isDark ? "text-blue-300" : "text-blue-700"
                  }`}>
                    <span className="flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5" /> Select Format / Aspect Ratio
                    </span>
                    <span className={`text-[10px] font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                      {selectedPreset.aspect}
                    </span>
                  </span>

                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                    {RESOLUTION_PRESETS.map((preset) => {
                      const isSelected = selectedPreset.value === preset.value;
                      return (
                        <button
                          key={preset.value}
                          onClick={() => {
                            SoundEffects.playClick();
                            setSelectedPreset(preset);
                          }}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer text-xs ${
                            isSelected
                              ? isDark
                                ? "bg-blue-950/70 border-blue-500/60 text-blue-200 shadow-xs"
                                : "bg-blue-50 border-blue-300 text-blue-800 shadow-xs"
                              : isDark
                                ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                                : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                          }`}
                        >
                          <div className="font-medium truncate">{preset.label.split(' (')[0]}</div>
                          <div className={`text-[10px] font-mono ${
                            isSelected 
                              ? (isDark ? "text-pink-300" : "text-pink-600") 
                              : (isDark ? "text-slate-500" : "text-slate-400")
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
                      SoundEffects.playClick();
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
                    icon={copiedLink ? <Check className="w-4 h-4 text-pink-400" /> : <Share2 className="w-4 h-4" />}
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
  );
};
