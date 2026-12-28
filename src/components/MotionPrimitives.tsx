import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
}

/**
 * HeroReveal: 750ms restrained entrance curve using compositor-only transform + opacity.
 * Honors OS prefers-reduced-motion automatically.
 */
export const HeroReveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  distance = 14,
  className = '',
  ...rest
}) => {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

/**
 * ScrollReveal: 450ms viewport reveal triggered once (`viewport={{ once: true }}`).
 * Never repeats endlessly; degrades cleanly under reduced motion.
 */
export const ScrollReveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  distance = 14,
  className = '',
  ...rest
}) => {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.45, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};
