/**
 * Page theme (dashboard → Page Content → Theme & Colours).
 * Colours become CSS variables used by every section; the silk settings drive the animated background.
 */

export interface ThemeColors {
  /** Card / section panel background */
  card: string
  /** Main headings inside cards */
  heading: string
  /** Small headings and labels */
  label: string
  /** Paragraph text */
  text: string
  /** Script (handwritten) accents */
  script: string
  /** Buttons, icons, decorative lines */
  accent: string
  /** Borders and soft tints */
  border: string
  /** Titles and text placed directly on the silk background */
  onBackground: string
}

export interface ThemeSilk {
  enabled: boolean
  color: string
  /** 1 (slow) – 15 (fast) */
  speed: number
  /** Pattern size: 0.3 (fine) – 2 (large waves) */
  scale: number
  /** Angle in radians */
  rotation: number
  /** Film grain 0 – 1 */
  noise: number
}

export type TextSize = "small" | "default" | "large" | "xlarge"

export interface Theme {
  preset: string
  colors: ThemeColors
  silk: ThemeSilk
  textSize: TextSize
}

export const TEXT_SIZES: { id: TextSize; label: string; scale: number }[] = [
  { id: "small", label: "Small", scale: 0.92 },
  { id: "default", label: "Default", scale: 1 },
  { id: "large", label: "Large", scale: 1.08 },
  { id: "xlarge", label: "Extra large", scale: 1.16 },
]

/**
 * Joy & Vester — dusty pink, champagne white and ivory (classic chandelier wedding).
 * Palette: Blush Veil #F7C8D4 · Petal Haze #F2A7B9 · Rose Dust #E8899A · Cameo Pink #D6668A ·
 * Vintage Rose #B5486A · Berry Rose #8E3355 · Dusk Bloom #5E1D35
 */
export const DEFAULT_THEME: Theme = {
  preset: "blush-champagne",
  colors: {
    card: "#FFFBF6", // ivory
    heading: "#8E3355", // Berry Rose
    label: "#B5486A", // Vintage Rose
    text: "#4A3439",
    script: "#D6668A", // Cameo Pink
    accent: "#B5486A", // Vintage Rose — buttons, lines, icons
    border: "#B5486A",
    onBackground: "#FFFFFF",
  },
  silk: { enabled: true, color: "#C9788A", speed: 8, scale: 0.9, rotation: 0.3, noise: 0 }, // dusty pink
  textSize: "default",
}

export const THEME_PRESETS: { id: string; label: string; colors: ThemeColors; silk: string }[] = [
  { id: "blush-champagne", label: "Blush & Champagne", colors: DEFAULT_THEME.colors, silk: "#C9788A" },
  {
    id: "terracotta",
    label: "Terracotta",
    colors: { card: "#FCFAF4", heading: "#988C38", label: "#7D7D46", text: "#4A453E", script: "#C67283", accent: "#E76A32", border: "#7D7D46", onBackground: "#FFFFFF" },
    silk: "#E86B33",
  },
  {
    id: "sage",
    label: "Sage Garden",
    colors: { card: "#F7F8F2", heading: "#5E7151", label: "#6F7F5E", text: "#3F443A", script: "#B07A6A", accent: "#7A9466", border: "#5E7151", onBackground: "#FFFFFF" },
    silk: "#8FA77E",
  },
  {
    id: "dusty-rose",
    label: "Dusty Rose",
    colors: { card: "#FDF7F6", heading: "#A15C6B", label: "#8E6A70", text: "#4B3E40", script: "#C67283", accent: "#C67283", border: "#A15C6B", onBackground: "#FFFFFF" },
    silk: "#D4919C",
  },
  {
    id: "navy-gold",
    label: "Navy & Gold",
    colors: { card: "#FBF9F3", heading: "#1F3A5F", label: "#B08D3C", text: "#2E3440", script: "#B08D3C", accent: "#C5A059", border: "#1F3A5F", onBackground: "#FFF8E7" },
    silk: "#22406A",
  },
  {
    id: "lavender",
    label: "Lavender",
    colors: { card: "#FAF8FD", heading: "#6E5A92", label: "#8A77A8", text: "#3E3A48", script: "#B58BC4", accent: "#8B6FB8", border: "#6E5A92", onBackground: "#FFFFFF" },
    silk: "#9A84C4",
  },
  {
    id: "champagne",
    label: "Champagne",
    colors: { card: "#FFFDF8", heading: "#8C6B3F", label: "#A68A5B", text: "#4A4136", script: "#B8956A", accent: "#C5A059", border: "#8C6B3F", onBackground: "#4A3B26" },
    silk: "#E8D3A9",
  },
  {
    id: "classic",
    label: "Classic Black & White",
    colors: { card: "#FFFFFF", heading: "#1A1A1A", label: "#555555", text: "#2B2B2B", script: "#6B6B6B", accent: "#1A1A1A", border: "#1A1A1A", onBackground: "#FFFFFF" },
    silk: "#2A2A2A",
  },
]

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const clampNum = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}
const color = (v: unknown, fallback: string) => (typeof v === "string" && HEX.test(v.trim()) ? v.trim() : fallback)

/** Fill gaps and reject bad values, so a broken save can never break the page. */
export function normalizeTheme(raw: unknown): Theme {
  const t = (raw && typeof raw === "object" ? raw : {}) as Partial<Theme>
  const c = (t.colors ?? {}) as Partial<ThemeColors>
  const s = (t.silk ?? {}) as Partial<ThemeSilk>
  const d = DEFAULT_THEME
  return {
    preset: typeof t.preset === "string" ? t.preset : d.preset,
    colors: Object.fromEntries(
      (Object.keys(d.colors) as (keyof ThemeColors)[]).map((k) => [k, color(c[k], d.colors[k])]),
    ) as unknown as ThemeColors,
    silk: {
      enabled: s.enabled !== false,
      color: color(s.color, d.silk.color),
      speed: clampNum(s.speed, 0, 20, d.silk.speed),
      scale: clampNum(s.scale, 0.2, 3, d.silk.scale),
      rotation: clampNum(s.rotation, -3.2, 3.2, d.silk.rotation),
      noise: clampNum(s.noise, 0, 1, d.silk.noise),
    },
    textSize: TEXT_SIZES.some((x) => x.id === t.textSize) ? (t.textSize as TextSize) : d.textSize,
  }
}

/** CSS for the invitation: overrides the palette variables from globals.css ("" when unchanged). */
export function themeToCss(raw: unknown): string {
  const theme = normalizeTheme(raw)
  if (JSON.stringify(theme) === JSON.stringify(DEFAULT_THEME)) return ""
  const { colors: c, textSize, silk } = theme
  const scale = TEXT_SIZES.find((x) => x.id === textSize)?.scale ?? 1
  const vars: Record<string, string> = {
    "--color-motif-cream": c.card,
    "--color-motif-soft": c.card,
    "--color-motif-deep": c.border,
    "--color-motif-accent": c.script,
    "--color-welcome-bg": c.card,
    "--color-welcome-bg-soft": `color-mix(in srgb, ${c.card} 60%, white)`,
    "--color-welcome-text": c.text,
    "--color-welcome-text-soft": `color-mix(in srgb, ${c.text} 70%, white)`,
    "--color-welcome-heading": c.label,
    "--color-welcome-script": c.script,
    "--color-welcome-navy": c.heading,
    "--color-welcome-green": c.accent,
    "--color-on-silk": c.onBackground,
    "--color-page-bg": silk.color,
  }
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")
  // Text size only on the invitation page (it scales rem-based sizes), never the dashboard
  return `:root{${body}}${scale !== 1 ? `html:has(.invite-page){font-size:${scale * 100}%}` : ""}`
}
