import React from 'react';
import { Shield, ExternalLink, X, Database } from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { SANITY_CONFIG } from '../misllaneous/sanity_service';
import { useTheme } from './ThemeContext';

export const CreditsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl bg-black/80 animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />

      <div className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 z-10 transition-colors ${
        isDark
          ? "bg-[#091533]/95 shadow-[0_0_35px_rgba(3,7,22,0.8)] ring-1 ring-blue-500/20 text-blue-100"
          : "bg-white/95 shadow-[0_0_30px_rgba(244,114,182,0.3)] ring-1 ring-pink-300/40 text-pink-950"
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-colors cursor-pointer ${
            isDark
              ? "bg-[#0c1838] text-blue-300 hover:text-white ring-1 ring-blue-500/20"
              : "bg-pink-50 text-pink-700 hover:text-pink-950 ring-1 ring-pink-200"
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className={`p-3 rounded-2xl ${
            isDark
              ? "bg-[#112352] text-blue-400 ring-1 ring-blue-400/30"
              : "bg-pink-100 text-pink-700 ring-1 ring-pink-300/50"
          }`}>
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold">Ryujin Wallpapers</h3>
            <p className={`text-xs ${isDark ? "text-blue-300/70" : "text-pink-800/70"}`}>Architecture & Sanity CMS Connection</p>
          </div>
        </div>

        <div className={`space-y-4 text-xs leading-relaxed ${isDark ? "text-blue-200/80" : "text-pink-900/80"}`}>
          <p>
            Ryujin Wallpapers is a high-performance wallpaper discovery and download platform connected directly to the Sanity Studio repository.
          </p>

          <div className={`p-4 rounded-2xl space-y-2 font-mono text-[11px] ${
            isDark
              ? "bg-[#060e22]/80 ring-1 ring-blue-500/15"
              : "bg-pink-50/70 ring-1 ring-pink-200/50"
          }`}>
            <div className={`font-medium flex items-center gap-1.5 ${isDark ? "text-blue-300" : "text-pink-700"}`}>
              <Database className="w-3.5 h-3.5" />
              Connected Sanity Configuration
            </div>
            <ul className={`list-disc list-inside space-y-1 ${isDark ? "text-blue-400/70" : "text-pink-800/70"}`}>
              <li>Project ID: <span className={isDark ? "text-blue-200" : "text-pink-900"}>{SANITY_CONFIG.projectId}</span></li>
              <li>Dataset: <span className={isDark ? "text-blue-200" : "text-pink-900"}>{SANITY_CONFIG.dataset}</span></li>
              <li>Studio URL: <a href={SANITY_CONFIG.studioUrl} target="_blank" rel="noopener noreferrer" className={`underline ${isDark ? "text-blue-300 hover:text-white" : "text-pink-700 hover:text-pink-950"}`}>{SANITY_CONFIG.studioUrl}</a></li>
              <li>Query Engine: Sanity Realtime GROQ CDN + Express Proxy Fallback</li>
            </ul>
          </div>

          <div className={`text-[11px] flex items-center justify-between pt-2 ${isDark ? "text-blue-400/60" : "text-pink-800/60"}`}>
            <span>Ryujin Wallpapers Platform</span>
            <span className="font-mono">Sanity Studio Edition</span>
          </div>
        </div>

        <div className={`mt-6 pt-4 flex justify-end ${isDark ? "border-t border-blue-900/30" : "border-t border-pink-200/40"}`}>
          <LiquidGlassButton variant="primary" onClick={onClose}>
            Close
          </LiquidGlassButton>
        </div>
      </div>
    </div>
  );
};

export const FooterCredits: React.FC<{ onOpenCredits: () => void }> = ({ onOpenCredits }) => {
  const { isDark } = useTheme();

  return (
    <footer className={`w-full backdrop-blur-xl py-8 px-4 mt-20 transition-colors ${
      isDark
        ? "bg-[#060e22]/80 text-blue-300/70 ring-1 ring-blue-500/10"
        : "bg-white/60 text-pink-900/70 ring-1 ring-pink-200/40"
    }`}>
      <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Shield className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-pink-500"}`} />
          <span className={`font-serif font-medium ${isDark ? "text-blue-100" : "text-pink-950"}`}>Ryujin Wallpapers</span>
          <span className={isDark ? "text-blue-900" : "text-pink-300"}>•</span>
          <span>Sanity CMS Connected</span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={SANITY_CONFIG.studioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1 transition-colors ${
              isDark ? "text-blue-300 hover:text-white" : "text-pink-700 hover:text-pink-950"
            }`}
          >
            <span>Sanity Studio</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={onOpenCredits}
            className={`transition-colors cursor-pointer ${
              isDark ? "hover:text-white" : "hover:text-pink-950"
            }`}
          >
            Credits & Architecture
          </button>
        </div>
      </div>
    </footer>
  );
};
