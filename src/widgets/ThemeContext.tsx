import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Wallpaper } from '../models/wallpaper_loader';

type Theme = 'dark' | 'light';

export interface DynamicAccent {
  hex: string;
  rgb: string;
  text: string;
  solid: string;
  contrast: string;
  soft: string;
  muted: string;
  border: string;
  borderStrong: string;
  glow: string;
}

const DEFAULT_ACCENT: DynamicAccent = {
  hex: '#b8b8c0',
  rgb: '184, 184, 192',
  text: '#d4d4d8',
  solid: '#b8b8c0',
  contrast: '#0c0c0e',
  soft: 'rgba(184, 184, 192, 0.12)',
  muted: 'rgba(184, 184, 192, 0.2)',
  border: 'rgba(184, 184, 192, 0.3)',
  borderStrong: 'rgba(184, 184, 192, 0.48)',
  glow: 'rgba(184, 184, 192, 0.18)',
};

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function buildAccentFromHex(sourceHex: string): DynamicAccent {
  const rgb = hexToRgb(sourceHex);
  if (!rgb) return DEFAULT_ACCENT;

  const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
  const isMono = s < 0.06;

  // Keep saturation subtle and calm against neutral grey/black surfaces
  const accentS = isMono ? 0.03 : clamp(s * 0.72, 0.14, 0.42);
  const accentL = clamp(l > 0.78 ? 0.76 : l < 0.5 ? 0.7 : l, 0.68, 0.78);
  const textS = isMono ? 0.02 : clamp(accentS * 0.8, 0.1, 0.34);
  const textL = clamp(accentL + 0.09, 0.8, 0.87);
  const solidS = isMono ? 0.03 : clamp(accentS * 1.05, 0.16, 0.42);
  const solidL = clamp(accentL - 0.04, 0.64, 0.74);

  const [ar, ag, ab] = hslToRgb(h, accentS, accentL);
  const [tr, tg, tb] = hslToRgb(h, textS, textL);
  const [sr, sg, sb] = hslToRgb(h, solidS, solidL);

  const hex = rgbToHex(ar, ag, ab);
  const text = rgbToHex(tr, tg, tb);
  const solid = rgbToHex(sr, sg, sb);
  const rgbStr = `${ar}, ${ag}, ${ab}`;

  // Relative luminance check for readable text on solid accent buttons
  const luminance = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;
  const contrast = luminance > 0.56 ? '#0c0c0e' : '#f4f4f5';

  return {
    hex,
    rgb: rgbStr,
    text,
    solid,
    contrast,
    soft: `rgba(${rgbStr}, 0.12)`,
    muted: `rgba(${rgbStr}, 0.2)`,
    border: `rgba(${rgbStr}, 0.32)`,
    borderStrong: `rgba(${rgbStr}, 0.5)`,
    glow: `rgba(${rgbStr}, 0.18)`,
  };
}

function extractSubtleAccent(wallpaper: Wallpaper | null): DynamicAccent {
  if (!wallpaper) return DEFAULT_ACCENT;

  const palette = wallpaper.palette;
  const candidates = [
    palette?.lightMuted?.background,
    palette?.muted?.background,
    palette?.dominant?.background,
    palette?.lightVibrant?.background,
    palette?.vibrant?.background,
    palette?.darkVibrant?.background,
    palette?.darkMuted?.background,
    wallpaper.dominantColor,
  ].filter((c): c is string => typeof c === 'string' && c.length > 0);

  if (candidates.length === 0) return DEFAULT_ACCENT;

  // Prefer the first swatch that carries a real hint of hue rather than pure grey/black
  for (const hex of candidates) {
    const rgb = hexToRgb(hex);
    if (!rgb) continue;
    const [, s] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    if (s >= 0.09) {
      return buildAccentFromHex(hex);
    }
  }

  return buildAccentFromHex(candidates[0]);
}

function applyAccentCssVars(accent: DynamicAccent) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--accent-hex', accent.hex);
  root.style.setProperty('--accent-rgb', accent.rgb);
  root.style.setProperty('--accent-text', accent.text);
  root.style.setProperty('--accent-solid', accent.solid);
  root.style.setProperty('--accent-contrast', accent.contrast);
  root.style.setProperty('--accent-soft', accent.soft);
  root.style.setProperty('--accent-muted', accent.muted);
  root.style.setProperty('--accent-border', accent.border);
  root.style.setProperty('--accent-border-strong', accent.borderStrong);
  root.style.setProperty('--accent-glow', accent.glow);
}

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  accent: DynamicAccent;
  setAccentFromWallpaper: (wallpaper: Wallpaper | null) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ryujin_theme') as Theme;
      if (saved === 'dark' || saved === 'light') return saved;
      // Default to dark mode for cinematic wallpaper experience, with instant light mode toggle
      return 'dark';
    }
    return 'dark';
  });

  const [accent, setAccent] = useState<DynamicAccent>(DEFAULT_ACCENT);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ryujin_theme', theme);
      const root = document.documentElement;
      if (theme === 'dark') {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.add('light');
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  useEffect(() => {
    applyAccentCssVars(accent);
  }, [accent]);

  const setAccentFromWallpaper = useCallback((wallpaper: Wallpaper | null) => {
    setAccent(extractSubtleAccent(wallpaper));
  }, []);

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        toggleTheme,
        setTheme,
        accent,
        setAccentFromWallpaper,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
