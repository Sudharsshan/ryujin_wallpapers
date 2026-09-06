import React from 'react';
import { SANITY_GAMES, GameOption } from '../models/game_categories';
import { Sparkles, ShieldAlert, Zap, Sword, Compass, Building2, Trees, Shapes } from 'lucide-react';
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

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Compass': return <Compass className="w-4 h-4" />;
      case 'Building2': return <Building2 className="w-4 h-4" />;
      case 'Trees': return <Trees className="w-4 h-4" />;
      case 'Shapes': return <Shapes className="w-4 h-4" />;
      case 'ShieldAlert': return <ShieldAlert className="w-4 h-4" />;
      case 'Zap': return <Zap className="w-4 h-4" />;
      case 'Sword': return <Sword className="w-4 h-4" />;
      case 'Sparkles':
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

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
                    ? "bg-blue-950/70 text-blue-100 border-blue-500/50 shadow-xs shadow-blue-950"
                    : "bg-blue-50/90 text-blue-900 border-blue-300 shadow-xs"
                  : isDark
                    ? "bg-slate-900/60 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200"
                    : "bg-white/80 text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <span className={
                isSelected 
                  ? (isDark ? "text-pink-300" : "text-pink-600") 
                  : (isDark ? "text-slate-500" : "text-slate-400")
              }>
                {getIcon(game.iconName)}
              </span>

              {/* Clean Game Name without any slug or tag tags */}
              <span className="leading-none whitespace-nowrap">{game.title}</span>

              {/* Wallpaper Count Badge */}
              <span
                className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full font-mono border ${
                  isSelected
                    ? isDark
                      ? "bg-blue-900/60 text-pink-300 border-blue-700/60"
                      : "bg-blue-100 text-pink-700 border-blue-200"
                    : isDark
                      ? "bg-slate-950/80 text-slate-500 border-slate-800"
                      : "bg-slate-100 text-slate-500 border-slate-200"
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
