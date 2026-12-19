export type ColorMode = "solid" | "mix-solid" | "mix-gradient";

export interface ColorThemeConfig {
  mode: ColorMode;
  colors: string[]; // 1-3 hex colors
  weights: number[]; // relative weights for mixing
  lightnessShift: number; // -35 to +35
  saturationShift: number; // -40 to +40
  angle: number; // gradient angle in degrees (default 135)
}

export const DEFAULT_COLOR_CONFIG: ColorThemeConfig = {
  mode: "solid",
  colors: ["#0D6153", "#2A8F9D", "#F2A93B"],
  weights: [60, 40, 20],
  lightnessShift: 0,
  saturationShift: 0,
  angle: 135,
};

export const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: "Teal đậm", hex: "#0D6153" },
  { name: "Xanh biển", hex: "#1B5E8A" },
  { name: "Xanh chàm", hex: "#3B4F9E" },
  { name: "Matcha", hex: "#4B7A3E" },
  { name: "Tím mận", hex: "#63458A" },
  { name: "Hồng berry", hex: "#9E3B63" },
  { name: "Cam đất", hex: "#B85339" },
  { name: "Nâu gỗ", hex: "#6B4E3D" },
];

export const GRADIENT_PRESETS: { name: string; colors: string[]; mode: ColorMode }[] = [
  { name: "Bạc hà – Biển", colors: ["#0D6153", "#2A8F9D"], mode: "mix-gradient" },
  { name: "Hoàng hôn", colors: ["#C85A4A", "#E69F4E"], mode: "mix-gradient" },
  { name: "Oải hương", colors: ["#4A55A2", "#9A67B3"], mode: "mix-gradient" },
  { name: "Rừng xanh", colors: ["#0D6153", "#5F9E4A"], mode: "mix-gradient" },
  { name: "Hồng anh đào", colors: ["#B84B78", "#E38B7D"], mode: "mix-gradient" },
  { name: "Đại dương", colors: ["#1B4D7A", "#2C8E9A"], mode: "mix-gradient" },
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [13, 97, 83];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const v = ln * 255;
    return [v, v, v];
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return [
    hue2rgb(p, q, hn + 1 / 3) * 255,
    hue2rgb(p, q, hn) * 255,
    hue2rgb(p, q, hn - 1 / 3) * 255,
  ];
}

export function adjustColor(hex: string, lightnessShift: number, saturationShift: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const ns = clamp(s + saturationShift, 6, 98);
  const nl = clamp(l + lightnessShift, 10, 88);
  const [nr, ng, nb] = hslToRgb(h, ns, nl);
  return rgbToHex(nr, ng, nb);
}

export function mixHexColors(hexes: string[], weights: number[]): string {
  if (hexes.length === 0) return "#0D6153";
  let totalW = 0;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;

  hexes.forEach((hex, idx) => {
    const w = Math.max(0, weights[idx] ?? 1);
    const [r, g, b] = hexToRgb(hex);
    rSum += r * w;
    gSum += g * w;
    bSum += b * w;
    totalW += w;
  });

  if (totalW <= 0) return hexes[0];
  return rgbToHex(rSum / totalW, gSum / totalW, bSum / totalW);
}

export function getContrastText(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.64 ? "#1E2E4A" : "#FFFFFF";
}

export function makeSoftTint(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s] = rgbToHsl(r, g, b);
  const [nr, ng, nb] = hslToRgb(h, clamp(s * 0.45, 16, 48), 92);
  return rgbToHex(nr, ng, nb);
}

export interface ComputedPrimaryTheme {
  primaryHex: string;
  primaryHoverHex: string;
  primaryBg: string; // solid hex or linear-gradient(...)
  primaryHoverBg: string;
  primarySoftHex: string;
  primaryTextHex: string; // text color ON TOP of primaryBg
  primaryRing: string;
  adjustedColors: string[];
}

export function computePrimaryTheme(config: ColorThemeConfig): ComputedPrimaryTheme {
  const baseList = config.colors.length > 0 ? config.colors : ["#0D6153"];
  const adjustedColors = baseList.map((c) =>
    adjustColor(c, config.lightnessShift, config.saturationShift)
  );

  let primaryHex = adjustedColors[0];
  let primaryBg = primaryHex;
  let primaryHoverHex = adjustColor(primaryHex, -7, 4);
  let primaryHoverBg = primaryHoverHex;

  if (config.mode === "mix-solid" && adjustedColors.length >= 2) {
    primaryHex = mixHexColors(adjustedColors, config.weights);
    primaryBg = primaryHex;
    primaryHoverHex = adjustColor(primaryHex, -7, 4);
    primaryHoverBg = primaryHoverHex;
  } else if (config.mode === "mix-gradient" && adjustedColors.length >= 2) {
    primaryHex = mixHexColors(adjustedColors, config.weights);
    const hoverColors = adjustedColors.map((c) => adjustColor(c, -7, 4));
    primaryHoverHex = adjustColor(primaryHex, -7, 4);
    primaryBg = `linear-gradient(${config.angle}deg, ${adjustedColors.join(", ")})`;
    primaryHoverBg = `linear-gradient(${config.angle}deg, ${hoverColors.join(", ")})`;
  }

  const [r, g, b] = hexToRgb(primaryHex);
  const primarySoftHex = makeSoftTint(primaryHex);
  const primaryTextHex = getContrastText(primaryHex);
  const primaryRing = `rgba(${r}, ${g}, ${b}, 0.2)`;

  return {
    primaryHex,
    primaryHoverHex,
    primaryBg,
    primaryHoverBg,
    primarySoftHex,
    primaryTextHex,
    primaryRing,
    adjustedColors,
  };
}

export function buildThemeCssVars(theme: ComputedPrimaryTheme): Record<string, string> {
  return {
    "--primary-teal": theme.primaryHex,
    "--primary-teal-hover": theme.primaryHoverHex,
    "--primary-bg": theme.primaryBg,
    "--primary-hover-bg": theme.primaryHoverBg,
    "--primary-soft": theme.primarySoftHex,
    "--primary-on-color": theme.primaryTextHex,
    "--primary-ring": theme.primaryRing,
    "--card-mint": theme.primarySoftHex,
    "--sakura": theme.primaryHex,
    "--indigo": theme.primaryHex,
    "--emerald": theme.primaryHex,
    "--surface-hover": theme.primarySoftHex,
  };
}
