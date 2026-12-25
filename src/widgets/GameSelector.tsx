import React from 'react';
import { SANITY_GAMES, GameOption } from '../models/game_categories';
import { useTheme } from './ThemeContext';

interface GameSelectorProps {
  selectedGameId: string;
  onSelectGame: (gameId: string) => void;
  activeCountMap?: Record<string, number>;
}

export const GameSelector: React.FC<GameSelectorProps> = ({
  selectedGameId,
  onSelectGame,
  activeCountMap
}) => {
  const { isDark } = useTheme();

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <div className="flex items-center gap-2 min-w-max px-0.5">
        {SANITY_GAMES.map((game: GameOption) => {
          const isSelected = game.id === selectedGameId;
          const count = activeCountMap?.[game.id] ?? game.wallpaperCount;

          return (
            <button
              key={game.id}
              onClick={() => onSelectGame(game.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-150 backdrop-blur-md border cursor-pointer text-xs font-medium ${
                isSelected
                  ? isDark
                    ? "bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--accent-border)] shadow-xs"
                    : "bg-pink-100 text-pink-950 border-pink-300 shadow-xs"
                  : isDark
                    ? "bg-[#161618]/75 text-zinc-300 border-white/10 hover:border-[var(--accent-border)] hover:text-zinc-100 hover:bg-[#1f1f22]/85"
                    : "bg-white/85 text-pink-900/70 border-pink-200/70 hover:border-pink-300 hover:text-pink-950 hover:bg-pink-50/60"
              }`}
            >
              {/* Clean Game Name without any icon or extra tags */}
              <span className="leading-none whitespace-nowrap">{game.title}</span>

              {/* Wallpaper Count Badge */}
              <span
                className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full font-mono border ${
                  isSelected
                    ? isDark
                      ? "bg-[var(--accent-muted)] text-[var(--accent-text)] border-[var(--accent-border)]"
                      : "bg-pink-200 text-pink-800 border-pink-300"
                    : isDark
                      ? "bg-[#101012]/80 text-zinc-400 border-white/10"
                      : "bg-pink-50/80 text-pink-600/70 border-pink-200/60"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
