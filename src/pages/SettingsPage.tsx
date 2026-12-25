import React, { useState } from 'react';
import { useTheme } from '../widgets/ThemeContext';
import { LiquidGlassButton } from '../widgets/LiquidGlassButton';
import {
  Database,
  RefreshCw,
  CheckCircle2,
  Copy,
  Server,
  ShieldCheck,
  Sun,
  Moon,
  Trash2,
  Lock,
  Cpu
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

  return (
    <div className="min-h-[80vh] py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-200">
      
      {/* Settings Header */}
      <div>
        <h1 className={`text-2xl sm:text-3xl font-serif font-bold tracking-tight ${
          isDark ? "text-zinc-100" : "text-pink-950"
        }`}>
          Settings & System Architecture
        </h1>
        <p className={`text-xs sm:text-sm mt-1 leading-relaxed ${
          isDark ? "text-zinc-400" : "text-pink-900/70"
        }`}>
          Runtime gateway status, secure content synchronization, origin configuration, and UI preferences.
        </p>
      </div>

      {/* Section 1: Secure Runtime API Gateway & Sync */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#131315]/85 shadow-[0_0_25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 text-zinc-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-4 ${
          isDark ? "border-white/8" : "border-pink-200/40"
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${
              isDark ? "bg-[var(--accent-soft)] text-[var(--accent-hex)] ring-1 ring-[var(--accent-border)]" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
            }`}>
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-serif font-bold text-base ${isDark ? "text-zinc-100" : "text-pink-950"}`}>
                Sanity Content Lake Gateway
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className={`text-xs font-mono ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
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
          </div>
        </div>

        {/* Runtime Architecture Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
          <div className={`p-3.5 rounded-2xl ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 flex items-center gap-1.5 ${isDark ? "text-zinc-400" : "text-pink-800/60"}`}>
              <Cpu className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : ""}`} /> Gateway Mode
            </span>
            <div className="font-mono text-sm font-semibold">
              <span className={isDark ? "text-emerald-300" : "text-emerald-700"}>Runtime Server Proxy</span>
            </div>
            <span className={`text-[10px] mt-1 block ${isDark ? "text-zinc-500" : "text-pink-800/50"}`}>
              Dynamic server-side queries
            </span>
          </div>

          <div className={`p-3.5 rounded-2xl ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 flex items-center gap-1.5 ${isDark ? "text-zinc-400" : "text-pink-800/60"}`}>
              <Lock className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : ""}`} /> Credential Shield
            </span>
            <div className="font-mono text-sm font-semibold">
              <span className={isDark ? "text-zinc-100" : "text-pink-900"}>Zero Client Exposure</span>
            </div>
            <span className={`text-[10px] mt-1 block ${isDark ? "text-zinc-500" : "text-pink-800/50"}`}>
              Protected in environment
            </span>
          </div>

          <div className={`p-3.5 rounded-2xl ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <span className={`text-[11px] font-mono uppercase block mb-1 flex items-center gap-1.5 ${isDark ? "text-zinc-400" : "text-pink-800/60"}`}>
              <Server className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : ""}`} /> Delivery Engine
            </span>
            <div className="font-mono text-sm font-semibold">
              <span className={isDark ? "text-zinc-100" : "text-pink-950"}>Global CDN Streaming</span>
            </div>
            <span className={`text-[10px] mt-1 block ${isDark ? "text-zinc-500" : "text-pink-800/50"}`}>
              High-throughput asset edge
            </span>
          </div>
        </div>
      </div>

      {/* Section 2: Security & Privacy Guarantee */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#131315]/85 shadow-[0_0_25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 text-zinc-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${
          isDark ? "border-white/8" : "border-pink-200/40"
        }`}>
          <div className={`p-3 rounded-2xl ${
            isDark ? "bg-[var(--accent-soft)] text-[var(--accent-hex)] ring-1 ring-[var(--accent-border)]" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
          }`}>
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`font-serif font-bold text-base ${isDark ? "text-zinc-100" : "text-pink-950"}`}>
              Data Protection & Privacy
            </h2>
            <p className={`text-xs ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
              Server-authoritative credential isolation
            </p>
          </div>
        </div>

        <div className={`space-y-3 pt-4 text-xs leading-relaxed ${isDark ? "text-zinc-300" : "text-pink-900/80"}`}>
          <p>
            Content lake identifiers and query configuration are securely managed on the backend server gateway (<code className="font-mono text-[11px] px-1 py-0.5 rounded bg-black/25">SANITY_PROJECT_ID</code>, <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-black/25">SANITY_DATASET</code>).
          </p>
          <p>
            The client browser makes requests exclusively to the local gateway (<code className="font-mono text-[11px] px-1 py-0.5 rounded bg-black/25">/api/sanity/*</code>). No sensitive access tokens, private database endpoints, or storage keys are stored on the client or exposed in the frontend bundle.
          </p>
        </div>
      </div>

      {/* Section 3: CORS Configuration Helper */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#131315]/85 shadow-[0_0_25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 text-zinc-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <div className={`flex items-center gap-3 pb-4 border-b ${
          isDark ? "border-white/8" : "border-pink-200/40"
        }`}>
          <div className={`p-3 rounded-2xl ${
            isDark ? "bg-[var(--accent-soft)] text-[var(--accent-hex)] ring-1 ring-[var(--accent-border)]" : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/40"
          }`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className={`font-serif font-bold text-base ${isDark ? "text-zinc-100" : "text-pink-950"}`}>
              CORS Origins (Sanity Studio Project)
            </h2>
            <p className={`text-xs ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
              Origins allowed to query the Sanity Content Lake
            </p>
          </div>
        </div>

        <div className="pt-4 space-y-3 text-xs">
          <p className={isDark ? "text-zinc-300" : "text-pink-900/80"}>
            To ensure live queries function without browser CORS blocks, ensure your active preview URL is listed under Sanity Project Settings → API → CORS Origins.
          </p>

          <div className={`p-3.5 rounded-2xl font-mono flex items-center justify-between ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className={`text-[10px] uppercase block ${isDark ? "text-zinc-500" : "text-pink-800/60"}`}>
                Current Application Origin
              </span>
              <span className={isDark ? "text-[var(--accent-text)]" : "text-pink-800"}>{currentOrigin}</span>
            </div>
            <button
              onClick={() => handleCopy(currentOrigin, 'origin')}
              className={`p-1.5 rounded-xl cursor-pointer transition-colors ${
                isDark ? "bg-[#1c1c1f] text-zinc-200 ring-1 ring-white/10 hover:ring-[var(--accent-border)]" : "bg-pink-100 text-pink-800 ring-1 ring-pink-200"
              }`}
              title="Copy current origin URL"
            >
              {copiedField === 'origin' ? <CheckCircle2 className={`w-3.5 h-3.5 ${isDark ? "text-[var(--accent-hex)]" : "text-pink-600"}`} /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Section 4: Preferences & Storage */}
      <div className={`rounded-3xl p-5 sm:p-6 backdrop-blur-xl transition-colors ${
        isDark 
          ? "bg-[#131315]/85 shadow-[0_0_25px_rgba(0,0,0,0.6)] ring-1 ring-white/10 text-zinc-100" 
          : "bg-white/70 shadow-[0_0_20px_rgba(244,114,182,0.15)] ring-1 ring-pink-300/30 text-pink-950"
      }`}>
        <h2 className={`font-serif font-bold text-base mb-4 ${isDark ? "text-zinc-100" : "text-pink-950"}`}>
          Preferences & Storage
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Theme Switcher */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Theme Mode</span>
              <span className={`text-[11px] ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
                Currently {isDark ? "Subtle Charcoal (Dynamic Highlight)" : "Baby Pink (Low Opacity)"}
              </span>
            </div>
            <button
              onClick={toggleTheme}
              className={`mt-3 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                isDark 
                  ? "bg-[var(--accent-soft)] text-[var(--accent-text)] ring-1 ring-[var(--accent-border)] hover:bg-[var(--accent-muted)]" 
                  : "bg-pink-100 text-pink-900 ring-1 ring-pink-300 hover:bg-pink-200"
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>Toggle Theme</span>
            </button>
          </div>

          {/* Clear Vault */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? "bg-[#0e0e10]/75 ring-1 ring-white/8" : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div>
              <span className="text-xs font-semibold block">Vault Bookmarks</span>
              <span className={`text-[11px] ${isDark ? "text-zinc-400" : "text-pink-800/70"}`}>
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
