/** Shared motion tokens (DESIGN.md 9). Keep animation calm and functional. */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_IN = [0.4, 0, 1, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export const DURATION = {
  instant: 0.1,
  fast: 0.15,
  base: 0.2,
  slow: 0.28,
  page: 0.22,
} as const;

export const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

/** Use with `layout` on containers that resize after user input. */
export const LAYOUT = { duration: 0.18, ease: EASE } as const;

/** Capped stagger so long pages do not feel slow. */
export const staggerDelay = (index: number, step = 0.04, cap = 8) =>
  Math.min(index, cap) * step;
