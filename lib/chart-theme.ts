/**
 * Theme-aware chart color tokens for Recharts visualizations.
 *
 * Provides distinct hues per series with automatic Light/Night mode
 * adaptation driven by the "mtp-theme" localStorage key (matching the
 * global Night Mode toggle). All values are resolved hex/RGBA strings
 * so runtime mode switching updates fills without a full page re-render.
 */

// ── Palette constants ────────────────────────────────────────────────

/** Five-token palette: semantic role → [Light, Dark] hex pairs. */
const PALETTE: Record<string, [string, string]> = {
  primaryBaseline:   ["#003d5c", "#3b82b8"], // deep petrol navy
  secondaryActual:   ["#594e90", "#7c70c2"], // muted indigo-violet
  scopeSecondary:    ["#bc4c96", "#d46cb0"], // rose-magenta
  riskAlert:         ["#ff5f66", "#ff7a80"], // coral-red
  warningThreshold:  ["#ffa600", "#ffb733"], // amber-gold
};

// ── Interface ────────────────────────────────────────────────────────

export interface ChartPalette {
  // Series fills (resolved to current mode)
  primaryBaseline: string;
  secondaryActual: string;
  scopeSecondary: string;
  riskAlert: string;
  warningThreshold: string;

  // Highlight surfaces (resolved to current mode)
  tooltipCursor: string;   // rgba(...) for the active mode
  grid: string;            // hex for the active mode
  tooltipBg: string;       // hex for the active mode
  tooltipBorder: string;   // hex for the active mode
  rowHighlight: string;    // hex for the active mode
  rowBorder: string;       // hex for the active mode

  // Mode-independent surface references (always available)
  tooltipCursorLight: string;
  tooltipCursorDark: string;
  gridLight: string;
  gridDark: string;
  tooltipBgLight: string;
  tooltipBgDark: string;
  tooltipBorderLight: string;
  tooltipBorderDark: string;
  rowHighlightLight: string;
  rowHighlightDark: string;
  rowBorderLight: string;
  rowBorderDark: string;
}

// ── Mode detection ───────────────────────────────────────────────────

/**
 * Determine the active theme mode.
 * - SSR → Light (safe default)
 * - Client → reads "mtp-theme" from localStorage first, then falls back to prefers-color-scheme
 */
export function getActiveMode(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem("mtp-theme");
  if (stored) return stored === "dark" ? "dark" : "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// ── Palette resolver ─────────────────────────────────────────────────

/**
 * Return a fully-resolved `ChartPalette` for the given mode.
 */
export function getChartColors(mode: "light" | "dark"): ChartPalette {
  const idx = mode === "dark" ? 1 : 0;

  return {
    primaryBaseline:   PALETTE.primaryBaseline[idx],
    secondaryActual:   PALETTE.secondaryActual[idx],
    scopeSecondary:    PALETTE.scopeSecondary[idx],
    riskAlert:         PALETTE.riskAlert[idx],
    warningThreshold:  PALETTE.warningThreshold[idx],

    tooltipCursor:     mode === "dark" ? "rgba(124, 112, 194, 0.14)" : "rgba(0, 61, 92, 0.08)",
    grid:              mode === "dark" ? "#1e293b" : "#e2e8f0",
    tooltipBg:         mode === "dark" ? "#111827" : "#ffffff",
    tooltipBorder:     mode === "dark" ? "#1e293b" : "#e2e8f0",
    rowHighlight:      mode === "dark" ? "#172233" : "#eef4f8",
    rowBorder:         mode === "dark" ? "#2e4a66" : "#b8ceda",

    // Mode-independent references (always available)
    tooltipCursorLight: "rgba(0, 61, 92, 0.08)",
    tooltipCursorDark:  "rgba(124, 112, 194, 0.14)",
    gridLight:          "#e2e8f0",
    gridDark:           "#1e293b",
    tooltipBgLight:     "#ffffff",
    tooltipBgDark:      "#111827",
    tooltipBorderLight: "#e2e8f0",
    tooltipBorderDark:  "#1e293b",
    rowHighlightLight:  "#eef4f8",
    rowHighlightDark:   "#172233",
    rowBorderLight:     "#b8ceda",
    rowBorderDark:      "#2e4a66",
  };
}

// ── React hook ───────────────────────────────────────────────────────

import { useState, useEffect } from "react";

/**
 * Hook that returns the current `ChartPalette` and re-renders when mode changes.
 */
export function useChartTheme(): ChartPalette {
  const [palette, setPalette] = useState<ChartPalette>(() =>
    getChartColors(getActiveMode())
  );

  useEffect(() => {
    // Listen for the custom "themechange" event fired by the global header toggle
    const handler = () => setPalette(getChartColors(getActiveMode()));
    window.addEventListener("themechange", handler);
    return () => window.removeEventListener("themechange", handler);
  }, []);

  return palette;
}
