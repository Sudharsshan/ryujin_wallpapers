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
                    ? "bg-pink-950/70 text-pink-100 border-pink-500/60 shadow-xs shadow-pink-950/40"
                    : "bg-pink-100 text-pink-950 border-pink-300 shadow-xs"
                  : isDark
                    ? "bg-[#1f0e1a]/60 text-pink-200/70 border-pink-950/60 hover:border-pink-800/60 hover:text-pink-100 hover:bg-[#2a1324]/70"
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
                      ? "bg-pink-900/60 text-pink-200 border-pink-700/60"
                      : "bg-pink-200 text-pink-800 border-pink-300"
                    : isDark
                      ? "bg-[#140811]/80 text-pink-300/60 border-pink-950"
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
