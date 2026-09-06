import React, { useEffect, useState } from 'react';
import { useTheme } from '../widgets/ThemeContext';

export interface SpotlightProps {
  size?: number; // Radial spotlight diameter in px
}

/**
 * Subtle Spotlight Painter Widget
 * Soft, reduced dual-tone Blue & Pink cursor atmosphere limited to the home page
 */
export const SpotlightEffect: React.FC<SpotlightProps> = ({
  size = 320,
}) => {
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const [isHovered, setIsHovered] = useState(false);
  const { isDark } = useTheme();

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

  // Very subtle, reduced cursor glow
  const blueGlow = isDark ? "rgba(59, 130, 246, 0.04)" : "rgba(59, 130, 246, 0.025)";
  const pinkGlow = isDark ? "rgba(236, 72, 153, 0.03)" : "rgba(236, 72, 153, 0.02)";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-300"
      style={{
        background: `
          radial-gradient(${size}px circle at ${position.x}px ${position.y}px, ${blueGlow}, transparent 75%),
          radial-gradient(${Math.round(size * 0.75)}px circle at ${position.x + 20}px ${position.y + 20}px, ${pinkGlow}, transparent 70%)
        `,
      }}
    />
  );
};
