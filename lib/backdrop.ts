/**
 * Background ("backdrop") for the Loading Screen, Envelope and Hero — 3 kinds:
 *   marquee   — rows of photos gliding sideways
 *   plain     — a light colour template (or your own colours) with an optional gentle animation
 *   slideshow — photos changing with a transition, or a single still photo
 * Rendered by components/scene-backdrop.tsx; edited with components/site-content/backdrop-editor.tsx.
 */

export const PLAIN_TEMPLATES = {
  theme: { label: "Site theme", colors: ["", ""] },
  cream: { label: "Cream", colors: ["#FBF7EF", "#EFE5D3"] },
  blush: { label: "Blush", colors: ["#FDF2EE", "#F2D6CC"] },
  sage: { label: "Sage", colors: ["#F3F6EE", "#DAE4D0"] },
  sky: { label: "Sky", colors: ["#F0F6FA", "#D5E5F0"] },
  champagne: { label: "Champagne", colors: ["#FBF4E7", "#E9D6B6"] },
  lavender: { label: "Lavender", colors: ["#F6F2FA", "#E0D5EC"] },
  pearl: { label: "Pearl", colors: ["#FFFFFF", "#ECEAE6"] },
  custom: { label: "My colours", colors: ["", ""] },
} as const
export type PlainTemplate = keyof typeof PLAIN_TEMPLATES

export const PLAIN_EFFECTS = ["none", "glow", "shimmer", "drift", "bokeh", "sparkles"] as const
export type PlainEffect = (typeof PLAIN_EFFECTS)[number]

export const SLIDE_TRANSITIONS = ["fade", "zoom", "slide"] as const
export type SlideTransition = (typeof SLIDE_TRANSITIONS)[number]

export type Speed = "slow" | "normal" | "fast"

export interface Backdrop {
  type: "plain" | "marquee" | "slideshow"
  plain: {
    template: PlainTemplate
    /** Used by "My colours" */
    color1: string
    color2: string
    /** Gradient direction in degrees */
    angle: number
    effect: PlainEffect
    speed: Speed
  }
  marquee: {
    images: string[]
    rows: number
    speed: Speed
    /** Rows alternate direction */
    alternate: boolean
    /** Slight diagonal tilt */
    tilt: boolean
    /** Gap between photos, px */
    gap: number
    rounded: boolean
  }
  slideshow: {
    images: string[]
    /** Optional portrait photos for phones (empty = use the ones above) */
    mobileImages: string[]
    /** Show only the first photo, no changing */
    single: boolean
    transition: SlideTransition
    seconds: number
  }
  /** Tint over photos so text stays readable (not used for plain) */
  overlay: { color: string; strength: number }
}

const base = (p: Partial<Backdrop> = {}): Backdrop => ({
  type: "plain",
  plain: { template: "theme", color1: "#FBF7EF", color2: "#EFE5D3", angle: 160, effect: "none", speed: "normal" },
  marquee: { images: [], rows: 2, speed: "normal", alternate: true, tilt: false, gap: 12, rounded: true },
  slideshow: { images: [], mobileImages: [], single: false, transition: "fade", seconds: 5 },
  overlay: { color: "#FFFFFF", strength: 65 },
  ...p,
})

// Default photos come from public/images — made by `pnpm images:webp` (scripts/convert-to-webp.ts)
/** Small prints for the moving photo wall (c1…c12) */
const SAMPLE_PHOTOS = Array.from({ length: 12 }, (_, i) => `/images/c${i + 1}.webp`)
const HERO_DESKTOP = [1, 2, 3, 4, 5].map((n) => `/images/hero${n}-d.webp`)
const HERO_MOBILE = [1, 2, 3, 4, 5].map((n) => `/images/hero${n}-m.webp`)

/** Loader screens: keep their current look (theme background) until changed. */
export const DEFAULT_LOADER_BACKDROP: Backdrop = base({
  marquee: { images: SAMPLE_PHOTOS, rows: 3, speed: "slow", alternate: true, tilt: true, gap: 12, rounded: true },
  slideshow: { images: HERO_DESKTOP.slice(0, 4), mobileImages: HERO_MOBILE.slice(0, 4), single: false, transition: "zoom", seconds: 5 },
})

/** Hero: the current photo slideshow. */
export const DEFAULT_HERO_BACKDROP: Backdrop = base({
  type: "slideshow",
  marquee: { images: SAMPLE_PHOTOS, rows: 3, speed: "slow", alternate: true, tilt: false, gap: 10, rounded: false },
  slideshow: {
    images: HERO_DESKTOP,
    mobileImages: HERO_MOBILE,
    single: false,
    transition: "fade",
    seconds: 5,
  },
  // the hero has its own darkening (Light / Medium / Dark)
  overlay: { color: "#000000", strength: 0 },
})

/* ---------- reading saved values ---------- */

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d)
const num = (v: unknown, d: number, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d)
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d)
const strings = (v: unknown, d: string[]) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : d)
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => ((list as readonly unknown[]).includes(v) ? (v as T) : d)
const SPEEDS = ["slow", "normal", "fast"] as const

export function normalizeBackdrop(raw: unknown, d: Backdrop): Backdrop {
  const r = isObject(raw) ? raw : {}
  const p = isObject(r.plain) ? r.plain : {}
  const m = isObject(r.marquee) ? r.marquee : {}
  const s = isObject(r.slideshow) ? r.slideshow : {}
  const o = isObject(r.overlay) ? r.overlay : {}
  return {
    type: oneOf(r.type, ["plain", "marquee", "slideshow"] as const, d.type),
    plain: {
      template: oneOf(p.template, Object.keys(PLAIN_TEMPLATES) as PlainTemplate[], d.plain.template),
      color1: str(p.color1, d.plain.color1),
      color2: str(p.color2, d.plain.color2),
      angle: num(p.angle, d.plain.angle, 0, 360),
      effect: oneOf(p.effect, PLAIN_EFFECTS, d.plain.effect),
      speed: oneOf(p.speed, SPEEDS, d.plain.speed),
    },
    marquee: {
      images: strings(m.images, d.marquee.images),
      rows: Math.round(num(m.rows, d.marquee.rows, 1, 4)),
      speed: oneOf(m.speed, SPEEDS, d.marquee.speed),
      alternate: bool(m.alternate, d.marquee.alternate),
      tilt: bool(m.tilt, d.marquee.tilt),
      gap: num(m.gap, d.marquee.gap, 0, 40),
      rounded: bool(m.rounded, d.marquee.rounded),
    },
    slideshow: {
      images: strings(s.images, d.slideshow.images),
      mobileImages: strings(s.mobileImages, d.slideshow.mobileImages),
      single: bool(s.single, d.slideshow.single),
      transition: oneOf(s.transition, SLIDE_TRANSITIONS, d.slideshow.transition),
      seconds: num(s.seconds, d.slideshow.seconds, 2, 30),
    },
    overlay: { color: str(o.color, d.overlay.color), strength: num(o.strength, d.overlay.strength, 0, 100) },
  }
}

const HEX = /^#[0-9a-f]{6}$/i

/** The two gradient colours for a plain backdrop, or null for "Site theme" (leave the screen's own background). */
export function plainColors(p: Backdrop["plain"]): [string, string] | null {
  if (p.template === "theme") return null
  if (p.template === "custom") {
    const a = HEX.test(p.color1) ? p.color1 : "#FBF7EF"
    return [a, HEX.test(p.color2) ? p.color2 : a]
  }
  const [a, b] = PLAIN_TEMPLATES[p.template].colors
  return [a, b]
}

export const SPEED_SECONDS: Record<Speed, number> = { slow: 1.6, normal: 1, fast: 0.55 }
