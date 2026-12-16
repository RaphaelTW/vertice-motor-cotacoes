"use client";

import { useEffect, useState } from "react";
import {
  applyAppearance,
  parseAppearance,
  type Appearance,
  saveAppearance,
} from "../lib/theme";
import { readOptional } from "../lib/privacy-storage";

const options = [
  { value: "auto", label: "Automático" },
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
] as const;

export function AppearancePicker() {
  const [appearance, setAppearance] = useState<Appearance>("auto");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const read = () => parseAppearance(readOptional("appearance"));
    const sync = () => {
      const current = read();
      setAppearance(current);
      applyAppearance(current);
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("vertice-theme-change", sync);
    window.addEventListener("vertice-privacy-change", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("vertice-theme-change", sync);
      window.removeEventListener("vertice-privacy-change", sync);
    };
  }, []);

  function change(value: Appearance) {
    setAppearance(value);
    saveAppearance(value);
  }

  return (
    <div
      className="p-segmented p-segmented-touch p-segmented-touch-large"
      role="radiogroup"
      aria-label="Aparência"
    >
      {options.map((option) => (
        <label className="p-segment" key={option.value}>
          <input
            type="radio"
            name="appearance"
            value={option.value}
            checked={appearance === option.value}
            onChange={() => change(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
