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

interface StaggeredTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  trigger?: 'mount' | 'view';
  delay?: number;
  stagger?: number;
  distance?: number;
  className?: string;
  wordClassName?: string;
}

/**
 * StaggeredTextReveal: Words emerge one by one ("text timbul 1 persatu") using
 * compositor-only opacity + transform. Degrades immediately to crisp static text
 * when OS prefers-reduced-motion is enabled.
 */
export const StaggeredTextReveal: React.FC<StaggeredTextRevealProps> = ({
  text,
  as = 'h2',
  trigger = 'view',
  delay = 0,
  stagger = 0.045,
  distance = 14,
  className = '',
  wordClassName = '',
}) => {
  const reduced = useReducedMotion();
  const Tag = as;

  if (reduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${idx}-${word}`}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <motion.span
            className={`inline-block ${wordClassName}`}
            initial={{ opacity: 0, y: distance }}
            {...(trigger === 'mount'
              ? { animate: { opacity: 1, y: 0 } }
              : {
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.25 },
                })}
            transition={{
              duration: 0.56,
              delay: delay + idx * stagger,
              ease: EDITORIAL_EASE,
            }}
          >
            {word}
          </motion.span>
          {idx < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
};

