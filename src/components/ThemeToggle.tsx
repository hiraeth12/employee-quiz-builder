"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  ReducedMotionConfig,
  useShouldReduceMotion,
} from "@animate-ui/react/utils/motion";
import { useTheme } from "@/components/ThemeProvider";

const ICON_TRANSITION = {
  type: "spring",
  stiffness: 360,
  damping: 26,
  mass: 0.8,
} as const;

const REDUCED_TRANSITION = {
  duration: 0.01,
} as const;

function ThemeToggleInner() {
  const { theme, mounted, toggleTheme } = useTheme();
  const shouldReduceMotion = useShouldReduceMotion();

  const isDark = theme === "dark";
  const label = mounted
    ? isDark
      ? "Switch to light mode"
      : "Switch to dark mode"
    : "Toggle color theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="group relative -m-1 inline-flex size-11 shrink-0 items-center justify-center rounded-xl focus:outline-none"
    >
      <span className="relative inline-flex size-8 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-secondary text-foreground transition-[background-color,border-color,box-shadow,transform] duration-200 ease-(--ease-out) group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface group-active:scale-[0.95] motion-reduce:transition-none motion-reduce:group-active:scale-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:border-amber-400/80 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-amber-50/80 dark:[@media(hover:hover)_and_(pointer:fine)]:group-hover:border-primary/55 dark:[@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-primary-soft sm:size-9">
        {!mounted ? (
          <>
            <Sun
              aria-hidden="true"
              className="block size-4 text-amber-600 fill-amber-400/25 dark:hidden sm:size-[18px]"
            />
            <Moon
              aria-hidden="true"
              className="hidden size-4 text-primary fill-primary/20 dark:block sm:size-[18px]"
            />
          </>
        ) : (
          <AnimatePresence mode="popLayout" initial={false}>
            {isDark ? (
              <motion.span
                key="moon"
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        rotate: 75,
                        scale: 0.55,
                        y: -6,
                        filter: "blur(2px)",
                      }
                }
                animate={{
                  opacity: 1,
                  rotate: 0,
                  scale: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: shouldReduceMotion
                    ? REDUCED_TRANSITION
                    : ICON_TRANSITION,
                }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0, transition: REDUCED_TRANSITION }
                    : {
                        opacity: 0,
                        rotate: -75,
                        scale: 0.55,
                        y: 6,
                        filter: "blur(2px)",
                        transition: ICON_TRANSITION,
                      }
                }
                className="inline-flex items-center justify-center"
              >
                <Moon
                  aria-hidden="true"
                  className="size-4 text-primary fill-primary/20 transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:-rotate-12 sm:size-[18px]"
                />
              </motion.span>
            ) : (
              <motion.span
                key="sun"
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        rotate: -75,
                        scale: 0.55,
                        y: 6,
                        filter: "blur(2px)",
                      }
                }
                animate={{
                  opacity: 1,
                  rotate: 0,
                  scale: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: shouldReduceMotion
                    ? REDUCED_TRANSITION
                    : ICON_TRANSITION,
                }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0, transition: REDUCED_TRANSITION }
                    : {
                        opacity: 0,
                        rotate: 75,
                        scale: 0.55,
                        y: -6,
                        filter: "blur(2px)",
                        transition: ICON_TRANSITION,
                      }
                }
                className="inline-flex items-center justify-center"
              >
                <Sun
                  aria-hidden="true"
                  className="size-4 text-amber-600 fill-amber-400/25 transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-12 sm:size-[18px]"
                />
              </motion.span>
            )}
          </AnimatePresence>
        )}
      </span>
    </button>
  );
}

export function ThemeToggle() {
  return (
    <ReducedMotionConfig>
      <ThemeToggleInner />
    </ReducedMotionConfig>
  );
}
