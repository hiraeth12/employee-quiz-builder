"use client";

import "goey-toast/styles.css";
import { GooeyToaster } from "goey-toast";
import { useTheme } from "@/components/ThemeProvider";

export function ToastProvider() {
  const { theme, mounted } = useTheme();

  return (
    <GooeyToaster
      position="bottom-right"
      theme={mounted ? theme : "light"}
      preset="subtle"
      duration={4500}
      showTimestamp={false}
      closeOnEscape
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
          border: "1px solid var(--border)",
        },
      }}
    />
  );
}
