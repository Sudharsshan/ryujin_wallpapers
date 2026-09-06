import React from 'react';
import { Shield, ExternalLink, X, Database } from 'lucide-react';
import { LiquidGlassButton } from './LiquidGlassButton';
import { SANITY_CONFIG } from '../misllaneous/sanity_service';
import { useTheme } from './ThemeContext';

export const CreditsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl bg-black/75 animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />

      <div className={`relative w-full max-w-lg rounded-3xl border shadow-2xl p-6 sm:p-8 z-10 transition-colors ${
        isDark
          ? "bg-[#0b0f19]/95 border-slate-800 text-slate-100 shadow-black/60"
          : "bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/60"
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-full border transition-colors cursor-pointer ${
            isDark
              ? "bg-slate-900 text-slate-400 hover:text-white border-slate-800"
              : "bg-slate-100 text-slate-500 hover:text-slate-900 border-slate-200"
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className={`p-3 rounded-2xl border ${
            isDark
              ? "bg-blue-950/60 text-blue-300 border-blue-800/60"
              : "bg-blue-50 text-blue-700 border-blue-200"
          }`}>
            <Shield className={`w-6 h-6 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold">Ryujin Wallpapers</h3>
            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>Architecture & Sanity CMS Connection</p>
          </div>
        </div>

        <div className={`space-y-4 text-xs leading-relaxed ${isDark ? "text-slate-300" : "text-slate-600"}`}>
          <p>
            Ryujin Wallpapers is a high-performance wallpaper discovery and download platform connected directly to the Sanity Studio repository.
          </p>

          <div className={`p-3.5 rounded-xl border space-y-2 font-mono text-[11px] ${
            isDark
              ? "bg-slate-950/70 border-slate-800"
              : "bg-slate-50 border-slate-200"
          }`}>
            <div className={`font-medium flex items-center gap-1.5 ${isDark ? "text-blue-300" : "text-blue-700"}`}>
              <Database className="w-3.5 h-3.5" />
              Connected Sanity Configuration
            </div>
            <ul className={`list-disc list-inside space-y-1 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              <li>Project ID: <span className={isDark ? "text-slate-200" : "text-slate-900"}>{SANITY_CONFIG.projectId}</span></li>
              <li>Dataset: <span className={isDark ? "text-slate-200" : "text-slate-900"}>{SANITY_CONFIG.dataset}</span></li>
              <li>Studio URL: <a href={SANITY_CONFIG.studioUrl} target="_blank" rel="noopener noreferrer" className={`underline ${isDark ? "text-pink-300 hover:text-pink-200" : "text-pink-600 hover:text-pink-700"}`}>{SANITY_CONFIG.studioUrl}</a></li>
              <li>Query Engine: Sanity Realtime GROQ CDN + Express Proxy Fallback</li>
            </ul>
          </div>

          <div className={`text-[11px] flex items-center justify-between pt-2 ${isDark ? "text-slate-500" : "text-slate-400"}`}>
            <span>Ryujin Wallpapers Platform</span>
            <span className="font-mono">Sanity Studio Edition</span>
          </div>
        </div>

        <div className={`mt-6 pt-4 border-t flex justify-end ${isDark ? "border-slate-800" : "border-slate-200"}`}>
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
    <footer className={`w-full border-t backdrop-blur-md py-8 px-4 mt-20 transition-colors ${
      isDark
        ? "border-slate-800/80 bg-[#080c16]/80 text-slate-400"
        : "border-slate-200/80 bg-slate-50/80 text-slate-500"
    }`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Shield className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
          <span className={`font-serif font-medium ${isDark ? "text-slate-200" : "text-slate-800"}`}>Ryujin Wallpapers</span>
          <span className={isDark ? "text-slate-600" : "text-slate-300"}>•</span>
          <span>Sanity CMS Connected</span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href={SANITY_CONFIG.studioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1 transition-colors ${
              isDark ? "text-pink-300 hover:text-pink-200" : "text-pink-600 hover:text-pink-700"
            }`}
          >
            <span>Sanity Studio</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={onOpenCredits}
            className={`transition-colors cursor-pointer ${
              isDark ? "hover:text-slate-200" : "hover:text-slate-900"
            }`}
          >
            Credits & Architecture
          </button>
        </div>
      </div>
    </footer>
  );
};
