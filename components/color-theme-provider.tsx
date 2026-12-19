"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import {
  DEFAULT_COLOR_CONFIG,
  computePrimaryTheme,
  buildThemeCssVars,
  type ColorThemeConfig,
  type ComputedPrimaryTheme,
} from "@/lib/color-utils";

const STORAGE_KEY = "app_primary_color_config";
const CSS_VARS_CACHE_KEY = "app_primary_color_vars";

interface ColorThemeContextValue {
  config: ColorThemeConfig;
  computed: ComputedPrimaryTheme;
  updateConfig: (next: ColorThemeConfig) => void;
  resetConfig: () => void;
}

const ColorThemeContext = createContext<ColorThemeContextValue | undefined>(undefined);

function applyVarsToDocument(vars: Record<string, string>) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
}

export function ColorThemeProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ColorThemeConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_COLOR_CONFIG;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ColorThemeConfig>;
        if (parsed && Array.isArray(parsed.colors) && parsed.colors.length > 0) {
          return {
            mode: parsed.mode ?? "solid",
            colors: parsed.colors.slice(0, 3),
            weights: Array.isArray(parsed.weights) ? parsed.weights : [60, 40, 20],
            lightnessShift:
              typeof parsed.lightnessShift === "number" ? parsed.lightnessShift : 0,
            saturationShift:
              typeof parsed.saturationShift === "number" ? parsed.saturationShift : 0,
            angle: typeof parsed.angle === "number" ? parsed.angle : 135,
          };
        }
      }
    } catch {
      // ignore invalid storage
    }
    return DEFAULT_COLOR_CONFIG;
  });

  const computed = useMemo(() => computePrimaryTheme(config), [config]);

  useEffect(() => {
    const vars = buildThemeCssVars(computed);
    applyVarsToDocument(vars);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      localStorage.setItem(CSS_VARS_CACHE_KEY, JSON.stringify(vars));
    } catch {
      // ignore storage errors
    }
  }, [config, computed]);

  const updateConfig = useCallback((next: ColorThemeConfig) => {
    setConfig(next);
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_COLOR_CONFIG);
  }, []);

  return (
    <ColorThemeContext.Provider value={{ config, computed, updateConfig, resetConfig }}>
      {children}
    </ColorThemeContext.Provider>
  );
}

export function useColorTheme() {
  const ctx = useContext(ColorThemeContext);
  if (!ctx) {
    return {
      config: DEFAULT_COLOR_CONFIG,
      computed: computePrimaryTheme(DEFAULT_COLOR_CONFIG),
      updateConfig: () => {},
      resetConfig: () => {},
    };
  }
  return ctx;
}
