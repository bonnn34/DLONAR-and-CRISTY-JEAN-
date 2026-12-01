import { linerPattern, mixHex, type LinerPattern } from "@/lib/intro-content"

/**
 * Background for each page section — edit in dashboard → Page Content → Section Backgrounds.
 * "As designed" keeps the section exactly as built; anything else replaces its own background.
 * Colours can follow the theme (they change when the motif colours change) or be a custom hex.
 */

export const BG_KINDS = ["default", "none", "plain", "gradient", "pattern", "texture", "glass", "image"] as const
export type BgKind = (typeof BG_KINDS)[number]

/** Theme colours (from Theme & Colours) — stored as "theme:<id>" */
export const THEME_COLORS = [
  { id: "bg", label: "Ivory", css: "var(--color-welcome-bg)" },
  { id: "soft", label: "Soft white", css: "var(--color-motif-soft)" },
  { id: "cream", label: "Cream", css: "var(--color-motif-cream)" },
  { id: "accent-tint", label: "Accent tint", css: "color-mix(in srgb, var(--color-motif-accent) 14%, white)" },
  { id: "deep-tint", label: "Motif tint", css: "color-mix(in srgb, var(--color-motif-deep) 12%, white)" },
  { id: "accent", label: "Accent", css: "var(--color-motif-accent)" },
  { id: "deep", label: "Motif", css: "var(--color-motif-deep)" },
  { id: "navy", label: "Heading", css: "var(--color-welcome-navy)" },
] as const

export const BG_PATTERNS: LinerPattern[] = ["polka", "damask", "lattice", "botanical", "artDeco", "pinstripe", "herringbone", "hearts", "peony", "monogram"]

export interface SectionBg {
  kind: BgKind
  /** "theme:<id>" or a hex colour */
  color: string
  color2: string
  angle: number
  pattern: LinerPattern
  /** Hex — patterns are drawn as images, so they need a real colour */
  patternColor: string
  patternStrength: number
  image: string
  tint: string
  tintStrength: number
}

export const DEFAULT_SECTION_BG: SectionBg = {
  kind: "default",
  color: "theme:bg",
  color2: "theme:accent-tint",
  angle: 180,
  pattern: "polka",
  patternColor: "#B9A88E",
  patternStrength: 0.35,
  image: "",
  tint: "#FFFFFF",
  tintStrength: 55,
}

const HEX = /^#[0-9a-f]{6}$/i
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)

export function normalizeSectionBg(raw: unknown): SectionBg {
  const r = isObject(raw) ? raw : {}
  const d = DEFAULT_SECTION_BG
  const str = (v: unknown, def: string) => (typeof v === "string" ? v : def)
  const num = (v: unknown, def: number, lo: number, hi: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def
  return {
    kind: (BG_KINDS as readonly unknown[]).includes(r.kind) ? (r.kind as BgKind) : d.kind,
    color: str(r.color, d.color),
    color2: str(r.color2, d.color2),
    angle: num(r.angle, d.angle, 0, 360),
    pattern: (BG_PATTERNS as unknown[]).includes(r.pattern) ? (r.pattern as LinerPattern) : d.pattern,
    patternColor: HEX.test(str(r.patternColor, "")) ? (r.patternColor as string) : d.patternColor,
    patternStrength: num(r.patternStrength, d.patternStrength, 0.05, 1),
    image: str(r.image, ""),
    tint: HEX.test(str(r.tint, "")) ? (r.tint as string) : d.tint,
    tintStrength: num(r.tintStrength, d.tintStrength, 0, 95),
  }
}

/** Saved map (sectionId → settings) */
export function normalizeSectionBgs(raw: unknown): Record<string, SectionBg> {
  const r = isObject(raw) ? raw : {}
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, normalizeSectionBg(v)]))
}

/** CSS colour for a stored value ("theme:<id>" or hex). */
export function colorCss(v: string): string {
  if (v.startsWith("theme:")) return THEME_COLORS.find((c) => `theme:${c.id}` === v)?.css ?? "var(--color-welcome-bg)"
  return HEX.test(v) ? v : "var(--color-welcome-bg)"
}

const grain = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' seed='9'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.16 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>",
)}") 0 0 / 180px 180px`

/** Background CSS for the section layer (null = leave the section as designed). */
export function sectionBgStyle(bg: SectionBg, monogram = ""): { background?: string; backdropFilter?: string } | null {
  switch (bg.kind) {
    case "default":
      return null
    case "none":
      return { background: "transparent" }
    case "plain":
      return { background: colorCss(bg.color) }
    case "gradient":
      return { background: `linear-gradient(${bg.angle}deg, ${colorCss(bg.color)}, ${colorCss(bg.color2)})` }
    case "pattern": {
      const layer = linerPattern(bg.pattern, bg.patternColor, bg.patternStrength, "", monogram)
      return { background: `${layer ? `${layer}, ` : ""}${colorCss(bg.color)}` }
    }
    case "texture":
      return { background: `${grain}, ${colorCss(bg.color)}` }
    case "glass":
      return {
        background: `color-mix(in srgb, ${colorCss(bg.color)} 58%, transparent)`,
        backdropFilter: "blur(14px) saturate(1.1)",
      }
    case "image": {
      if (!bg.image) return { background: colorCss(bg.color) }
      const url = bg.image.replace(/"/g, "%22")
      const t = bg.tintStrength / 100
      // tint over the photo keeps the section's text readable
      return { background: `linear-gradient(${hexA(bg.tint, t)}, ${hexA(bg.tint, t)}), url("${url}") center / cover no-repeat` }
    }
  }
}

function hexA(hex: string, a: number) {
  const n = HEX.test(hex) ? hex : "#ffffff"
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(n.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`
}

/** Suggested pattern colour from a hex base (for "auto" picks in the dashboard). */
export const patternOn = (baseHex: string) => mixHex(baseHex, "#000000", 0.25)
