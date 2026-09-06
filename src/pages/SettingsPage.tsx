import React, { useState } from 'react';
import { SANITY_CONFIG } from '../misllaneous/sanity_service';
import { SoundEffects } from '../widgets/SoundEffects';
import { useTheme } from '../widgets/ThemeContext';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import {
  Database,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Copy,
  Server,
  Code,
  ShieldCheck,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Trash2,
  Info
} from 'lucide-react';

interface SettingsPageProps {
  totalWallpapersCount: number;
  onRefreshSanity: () => void;
  isLoading: boolean;
  onClearFavorites: () => void;
  favoritesCount: number;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  totalWallpapersCount,
  onRefreshSanity,
  isLoading,
  onClearFavorites,
  favoritesCount
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [isMuted, setIsMuted] = useState(SoundEffects.getMuted());
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleToggleAudio = () => {
    const muted = SoundEffects.toggleMute();
    setIsMuted(muted);
    if (!muted) SoundEffects.playClick();
  };

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const queryEndpoint = `https://${SANITY_CONFIG.projectId}.api.sanity.io/v${SANITY_CONFIG.apiVersion}/data/query/${SANITY_CONFIG.dataset}`;
  const cdnImageBase = `https://cdn.sanity.io/images/${SANITY_CONFIG.projectId}/${SANITY_CONFIG.dataset}/`;

  return (
    <div className="min-h-[80vh] py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-200">
      
      {/* Settings Header */}
      <div>
        <h1 className={`text-2xl sm:text-3xl font-serif font-bold tracking-tight ${
          isDark ? "text-slate-100" : "text-slate-900"
        }`}>
          Settings & Configuration
        </h1>
        <p className={`text-xs sm:text-sm mt-1 leading-relaxed ${
          isDark ? "text-slate-400" : "text-slate-600"
        }`}>
          Manage live Sanity CMS database connections, API endpoints, CORS origins, and app preferences.
        </p>
      </div>

      {/* Section 1: Sanity Studio & Database Configuration */}
      <div className={`rounded-2xl border p-5 sm:p-6 backdrop-blur-md transition-colors ${
        isDark ? "bg-[#0f1526]/75 border-slate-800/80" : "bg-white/85 border-slate-200/90 shadow-xs"
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-4 border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl border ${
              isDark ? "bg-blue-950/60 text-blue-300 border-blue-800/60" : "bg-blue-50 text-blue-700 border-blue-200"
            }`}>
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-serif font-bold text-base ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                Sanity CMS Database
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className={`text-xs font-mono ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Connected • {totalWallpapersCount} Published Wallpapers
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LiquidGlassButton
              variant="secondary"
              size="sm"
              icon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
              onClick={onRefreshSanity}
              disabled={isLoading}
            >
              {isLoading ? "Syncing..." : "Sync Dataset"}
            </LiquidGlassButton>

            <a
              href={SANITY_CONFIG.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-xs"
            >
              <span>Open Studio</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Database Parameters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
          <div className={`p-3.5 rounded-xl border ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-200"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              Project ID
            </span>
            <div className="flex items-center justify-between font-mono text-sm font-semibold">
              <span className={isDark ? "text-blue-300" : "text-blue-700"}>{SANITY_CONFIG.projectId}</span>
              <button
                onClick={() => handleCopy(SANITY_CONFIG.projectId, 'projectId')}
                className="opacity-70 hover:opacity-100 cursor-pointer p-1"
                title="Copy Project ID"
              >
                {copiedField === 'projectId' ? <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className={`p-3.5 rounded-xl border ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-200"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              Dataset
            </span>
            <div className="flex items-center justify-between font-mono text-sm font-semibold">
              <span className={isDark ? "text-pink-300" : "text-pink-700"}>{SANITY_CONFIG.dataset}</span>
              <button
                onClick={() => handleCopy(SANITY_CONFIG.dataset, 'dataset')}
                className="opacity-70 hover:opacity-100 cursor-pointer p-1"
                title="Copy Dataset"
              >
                {copiedField === 'dataset' ? <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className={`p-3.5 rounded-xl border ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-200"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              API Version
            </span>
            <div className="flex items-center justify-between font-mono text-sm font-semibold">
              <span className={isDark ? "text-slate-200" : "text-slate-800"}>v{SANITY_CONFIG.apiVersion}</span>
              <button
                onClick={() => handleCopy(SANITY_CONFIG.apiVersion, 'apiVersion')}
                className="opacity-70 hover:opacity-100 cursor-pointer p-1"
                title="Copy API Version"
              >
                {copiedField === 'apiVersion' ? <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Endpoints & Query Engine */}
      <div className={`rounded-2xl border p-5 sm:p-6 backdrop-blur-md transition-colors ${
        isDark ? "bg-[#0f1526]/75 border-slate-800/80" : "bg-white/85 border-slate-200/90 shadow-xs"
      }`}>
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800/60">
          <div className={`p-3 rounded-2xl border ${
            isDark ? "bg-pink-950/60 text-pink-300 border-pink-800/60" : "bg-pink-50 text-pink-700 border-pink-200"
          }`}>
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`font-serif font-bold text-base ${isDark ? "text-slate-100" : "text-slate-900"}`}>
              Endpoints & Asset CDN
            </h2>
            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Realtime GROQ queries and image transformation routes
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-4 font-mono text-xs">
          <div>
            <span className={`text-[11px] block mb-1 uppercase ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              GROQ Query Endpoint
            </span>
            <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
              isDark ? "bg-slate-950/60 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-800"
            }`}>
              <span className="truncate pr-2">{queryEndpoint}</span>
              <button
                onClick={() => handleCopy(queryEndpoint, 'queryEndpoint')}
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                {copiedField === 'queryEndpoint' ? <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <span className={`text-[11px] block mb-1 uppercase ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Sanity CDN Asset URL
            </span>
            <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
              isDark ? "bg-slate-950/60 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-800"
            }`}>
              <span className="truncate pr-2">{cdnImageBase}</span>
              <button
                onClick={() => handleCopy(cdnImageBase, 'cdnImageBase')}
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                {copiedField === 'cdnImageBase' ? <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: CORS Configuration Helper */}
      <div className={`rounded-2xl border p-5 sm:p-6 backdrop-blur-md transition-colors ${
        isDark ? "bg-[#0f1526]/75 border-slate-800/80" : "bg-white/85 border-slate-200/90 shadow-xs"
      }`}>
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800/60">
          <div className={`p-3 rounded-2xl border ${
            isDark ? "bg-blue-950/60 text-blue-300 border-blue-800/60" : "bg-blue-50 text-blue-700 border-blue-200"
          }`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`font-serif font-bold text-base ${isDark ? "text-slate-100" : "text-slate-900"}`}>
              CORS Origins (Sanity Studio Project)
            </h2>
            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              Origins allowed to query the Sanity Content Lake
            </p>
          </div>
        </div>

        <div className="pt-4 space-y-3 text-xs">
          <p className={isDark ? "text-slate-300" : "text-slate-600"}>
            To ensure live queries function without browser CORS blocks, ensure your active preview URL is listed under Sanity Project Settings → API → CORS Origins.
          </p>

          <div className={`p-3 rounded-xl border font-mono flex items-center justify-between ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}>
            <div>
              <span className={`text-[10px] uppercase block ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                Current Application Origin
              </span>
              <span className={isDark ? "text-blue-300" : "text-blue-700"}>{currentOrigin}</span>
            </div>
            <button
              onClick={() => handleCopy(currentOrigin, 'origin')}
              className="p-1.5 rounded-lg border border-slate-700 hover:border-slate-500 cursor-pointer"
              title="Copy current origin URL"
            >
              {copiedField === 'origin' ? <CheckCircle2 className="w-3.5 h-3.5 text-pink-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Section 4: Experience & Application Settings */}
      <div className={`rounded-2xl border p-5 sm:p-6 backdrop-blur-md transition-colors ${
        isDark ? "bg-[#0f1526]/75 border-slate-800/80" : "bg-white/85 border-slate-200/90 shadow-xs"
      }`}>
        <h2 className={`font-serif font-bold text-base mb-4 ${isDark ? "text-slate-100" : "text-slate-900"}`}>
          Preferences & Storage
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Theme Switcher */}
          <div className={`p-4 rounded-xl border flex flex-col justify-between ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-200"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Theme Mode</span>
              <span className={`text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Currently {isDark ? "Dark Twilight" : "Light Porcelain"}
              </span>
            </div>
            <button
              onClick={() => {
                SoundEffects.playClick();
                toggleTheme();
              }}
              className={`mt-3 flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                isDark 
                  ? "bg-slate-900 text-pink-300 border-slate-700 hover:border-pink-500" 
                  : "bg-white text-blue-700 border-slate-300 hover:border-blue-400"
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>Toggle Theme</span>
            </button>
          </div>

          {/* Audio Effects */}
          <div className={`p-4 rounded-xl border flex flex-col justify-between ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-200"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Sound Effects</span>
              <span className={`text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                {isMuted ? "Sound muted" : "Interactive audio active"}
              </span>
            </div>
            <button
              onClick={handleToggleAudio}
              className={`mt-3 flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                isDark 
                  ? "bg-slate-900 text-slate-200 border-slate-700 hover:border-slate-500" 
                  : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
              }`}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isMuted ? "Unmute" : "Mute Sound"}</span>
            </button>
          </div>

          {/* Clear Vault */}
          <div className={`p-4 rounded-xl border flex flex-col justify-between ${
            isDark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-200"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Vault Bookmarks</span>
              <span className={`text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                {favoritesCount} saved wallpapers
              </span>
            </div>
            <button
              onClick={() => {
                SoundEffects.playClick();
                onClearFavorites();
              }}
              disabled={favoritesCount === 0}
              className={`mt-3 flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                favoritesCount > 0
                  ? isDark 
                    ? "bg-rose-950/40 text-rose-300 border-rose-800/60 hover:border-rose-600" 
                    : "bg-rose-50 text-rose-700 border-rose-200 hover:border-rose-300"
                  : "opacity-40 cursor-not-allowed border-transparent"
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Vault</span>
            </button>
          </div>

        </div>
      </div>

    </div>
  );
};
