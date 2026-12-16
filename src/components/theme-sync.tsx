"use client";

import { useEffect } from "react";
import { readOptional } from "../lib/privacy-storage";
import { applyAppearance, parseAppearance } from "../lib/theme";

export function ThemeSync() {
  useEffect(() => {
    const sync = () => {
      const appearance = parseAppearance(readOptional("appearance"));
      document.body.dataset.appearance = appearance;
      applyAppearance(appearance);
    };
    sync();
    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("vertice-privacy-change", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("vertice-privacy-change", sync);
    };
  }, []);
  return null;
}
