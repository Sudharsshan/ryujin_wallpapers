import React, { useState } from 'react';
import { SANITY_CONFIG } from '../misllaneous/sanity_service';
import { useTheme } from '../widgets/ThemeContext';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import {
  Database,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Copy,
  Server,
  ShieldCheck,
  Sun,
  Moon,
  Trash2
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
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const queryEndpoint = `https://${SANITY_CONFIG.projectId}.api.sanity.io/v${SANITY_CONFIG.apiVersion}/data/query/${SANITY_CONFIG.dataset}`;
  const cdnImageBase = `https://cdn.sanity.io/images/${SANITY_CONFIG.projectId}/${SANITY_CONFIG.dataset}/`;

  return (
    <div className="min-h-[80vh] py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-200">
      
      {/* Settings Header */}
      <div>
        <h1 className={`text-2xl sm:text-3xl font-serif font-bold tracking-tight ${
          isDark ? "text-blue-50" : "text-pink-950"
        }`}>
          Settings & Configuration
        </h1>
        <p className={`text-xs sm:text-sm mt-1 leading-relaxed ${
          isDark ? "text-blue-200/70" : "text-pink-900/70"
        }`}>
          Manage live Sanity CMS database connections, API endpoints, CORS origins, and app preferences.
        </p>
      </div>

      {/* Section 1: Sanity Studio & Database Configuration */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#091533]/85 shadow-[0_0_25px_rgba(3,7,22,0.6)] ring-1 ring-blue-500/15 text-blue-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-4 ${
          isDark ? "border-blue-900/30" : "border-pink-200/40"
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${
              isDark ? "bg-[#112352] text-blue-300 ring-1 ring-blue-400/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
            }`}>
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-serif font-bold text-base ${isDark ? "text-blue-50" : "text-pink-950"}`}>
                Sanity CMS Database
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className={`text-xs font-mono ${isDark ? "text-blue-300/70" : "text-pink-800/70"}`}>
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
          <div className={`p-3.5 rounded-2xl ${
            isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
              Project ID
            </span>
            <div className="flex items-center justify-between font-mono text-sm font-semibold">
              <span className={isDark ? "text-blue-200" : "text-pink-900"}>{SANITY_CONFIG.projectId}</span>
              <button
                onClick={() => handleCopy(SANITY_CONFIG.projectId, 'projectId')}
                className="opacity-70 hover:opacity-100 cursor-pointer p-1"
                title="Copy Project ID"
              >
                {copiedField === 'projectId' ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className={`p-3.5 rounded-2xl ${
            isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
              Dataset
            </span>
            <div className="flex items-center justify-between font-mono text-sm font-semibold">
              <span className={isDark ? "text-blue-300" : "text-pink-800"}>{SANITY_CONFIG.dataset}</span>
              <button
                onClick={() => handleCopy(SANITY_CONFIG.dataset, 'dataset')}
                className="opacity-70 hover:opacity-100 cursor-pointer p-1"
                title="Copy Dataset"
              >
                {copiedField === 'dataset' ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className={`p-3.5 rounded-2xl ${
            isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
              API Version
            </span>
            <div className="flex items-center justify-between font-mono text-sm font-semibold">
              <span className={isDark ? "text-blue-100" : "text-pink-950"}>v{SANITY_CONFIG.apiVersion}</span>
              <button
                onClick={() => handleCopy(SANITY_CONFIG.apiVersion, 'apiVersion')}
                className="opacity-70 hover:opacity-100 cursor-pointer p-1"
                title="Copy API Version"
              >
                {copiedField === 'apiVersion' ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Endpoints & Query Engine */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#091533]/85 shadow-[0_0_25px_rgba(3,7,22,0.6)] ring-1 ring-blue-500/15 text-blue-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${
          isDark ? "border-blue-900/30" : "border-pink-200/40"
        }`}>
          <div className={`p-3 rounded-2xl ${
            isDark ? "bg-[#112352] text-blue-300 ring-1 ring-blue-400/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
          }`}>
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`font-serif font-bold text-base ${isDark ? "text-blue-50" : "text-pink-950"}`}>
              Endpoints & Asset CDN
            </h2>
            <p className={`text-xs ${isDark ? "text-blue-300/70" : "text-pink-800/70"}`}>
              Realtime GROQ queries and image transformation routes
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-4 font-mono text-xs">
          <div>
            <span className={`text-[11px] block mb-1 uppercase ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
              GROQ Query Endpoint
            </span>
            <div className={`flex items-center justify-between p-3 rounded-2xl ${
              isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10 text-blue-200" : "bg-pink-50/70 ring-1 ring-pink-200/50 text-pink-900"
            }`}>
              <span className="truncate pr-2">{queryEndpoint}</span>
              <button
                onClick={() => handleCopy(queryEndpoint, 'queryEndpoint')}
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                {copiedField === 'queryEndpoint' ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <span className={`text-[11px] block mb-1 uppercase ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
              Sanity CDN Asset URL
            </span>
            <div className={`flex items-center justify-between p-3 rounded-2xl ${
              isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10 text-blue-200" : "bg-pink-50/70 ring-1 ring-pink-200/50 text-pink-900"
            }`}>
              <span className="truncate pr-2">{cdnImageBase}</span>
              <button
                onClick={() => handleCopy(cdnImageBase, 'cdnImageBase')}
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                {copiedField === 'cdnImageBase' ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: CORS Configuration Helper */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#091533]/85 shadow-[0_0_25px_rgba(3,7,22,0.6)] ring-1 ring-blue-500/15 text-blue-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${
          isDark ? "border-blue-900/30" : "border-pink-200/40"
        }`}>
          <div className={`p-3 rounded-2xl ${
            isDark ? "bg-[#112352] text-blue-300 ring-1 ring-blue-400/20" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
          }`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`font-serif font-bold text-base ${isDark ? "text-blue-50" : "text-pink-950"}`}>
              CORS Origins (Sanity Studio Project)
            </h2>
            <p className={`text-xs ${isDark ? "text-blue-300/70" : "text-pink-800/70"}`}>
              Origins allowed to query the Sanity Content Lake
            </p>
          </div>
        </div>

        <div className="pt-4 space-y-3 text-xs">
          <p className={isDark ? "text-blue-200/80" : "text-pink-900/80"}>
            To ensure live queries function without browser CORS blocks, ensure your active preview URL is listed under Sanity Project Settings → API → CORS Origins.
          </p>

          <div className={`p-3.5 rounded-2xl font-mono flex items-center justify-between ${
            isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className={`text-[10px] uppercase block ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
                Current Application Origin
              </span>
              <span className={isDark ? "text-blue-200" : "text-pink-800"}>{currentOrigin}</span>
            </div>
            <button
              onClick={() => handleCopy(currentOrigin, 'origin')}
              className={`p-1.5 rounded-xl cursor-pointer ${
                isDark ? "bg-[#10224e] text-blue-300 ring-1 ring-blue-500/20 hover:ring-blue-400/40" : "bg-pink-100 text-pink-800 ring-1 ring-pink-200"
              }`}
              title="Copy current origin URL"
            >
              {copiedField === 'origin' ? <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Section 4: Preferences & Storage */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#091533]/85 shadow-[0_0_25px_rgba(3,7,22,0.6)] ring-1 ring-blue-500/15 text-blue-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <h2 className={`font-serif font-bold text-base mb-4 ${isDark ? "text-blue-50" : "text-pink-950"}`}>
          Preferences & Storage
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Theme Switcher */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Theme Mode</span>
              <span className={`text-[11px] ${isDark ? "text-blue-300/70" : "text-pink-800/70"}`}>
                Currently {isDark ? "Deep Blue" : "Baby Pink (Low Opacity)"}
              </span>
            </div>
            <button
              onClick={toggleTheme}
              className={`mt-3 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                isDark 
                  ? "bg-[#142654] text-blue-100 ring-1 ring-blue-400/40 hover:bg-[#1c3574]" 
                  : "bg-pink-100 text-pink-900 ring-1 ring-pink-300 hover:bg-pink-200"
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>Toggle Theme</span>
            </button>
          </div>

          {/* Clear Vault */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? "bg-[#060e22]/70 ring-1 ring-blue-500/10" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Vault Bookmarks</span>
              <span className={`text-[11px] ${isDark ? "text-blue-300/70" : "text-pink-800/70"}`}>
                {favoritesCount} saved wallpapers
              </span>
            </div>
            <button
              onClick={onClearFavorites}
              disabled={favoritesCount === 0}
              className={`mt-3 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                favoritesCount > 0
                  ? isDark 
                    ? "bg-rose-950/50 text-rose-200 ring-1 ring-rose-500/30 hover:bg-rose-900/60" 
                    : "bg-rose-100 text-rose-700 ring-1 ring-rose-300 hover:bg-rose-200"
                  : "opacity-40 cursor-not-allowed"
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
