"use client";

import "goey-toast/styles.css";
import { GooeyToaster } from "goey-toast";

export function ToastProvider() {
  return (
    <GooeyToaster
      position="bottom-right"
      theme="light"
      preset="subtle"
      duration={4500}
      showTimestamp={false}
      closeOnEscape
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
        },
      }}
    />
  );
}
