import React from 'react';
import { motion } from 'motion/react';
import { useTheme } from './ThemeContext';

interface RevealTextProps {
  text: string;
  className?: string;
  glowColor?: string;
  tag?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export const RevealText: React.FC<RevealTextProps> = ({
  text,
  className = "",
  tag = "h1"
}) => {
  const words = text.split(" ");
  const { isDark } = useTheme();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.45,
        ease: [0.25, 0.1, 0.25, 1],
      },
    },
  };

  const Component = tag;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="inline-block"
    >
      <Component className={`font-serif tracking-wide ${className}`}>
        {words.map((word, i) => (
          <motion.span
            key={`${word}-${i}`}
            variants={wordVariants}
            className={`inline-block mr-[0.25em] transition-colors duration-200 ${
              isDark ? "hover:text-[var(--accent-hex)]" : "hover:text-pink-600"
            }`}
          >
            {word}
          </motion.span>
        ))}
      </Component>
    </motion.div>
  );
};
