export type ThemePresetKey =
  | "LAUNDRYFLOW_BLUE"
  | "CLEAN_AQUA"
  | "FRESH_GREEN"
  | "ROYAL_PURPLE"
  | "WARM_ORANGE"
  | "NEUTRAL_SLATE";

export interface ColorPalette {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
}

export interface ThemePreset {
  id: ThemePresetKey;
  label: string;
  colors: ColorPalette;
}

export const THEME_PRESETS: Record<ThemePresetKey, ThemePreset> = {
  LAUNDRYFLOW_BLUE: {
    id: "LAUNDRYFLOW_BLUE",
    label: "LaundryFlow Blue",
    colors: {
      primaryColor: "#1D4ED8",
      secondaryColor: "#0B1736",
      accentColor: "#C4A052",
      backgroundColor: "#F8F6F0",
      surfaceColor: "#FFFFFF",
      textColor: "#0F172A",
    },
  },
  CLEAN_AQUA: {
    id: "CLEAN_AQUA",
    label: "Clean Aqua",
    colors: {
      primaryColor: "#0891B2",
      secondaryColor: "#164E63",
      accentColor: "#06B6D4",
      backgroundColor: "#F0FDFA",
      surfaceColor: "#FFFFFF",
      textColor: "#0F172A",
    },
  },
  FRESH_GREEN: {
    id: "FRESH_GREEN",
    label: "Fresh Green",
    colors: {
      primaryColor: "#059669",
      secondaryColor: "#064E3B",
      accentColor: "#10B981",
      backgroundColor: "#F0FDF4",
      surfaceColor: "#FFFFFF",
      textColor: "#0F172A",
    },
  },
  ROYAL_PURPLE: {
    id: "ROYAL_PURPLE",
    label: "Royal Purple",
    colors: {
      primaryColor: "#7C3AED",
      secondaryColor: "#4C1D95",
      accentColor: "#A78BFA",
      backgroundColor: "#F5F3FF",
      surfaceColor: "#FFFFFF",
      textColor: "#0F172A",
    },
  },
  WARM_ORANGE: {
    id: "WARM_ORANGE",
    label: "Warm Orange",
    colors: {
      primaryColor: "#EA580C",
      secondaryColor: "#7C2D12",
      accentColor: "#F97316",
      backgroundColor: "#FFF7ED",
      surfaceColor: "#FFFFFF",
      textColor: "#0F172A",
    },
  },
  NEUTRAL_SLATE: {
    id: "NEUTRAL_SLATE",
    label: "Neutral Slate",
    colors: {
      primaryColor: "#475569",
      secondaryColor: "#0F172A",
      accentColor: "#94A3B8",
      backgroundColor: "#F8FAFC",
      surfaceColor: "#FFFFFF",
      textColor: "#0F172A",
    },
  },
};

export function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return { r, g, b };
  }
  if (clean.length === 6) {
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function getRelativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const normalize = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * normalize(rgb.r) + 0.7152 * normalize(rgb.g) + 0.0722 * normalize(rgb.b);
}

export function calculateContrastRatio(fgHex: string, bgHex: string): number {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return 1;

  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const brighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (brighter + 0.05) / (darker + 0.05);
}

export interface AccessibilityCheckResult {
  ratio: number;
  passAA: boolean; // >= 4.5
  passAALarge: boolean; // >= 3.0
  passAAA: boolean; // >= 7.0
}

export function checkAccessibilityContrast(fgHex: string, bgHex: string): AccessibilityCheckResult {
  const ratio = calculateContrastRatio(fgHex, bgHex);
  return {
    ratio: Math.round(ratio * 100) / 100,
    passAA: ratio >= 4.5,
    passAALarge: ratio >= 3.0,
    passAAA: ratio >= 7.0,
  };
}
