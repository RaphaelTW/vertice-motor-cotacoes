"use client";
import { useEffect, useState } from "react";
import { Sun, Moon } from "@phosphor-icons/react";
import { saveAppearance } from "../lib/theme";
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () =>
      setDark(
        document.body.classList.contains("p-dark-mode") ||
          (document.body.classList.contains("p-auto-dark-mode") &&
            matchMedia("(prefers-color-scheme: dark)").matches),
      );
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);
  return (
    <button
      className="icon-button"
      aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
      onClick={() => saveAppearance(dark ? "light" : "dark")}
    >
      {dark ? <Sun size={21} /> : <Moon size={21} />}
    </button>
  );
}
