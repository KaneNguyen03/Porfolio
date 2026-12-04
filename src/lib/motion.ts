import type { Transition } from "framer-motion";

export const EASING = [0.16, 1, 0.3, 1] as const;

export const TRANSITION: Record<"fast" | "base" | "slow" | "spring", Transition> = {
  fast: { duration: 0.15, ease: EASING },
  base: { duration: 0.25, ease: EASING },
  slow: { duration: 0.4, ease: EASING },
  spring: { type: "spring", stiffness: 300, damping: 30, mass: 0.8, restDelta: 0.001 },
};
