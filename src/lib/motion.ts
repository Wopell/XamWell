/** Strong ease-out for UI entrances/exits (Emil Kowalski). Mirrors --ease-out in index.css. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/** Strong ease-in-out for on-screen movement. Mirrors --ease-in-out. */
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** iOS-like drawer curve. Mirrors --ease-drawer. */
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

/** Respect prefers-reduced-motion for programmatic scrolling. */
export const scrollBehavior = (): ScrollBehavior => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  } catch {
    return 'smooth';
  }
};
