// Shared motion language for English Daily (library: Motion, "motion/react").
//
// Rules (for a learner who gets distracted easily):
// 1. Motion explains change: entering, completing, right/wrong, opening/closing.
//    Nothing moves on its own in a loop while you are working.
// 2. One orchestrated moment per screen (page entrance, session complete).
// 3. Short and calm: 150–400 ms, ease-out, small distances (6–24 px).
// 4. Respect "Reduce motion" (MotionRoot sets reducedMotion="user").
import type { ReactNode } from 'react';
import { MotionConfig, type Transition, type Variants } from 'motion/react';

export const ease = [0.22, 1, 0.36, 1] as const; // soft ease-out

export const dur = { fast: 0.16, base: 0.26, slow: 0.4 } as const;

export const spring: Transition = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 };
export const softSpring: Transition = { type: 'spring', stiffness: 240, damping: 30 };

/** Fade + small rise. Use with initial="hidden" animate="show". */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: dur.slow, ease } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: dur.base, ease } },
};

/** Parent variant that staggers its children. */
export const stagger = (each = 0.06, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
});

/** Page-level enter/exit (route changes). */
export const page: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: dur.base, ease } },
  exit: { opacity: 0, y: -4, transition: { duration: dur.fast, ease } },
};

/** Direction-aware slide for steps (blocks, items, cards). dir = 1 forward, -1 back. */
export const slide: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: 20 * (dir || 1), y: 7, scale: 0.99 }),
  center: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.28, ease } },
  exit: (dir: number) => ({ opacity: 0, x: -12 * (dir || 1), y: -3, transition: { duration: dur.fast, ease } }),
};

/** Height reveal for feedback panels, model answers, details. */
export const reveal: Variants = {
  hidden: { opacity: 0, height: 0 },
  show: { opacity: 1, height: 'auto', transition: { duration: dur.base, ease } },
  exit: { opacity: 0, height: 0, transition: { duration: dur.fast, ease } },
};

/** Press feedback for primary buttons. */
export const press = { whileTap: { scale: 0.97 }, transition: spring };

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: dur.base, ease }}>
      {children}
    </MotionConfig>
  );
}
