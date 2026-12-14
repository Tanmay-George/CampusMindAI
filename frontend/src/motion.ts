import type { Transition, Variants } from "framer-motion";

export const motionDurations = {
  fast: 0.14,
  standard: 0.2,
  page: 0.22,
  pageExit: 0.12,
  modal: 0.18,
  modalExit: 0.12,
  stagger: 0.04,
  reduced: 0.06,
  reducedExit: 0.04,
  reducedPage: 0.08,
} as const;

export const easeOutCurve: [number, number, number, number] = [
  0.22,
  1,
  0.36,
  1,
];

export const motionTransitions = {
  micro: {
    type: "tween",
    duration: motionDurations.fast,
    ease: easeOutCurve,
  },
  standard: {
    type: "tween",
    duration: motionDurations.standard,
    ease: easeOutCurve,
  },
  page: {
    type: "tween",
    duration: motionDurations.page,
    ease: easeOutCurve,
  },
  sidebarHighlight: {
    type: "tween",
    duration: motionDurations.standard,
    ease: easeOutCurve,
  },
  pageExit: {
    type: "tween",
    duration: motionDurations.pageExit,
    ease: easeOutCurve,
  },
  modal: {
    type: "tween",
    duration: motionDurations.modal,
    ease: easeOutCurve,
  },
  modalExit: {
    type: "tween",
    duration: motionDurations.modalExit,
    ease: easeOutCurve,
  },
  reduced: {
    duration: 0,
  },
} satisfies Record<string, Transition>;

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 7 },
  animate: {
    opacity: 1,
    y: 0,
    transition: motionTransitions.page,
  },
  exit: {
    opacity: 0,
    y: -2,
    transition: motionTransitions.pageExit,
  },
};

export const reducedPageVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: motionDurations.reducedPage },
  },
  exit: {
    opacity: 0,
    transition: { duration: motionDurations.reduced },
  },
};

export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      delayChildren: 0.02,
      staggerChildren: motionDurations.stagger,
    },
  },
};

export const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 7 },
  animate: {
    opacity: 1,
    y: 0,
    transition: motionTransitions.standard,
  },
};

export const reducedStaggerContainerVariants: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0 } },
};

export const reducedStaggerItemVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: motionDurations.reduced },
  },
};

export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: motionTransitions.modal,
  },
  exit: {
    opacity: 0,
    transition: motionTransitions.modalExit,
  },
};

export const reducedModalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: motionDurations.reduced },
  },
  exit: {
    opacity: 0,
    transition: { duration: motionDurations.reducedExit },
  },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, y: 7, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: motionTransitions.modal,
  },
  exit: {
    opacity: 0,
    y: 3,
    scale: 0.995,
    transition: motionTransitions.modalExit,
  },
};

export const reducedModalPanelVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: motionDurations.reduced },
  },
  exit: {
    opacity: 0,
    transition: { duration: motionDurations.reducedExit },
  },
};
