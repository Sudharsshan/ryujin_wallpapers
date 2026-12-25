import React, { useEffect, useState } from 'react';
import { useTheme } from '../widgets/ThemeContext';

export interface SpotlightProps {
  size?: number; // Radial spotlight diameter in px
}

/**
 * Subtle Spotlight Painter Widget
 * Soft, reduced cursor atmosphere limited strictly to the home page
 * Matches Deep Blue (dark) and Baby Pink (light)
 */
export const SpotlightEffect: React.FC<SpotlightProps> = ({
  size = 280,
}) => {
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const [isHovered, setIsHovered] = useState(false);
  const { isDark, accent } = useTheme();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isHovered) setIsHovered(true);
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.body.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isHovered]);

  if (!isHovered) return null;

  // Very subtle cursor glow matching dynamic wallpaper highlight (dark) or baby pink (light)
  const primaryGlow = isDark ? `rgba(${accent.rgb}, 0.06)` : "rgba(244, 114, 182, 0.04)";
  const secondaryGlow = isDark ? `rgba(${accent.rgb}, 0.03)` : "rgba(251, 113, 133, 0.02)";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-300"
      style={{
        background: `
          radial-gradient(${size}px circle at ${position.x}px ${position.y}px, ${primaryGlow}, transparent 75%),
          radial-gradient(${Math.round(size * 0.75)}px circle at ${position.x + 15}px ${position.y + 15}px, ${secondaryGlow}, transparent 70%)
        `,
      }}
    />
  );
};
