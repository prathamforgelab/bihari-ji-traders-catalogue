"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeMode = "system" | "light" | "dark";
const modes: ThemeMode[] = ["system", "light", "dark"];
const themeEvent = "bjt-theme-change";

function readTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem("bjt-theme");
    return modes.includes(saved as ThemeMode) ? (saved as ThemeMode) : "system";
  } catch {
    return "system";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(themeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(themeEvent, onChange);
  };
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = mode;
  root.classList.toggle(
    "theme-dark",
    mode === "dark" || (mode === "system" && systemDark),
  );
}

function getServerTheme(): ThemeMode {
  return "system";
}

export function ThemeToggle() {
  const mode = useSyncExternalStore<ThemeMode>(subscribe, readTheme, getServerTheme);

  useEffect(() => {
    applyTheme(mode);
    if (mode !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const change = () => applyTheme("system");
    media.addEventListener?.("change", change);
    return () => media.removeEventListener?.("change", change);
  }, [mode]);

  function cycle() {
    const next = modes[(modes.indexOf(mode) + 1) % modes.length];
    try {
      localStorage.setItem("bjt-theme", next);
    } catch {
      // The theme still applies for this page view when storage is unavailable.
    }
    applyTheme(next);
    window.dispatchEvent(new Event(themeEvent));
  }

  const Icon = mode === "dark" ? Moon : mode === "light" ? Sun : Monitor;

  return (
    <button
      type="button"
      onClick={cycle}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100"
      aria-label={"Color theme: " + mode + ". Activate to change."}
      title={"Color theme: " + mode}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
