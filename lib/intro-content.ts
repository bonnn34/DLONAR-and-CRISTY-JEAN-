/**
 * The opening of the invitation — edit in dashboard → Page Content:
 *  - Loading Screen  (components/loader/LoadingScreen.tsx)
 *  - Envelope        (components/loader/Hero.tsx)
 *  - Hero            (components/sections/hero.tsx)
 * Texts may use placeholders like {coupleNames}; the envelope's countdown uses {days}.
 */

export const TITLE_FONTS = ["script", "greatVibes", "seasons", "cinzel", "cormorant", "goudy"] as const
export type TitleFont = (typeof TITLE_FONTS)[number]

import { DEFAULT_HERO_BACKDROP, DEFAULT_LOADER_BACKDROP, normalizeBackdrop, type Backdrop } from "@/lib/backdrop"
import { normalizeTheme } from "@/lib/theme"

/** A title shown either as an uploaded image (e.g. calligraphy) or as text in a chosen font. */
export interface TitleArt {
  mode: "image" | "text"
  image: string
  /** Colour the image with the theme colour (keeps only its shape) */
  tint: boolean
  text: string
  font: TitleFont
}

export interface LoadingScreenColors {
  background: string
  text: string
  monogram: string
  progress: string
  glow: string
  particles: string
}

export interface LoadingScreenContent {
  show: boolean
  /** How long the loading screen stays, in seconds */
  seconds: number
  /** Marquee photos, plain colours with an effect, or a slideshow */
  backdrop: Backdrop
  colors: LoadingScreenColors
  showMonogram: boolean
  saveTheDate: TitleArt & { show: boolean }
  names: TitleArt & { show: boolean }
  showVenue: boolean
  venueLabel: string
  showGhostDate: boolean
  showMessages: boolean
  messages: string[]
  showProgress: boolean
  showParticles: boolean
  showCorners: boolean
}

/** Envelope liner designs (inside of the flap and pocket) */
export const LINER_PATTERNS = [
  "none",
  "peony",
  "damask",
  "artDeco",
  "botanical",
  "lattice",
  "marble",
  "herringbone",
  "pinstripe",
  "polka",
  "hearts",
  "scallop",
  "chevron",
  "stars",
  "florets",
  "waves",
  "argyle",
  "terrazzo",
  "gingham",
  "stripes",
  "monogram",
  "image",
] as const

/** Patterns drawn in two colours (pattern colour + accent colour) */
export const TWO_TONE_PATTERNS: readonly LinerPattern[] = ["peony", "damask", "botanical", "florets", "argyle", "terrazzo", "gingham", "stripes", "stars", "scallop"]
export type LinerPattern = (typeof LINER_PATTERNS)[number]

export interface EnvelopeContent {
  show: boolean
  /** Animation pace after the seal is tapped */
  speed: "relaxed" | "normal" | "quick"
  /** Realistic = drawn paper, curved flap, poured wax seal; Classic = the original flat style */
  look: "realistic" | "classic"
  backdrop: Backdrop
  envelopeColor: string
  seal: { style: "css" | "image"; color: string; image: string; showMonogram: boolean; monogramColor: string }
  liner: {
    pattern: LinerPattern
    /** Paper colour inside the envelope ("" = a deeper shade of the envelope) */
    base: string
    /** Colour of the pattern lines */
    color: string
    /** Second pattern colour (petals, florets, stripes…) — "" = a light tint of the pattern colour */
    color2: string
    image: string
    /** How strong the pattern is, 0–1 */
    opacity: number
    /** Metallic sheen across the pattern, like gold foil */
    foil: boolean
  }
  letter: {
    paperColor: string
    /** Empty uses the theme's body text colour, independently of borders and tints. */
    textColor: string
    showMonogram: boolean
    label: string
    showDate: boolean
    dateStyle: "numeric" | "long"
    invited: string
    names: TitleArt
    /** Short line under the names, e.g. "Together with our families" */
    message: string
    showVenue: boolean
    /** Small line at the bottom of the card */
    footer: string
    /** Important details at the bottom of the card (one per line; placeholders like {ceremonyTime} work) */
    showDetails: boolean
    details: string
  }
  photos: {
    /** Three polaroids, two (left and right) or none */
    layout: "three" | "two" | "none"
    images: string[]
  }
  hint: string
  showDaysToGo: boolean
  daysToGo: string
  revealTitle: string
  revealScript: string
  buttonLabel: string
  showCorners: boolean
  showGhostDate: boolean
  showParticles: boolean
}

export interface HeroContent {
  backdrop: Backdrop
  /** Darkening over the background so the white text reads */
  overlay: "light" | "medium" | "dark"
  showTagline: boolean
  tagline: string
  names: TitleArt
  showDate: boolean
  showVenue: boolean
  showClosing: boolean
  closing: string
  showButton: boolean
  buttonLabel: string
  buttonLink: string
}

const art = (a: Partial<TitleArt>): TitleArt => ({ mode: "image", image: "", tint: true, text: "", font: "script", ...a })

export const DEFAULT_LOADING_SCREEN: LoadingScreenContent = {
  show: true,
  seconds: 9,
  backdrop: DEFAULT_LOADER_BACKDROP,
  // Empty values preserve the palette of older saves until this section is saved.
  colors: { background: "", text: "", monogram: "", progress: "", glow: "", particles: "" },
  showMonogram: true,
  saveTheDate: { show: true, ...art({ image: "/decoration/saveTheDate.png", text: "Save the Date" }) },
  names: { show: true, ...art({ mode: "text", text: "{groomNickname} & {brideNickname}", font: "seasons" }) },
  showVenue: true,
  venueLabel: "Venue",
  showGhostDate: true,
  showMessages: true,
  messages: ["Preparing your invitation", "Gathering your memories", "Sealing with care", "Your invitation awaits"],
  showProgress: true,
  showParticles: true,
  showCorners: true,
}

export const DEFAULT_ENVELOPE: EnvelopeContent = {
  show: true,
  speed: "normal",
  look: "realistic",
  backdrop: DEFAULT_LOADER_BACKDROP,
  envelopeColor: "#E76A32",
  seal: { style: "css", color: "#F8C454", image: "", showMonogram: true, monogramColor: "#5B1F2E" },
  liner: { pattern: "none", base: "", color: "#D9B66F", color2: "", image: "", opacity: 0.55, foil: true },
  letter: {
    paperColor: "",
    textColor: "",
    showMonogram: false,
    label: "Save the Date",
    showDate: true,
    dateStyle: "numeric",
    invited: "You are Invited",
    names: art({ mode: "text", text: "{groomNickname} & {brideNickname}", font: "seasons" }),
    message: "",
    showVenue: false,
    footer: "",
    showDetails: true,
    details: "{ceremonyTime}\n{venue}\nRSVP by {rsvpDeadline}",
  },
  photos: { layout: "three", images: ["/images/envelope1.webp", "/images/envelope2.webp", "/images/envelope3.webp"] },
  hint: "Tap the Seal to Open",
  showDaysToGo: true,
  daysToGo: "{days} days to go",
  revealTitle: "We can't wait to celebrate with you!",
  revealScript: "With love, {coupleNames}",
  buttonLabel: "View the Invitation",
  showCorners: true,
  showGhostDate: true,
  showParticles: true,
}

export const DEFAULT_HERO: HeroContent = {
  backdrop: DEFAULT_HERO_BACKDROP,
  overlay: "medium",
  showTagline: true,
  tagline: "Together with our families, we joyfully invite you to witness our union.",
  names: art({ mode: "text", text: "{groomNickname} & {brideNickname}", font: "seasons" }),
  showDate: true,
  showVenue: true,
  showClosing: true,
  closing: "Your presence, prayers, and love will mean the world to us.",
  showButton: true,
  buttonLabel: "Confirm Attendance",
  buttonLink: "#guest-list",
}

/* ---------- reading saved content ---------- */

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)

/** Keep saved values only when they have the same type as the default (deep for objects, arrays of strings). */
function fill<T>(defaults: T, raw: unknown): T {
  if (Array.isArray(defaults)) {
    return (Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : defaults) as T
  }
  if (isObject(defaults)) {
    const r = isObject(raw) ? raw : {}
    return Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, fill(d, r[k])])) as T
  }
  return (typeof raw === typeof defaults ? raw : defaults) as T
}

const oneOf = <T extends string>(v: string, list: readonly T[], d: T): T => ((list as readonly string[]).includes(v) ? (v as T) : d)
const fixArt = (a: TitleArt): TitleArt => ({ ...a, mode: a.mode === "text" ? "text" : "image", font: oneOf(a.font, TITLE_FONTS, "script") })
/** The cloned name image contains Joy & Vester; use the current names for older saved settings too. */
function fixNamesArt(a: TitleArt): TitleArt {
  const fixed = fixArt(a)
  return fixed.mode === "image" && /^\/decoration\/coupleNamenew\.(?:webp|png)(?:[?#].*)?$/.test(fixed.image)
    ? { ...fixed, mode: "text", image: "", font: "seasons" }
    : fixed
}
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo))

/** Older saves had a single `background` colour: keep it as "My colours". */
function backdropFrom(raw: unknown, d: Backdrop): Backdrop {
  const r = isObject(raw) ? raw : {}
  if (r.backdrop !== undefined || typeof r.background !== "string" || !/^#[0-9a-f]{6}$/i.test(r.background)) {
    return normalizeBackdrop(r.backdrop, d)
  }
  return { ...d, type: "plain", plain: { ...d.plain, template: "custom", color1: r.background, color2: r.background } }
}

/** Seed older saves from their current theme; saving the loader stores its own palette. */
export function loadingScreenColorDefaults(theme?: unknown): LoadingScreenColors {
  const { colors } = normalizeTheme(theme)
  const expand = (v: string) => v.length === 4 ? `#${v.slice(1).split("").map((x) => x + x).join("")}` : v
  return {
    background: expand(colors.card),
    text: expand(colors.border),
    monogram: expand(colors.border),
    progress: expand(colors.accent),
    glow: expand(colors.script),
    particles: "#E8899A",
  }
}

export function normalizeLoadingScreen(raw: unknown, theme?: unknown): LoadingScreenContent {
  const c = fill(DEFAULT_LOADING_SCREEN, raw)
  const defaults = loadingScreenColorDefaults(theme)
  return {
    ...c,
    colors: Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, c.colors[key as keyof LoadingScreenColors] || fallback])) as unknown as LoadingScreenColors,
    backdrop: backdropFrom(raw, DEFAULT_LOADER_BACKDROP),
    seconds: clamp(c.seconds, 2, 30),
    saveTheDate: { ...c.saveTheDate, ...fixArt(c.saveTheDate) },
    names: { ...c.names, ...fixNamesArt(c.names) },
    messages: c.messages.filter((m) => m.trim()),
  }
}

/** Older pattern names map onto the new designs. */
const OLD_PATTERNS: Record<string, LinerPattern> = { dots: "polka", stripes: "pinstripe", diamonds: "lattice", grid: "lattice" }
function linerPatternFrom(raw: unknown): LinerPattern {
  const r = isObject(raw) && isObject(raw.liner) ? raw.liner : {}
  const p = typeof r.pattern === "string" ? OLD_PATTERNS[r.pattern] ?? r.pattern : "none"
  return oneOf(p, LINER_PATTERNS, "none")
}
/** Older saves had photos.show (true/false). */
function photoLayoutFrom(raw: unknown, d: EnvelopeContent["photos"]["layout"]): EnvelopeContent["photos"]["layout"] {
  const p = isObject(raw) && isObject(raw.photos) ? raw.photos : {}
  if (p.layout === "three" || p.layout === "two" || p.layout === "none") return p.layout
  if (p.show === false) return "none"
  return d
}

export function normalizeEnvelope(raw: unknown): EnvelopeContent {
  const c = fill(DEFAULT_ENVELOPE, raw)
  return {
    ...c,
    backdrop: backdropFrom(raw, DEFAULT_LOADER_BACKDROP),
    speed: oneOf(c.speed, ["relaxed", "normal", "quick"] as const, "normal"),
    look: c.look === "classic" ? "classic" : "realistic",
    seal: { ...c.seal, style: c.seal.style === "image" ? "image" : "css" },
    liner: { ...c.liner, pattern: linerPatternFrom(raw), opacity: clamp(c.liner.opacity, 0, 1) },
    letter: { ...c.letter, names: fixNamesArt(c.letter.names), dateStyle: c.letter.dateStyle === "long" ? "long" : "numeric" },
    photos: { layout: photoLayoutFrom(raw, c.photos.layout), images: c.photos.images.filter(Boolean).slice(0, 3) },
  }
}

export function normalizeHero(raw: unknown): HeroContent {
  const c = fill(DEFAULT_HERO, raw)
  const r = isObject(raw) ? raw : {}
  let backdrop = normalizeBackdrop(r.backdrop, DEFAULT_HERO_BACKDROP)
  // older saves: desktopImages / mobileImages / slideSeconds → the slideshow
  if (r.backdrop === undefined && (Array.isArray(r.desktopImages) || Array.isArray(r.mobileImages))) {
    const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x) : [])
    backdrop = {
      ...backdrop,
      slideshow: {
        ...backdrop.slideshow,
        images: list(r.desktopImages).length ? list(r.desktopImages) : backdrop.slideshow.images,
        mobileImages: list(r.mobileImages),
        seconds: typeof r.slideSeconds === "number" ? clamp(r.slideSeconds, 2, 30) : backdrop.slideshow.seconds,
      },
    }
  }
  return {
    ...c,
    backdrop,
    overlay: oneOf(c.overlay, ["light", "medium", "dark"] as const, "medium"),
    names: fixNamesArt(c.names),
  }
}

/* ---------- envelope colours & liner ---------- */

const HEX = /^#[0-9a-f]{6}$/i

/** Mix two hex colours (t = share of b), returning hex — for places CSS color-mix can't reach (SVG data URIs). */
export function mixHex(a: string, b: string, t: number): string {
  const p = (h: string) => (HEX.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : [128, 128, 128])
  const [x, y] = [p(a), p(b)]
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`
}

export const safeColor = (v: string, d: string) => (HEX.test(v.trim()) ? v.trim() : d)

/** Scoped to the loader so its colour controls never recolour the invitation. */
export function loadingScreenCssVars(c: LoadingScreenContent, theme?: unknown): Record<string, string> {
  const defaults = loadingScreenColorDefaults(theme)
  const color = (key: keyof LoadingScreenColors) => safeColor(c.colors[key], defaults[key])
  return {
    "--loading-background": color("background"),
    "--loading-accent": color("text"),
    "--loading-monogram": color("monogram"),
    "--loading-highlight": color("progress"),
    "--loading-soft": color("glow"),
    "--loading-particles": color("particles"),
  }
}

/** CSS variables that recolour the envelope, seal and liner (see envelope-invite.css). */
export function envelopeCssVars(c: EnvelopeContent, monogram = ""): Record<string, string> {
  const env = safeColor(c.envelopeColor, DEFAULT_ENVELOPE.envelopeColor)
  const wax = safeColor(c.seal.color, DEFAULT_ENVELOPE.seal.color)
  const vars: Record<string, string> = {
    "--env-envelope": env,
    "--env-base": env,
    "--env-highlight": `color-mix(in srgb, ${env} 74%, white)`,
    "--env-shadow": `color-mix(in srgb, ${env} 68%, #2a1408)`,
    "--env-fold": `color-mix(in srgb, ${env} 52%, #5a2a10)`,
    "--env-wax": wax,
    "--env-seal-light": `color-mix(in srgb, ${wax} 78%, white)`,
    "--env-seal-gold": wax,
    "--env-seal-mid": `color-mix(in srgb, ${wax} 82%, #6a5010)`,
    "--env-seal-deep": `color-mix(in srgb, ${wax} 68%, #4a3008)`,
    "--env-seal-shadow": `color-mix(in srgb, ${wax} 48%, #2a1a04)`,
    "--env-liner": linerBackground(c.liner, env, monogram),
    "--env-liner-opacity": c.liner.pattern === "none" && !HEX.test(c.liner.base.trim()) ? "0" : "1",
    "--env-letter-ink": safeColor(c.letter.textColor, "var(--color-welcome-text)"),
  }
  if (HEX.test(c.letter.paperColor.trim())) vars["--env-paper"] = c.letter.paperColor.trim()
  return vars
}

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

/**
 * Full liner background: foil sheen + pattern + fine paper grain over the liner colour.
 * Colours are hex; `o` is the pattern strength (fill/stroke opacity).
 */
export function linerBackground(l: EnvelopeContent["liner"], envelope = DEFAULT_ENVELOPE.envelopeColor, monogram = ""): string {
  const col = safeColor(l.color, "#D9B66F")
  // empty = a soft light tint of the envelope (like a matching tissue liner)
  const base = HEX.test(l.base.trim()) ? l.base.trim() : mixHex(safeColor(envelope, DEFAULT_ENVELOPE.envelopeColor), "#ffffff", 0.72)
  const o = Math.max(0.05, Math.min(1, l.opacity))
  const pattern = linerPattern(l.pattern, col, o, l.image, monogram, l.color2)
  const sheen = l.foil && l.pattern !== "none" && l.pattern !== "image"
    ? "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,250,235,0.28) 46%, rgba(255,255,255,0) 62%), "
    : ""
  const grain = svgUrl(
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.08 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
  )
  return `${sheen}${pattern ? `${pattern}, ` : ""}${grain} 0 0 / 160px 160px, ${base}`
}

/** #rrggbb + alpha → rgba() for CSS gradients */
function hexWithAlpha(hex: string, a: number) {
  const n = HEX.test(hex) ? hex : "#000000"
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(n.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a)).toFixed(2)})`
}

/* Peony liner: soft two-tone stripes with line-drawn peonies and leaves (blush petals, ink outlines) */
function ruffle(r: number, n: number, rot: number, wobble = 0.12) {
  const pt = (a: number, rr: number) => `${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`
  let d = ""
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2
    const b = rot + ((i + 1) / n) * Math.PI * 2
    const k = 1 + Math.sin(i * 2.3 + r) * wobble
    d += `${i ? "" : `M${pt(a, r * 0.8)}`} C${pt(a + 0.08, r * 1.12 * k)} ${pt(b - 0.08, r * 1.12 * k)} ${pt(b, r * 0.8)} `
  }
  return `${d}Z`
}
function peonyTile(ink: string, o: number, petalColor?: string): string {
  const petal = petalColor ?? mixHex(ink, "#ffffff", 0.78)
  const petalLight = mixHex(petal, "#ffffff", 0.45)
  const leaf = mixHex(ink, "#ffffff", 0.82)
  const line = `stroke='${ink}' stroke-opacity='${Math.min(1, o + 0.25)}' stroke-linejoin='round'`
  const peony = (x: number, y: number, s: number, rot: number) => {
    const rings: [number, number, string][] = [[64, 12, petal], [54, 11, petalLight], [44, 10, petal], [34, 9, petalLight], [24, 8, petal], [14, 6, petalLight]]
    return `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>${rings
      .map(([r, n, f], i) => `<path d='${ruffle(r, n, i * 0.37)}' fill='${f}' fill-opacity='${o}' ${line} stroke-width='${(1.1 / s).toFixed(2)}'/>`)
      .join("")}</g>`
  }
  const leafAt = (x: number, y: number, a: number, s: number) =>
    `<g transform='translate(${x} ${y}) rotate(${a}) scale(${s})' ${line} stroke-width='${(1 / s).toFixed(2)}' stroke-linecap='round'><path d='M0 0 C 18 -20, 62 -22, 92 0 C 62 20, 18 18, 0 0 Z' fill='${leaf}' fill-opacity='${o}'/><path d='M2 0 Q 46 -3 88 0' fill='none'/></g>`
  const stripe1 = mixHex(ink, "#ffffff", 0.94)
  const stripe2 = mixHex(ink, "#ffffff", 0.9)
  const body = `<rect width='240' height='240' fill='${stripe1}' fill-opacity='${o * 0.9}'/>${[0, 44, 88, 132, 176, 220]
    .map((x) => `<rect x='${x + 22}' width='22' height='240' fill='${stripe2}' fill-opacity='${o * 0.9}'/>`)
    .join("")}<g fill='none' ${line} stroke-width='1.2'><path d='M120 80 C 150 130, 180 170, 230 200'/><path d='M120 80 C 90 130, 50 170, 10 200'/></g>${leafAt(150, 130, -35, 0.6)}${leafAt(90, 130, 215, 0.6)}${leafAt(200, 175, -10, 0.5)}${leafAt(40, 175, 190, 0.5)}${peony(120, 72, 0.75, 8)}${peony(10, 220, 0.55, -30)}${peony(230, 10, 0.5, 20)}`
  return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'>${body}</svg>`)} 0 0 / 240px 240px`
}

export function linerPattern(p: LinerPattern, c: string, o: number, image: string, monogram: string, accent = ""): string {
  // second colour: chosen, or a light tint of the pattern colour
  const c2 = HEX.test(accent.trim()) ? accent.trim() : mixHex(c, "#ffffff", 0.55)
  const fill2 = `fill='${c2}' fill-opacity='${o}'`
  const svg = (w: number, h: number, body: string) =>
    `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)} 0 0 / ${w}px ${h}px`
  const fill = `fill='${c}' fill-opacity='${o}'`
  const stroke = (wd = 1) => `fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='${wd}'`
  switch (p) {
    case "peony":
      return peonyTile(c, o, HEX.test(accent.trim()) ? accent.trim() : undefined)
    case "damask":
      // classic damask: an ornate medallion with leaves, offset in a half-drop repeat
      return svg(
        56,
        72,
        `<g ${fill}><path d='M28 4c4 6 11 8 11 16 0 6-5 9-8 14 3-2 7-2 9 1-4 0-6 2-7 5 3-1 6 0 7 3-5-1-8 1-9 5h-6c-1-4-4-6-9-5 1-3 4-4 7-3-1-3-3-5-7-5 2-3 6-3 9-1-3-5-8-8-8-14 0-8 7-10 11-16z'/></g><g ${fill2}><circle cx='28' cy='60' r='2.2'/><path d='M0 36c3 0 5 2 5 5s-2 5-5 5zM56 36c-3 0-5 2-5 5s2 5 5 5z'/><path d='M28 66l3 3-3 3-3-3z'/></g>`,
      )
    case "artDeco":
      // stacked fans, like 1920s ballroom wallpaper
      return svg(
        40,
        22,
        `<g ${stroke(0.9)}><path d='M0 22a20 20 0 0 1 40 0'/><path d='M5 22a15 15 0 0 1 30 0'/><path d='M10 22a10 10 0 0 1 20 0'/><path d='M15 22a5 5 0 0 1 10 0'/><path d='M-20 11a20 20 0 0 1 40 0M20 11a20 20 0 0 1 40 0'/></g>`,
      )
    case "botanical":
      // delicate leafy sprigs
      return svg(
        64,
        64,
        `<g ${stroke(0.9)} stroke-linecap='round'><path d='M10 54C18 40 24 30 40 18'/><path d='M18 42c-6-1-9-5-9-9 5 0 8 3 9 9zM24 33c-1-6 1-10 6-12 1 5-2 9-6 12zM31 27c5-3 10-2 12 2-4 3-9 2-12-2zM16 46c4 3 9 3 11 0-3-3-8-3-11 0z'/></g><g ${fill2}><circle cx='44' cy='16' r='1.6'/><circle cx='50' cy='48' r='1.2'/><circle cx='56' cy='44' r='0.9'/></g>`,
      )
    case "lattice":
      // Moroccan quatrefoil lattice
      return svg(
        40,
        40,
        `<path ${stroke(1)} d='M20 0c0 6 4 10 10 10s10 4 10 10-4 10-10 10-10 4-10 10c0-6-4-10-10-10S0 26 0 20s4-10 10-10 10-4 10-10z'/>`,
      )
    case "marble":
      // soft marble veins
      return `${svgUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='0.008 0.03' numOctaves='4' seed='11'/><feColorMatrix type='luminanceToAlpha'/><feComponentTransfer><feFuncA type='table' tableValues='0 0 0 ${o} 0 0 ${o * 0.6} 0'/></feComponentTransfer></filter><rect width='100%' height='100%' fill='${c}' filter='url(#m)'/></svg>`,
      )} 0 0 / 300px 300px`
    case "herringbone":
      return svg(24, 24, `<g ${stroke(1.4)}><path d='M0 6l6 6-6 6M12 0l-6 6M12 24l-6-6M12 6l6 6-6 6M24 0l-6 6M24 24l-6-6'/></g>`)
    case "pinstripe":
      return svg(14, 14, `<path ${stroke(0.8)} d='M7 0v14'/>`)
    case "polka":
      return svg(22, 22, `<g ${fill}><circle cx='5.5' cy='5.5' r='1.8'/><circle cx='16.5' cy='16.5' r='1.8'/></g>`)
    case "hearts":
      return svg(26, 26, `<path ${fill} d='M13 20s-6-3.6-6-7.6A3.2 3.2 0 0 1 13 11a3.2 3.2 0 0 1 6 1.4C19 16.4 13 20 13 20z'/>`)
    case "scallop":
      // fish-scale scallops, outlined, with a soft accent fill
      return svg(
        32,
        16,
        `<g ${stroke(1)}><path d='M0 16a16 16 0 0 1 32 0'/><path d='M-16 8a16 16 0 0 1 32 0M16 8a16 16 0 0 1 32 0'/></g><path fill='${c2}' fill-opacity='${o * 0.35}' d='M4 16a12 12 0 0 1 24 0z'/>`,
      )
    case "chevron":
      return svg(28, 14, `<path ${stroke(1.6)} d='M0 2l7 7 7-7 7 7 7-7M0 9l7 7 7-7 7 7 7-7' stroke-linejoin='round'/>`)
    case "stars":
      return svg(
        44,
        44,
        `<path ${fill} d='M11 4l1.6 4.4 4.6.2-3.6 2.8 1.3 4.5L11 13.3 7.1 15.9l1.3-4.5-3.6-2.8 4.6-.2z'/><path ${fill2} d='M33 26l1.1 3 3.1.1-2.4 1.9.9 3-2.7-1.8-2.7 1.8.9-3-2.4-1.9 3.1-.1z'/><circle ${fill} cx='33' cy='9' r='1'/><circle ${fill2} cx='12' cy='34' r='1.2'/>`,
      )
    case "florets":
      // small five-petal flowers with a contrasting centre
      return svg(
        48,
        48,
        `<g ${fill2}>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx='12' cy='7' rx='2.6' ry='4.4' transform='rotate(${a} 12 12)'/>`).join("")}${[0, 72, 144, 216, 288].map((a) => `<ellipse cx='36' cy='31' rx='2.2' ry='3.6' transform='rotate(${a + 36} 36 36)'/>`).join("")}</g><g ${fill}><circle cx='12' cy='12' r='2.2'/><circle cx='36' cy='36' r='1.8'/><circle cx='36' cy='10' r='1'/><circle cx='10' cy='38' r='1'/></g>`,
      )
    case "waves":
      return svg(40, 16, `<path ${stroke(1.2)} d='M0 8c5-6 15-6 20 0s15 6 20 0'/>`)
    case "argyle":
      // diamonds in the accent colour with fine crossing lines
      return svg(
        40,
        40,
        `<path fill='${c2}' fill-opacity='${o * 0.55}' d='M20 0l20 20-20 20L0 20z'/><path ${stroke(0.7)} d='M0 0l40 40M40 0L0 40' stroke-dasharray='3 3'/>`,
      )
    case "terrazzo":
      // scattered stone flecks in both colours
      return svg(
        90,
        90,
        `<g ${fill}><path d='M12 10l7 2-2 6-6-1z'/><path d='M60 22l5 4-4 4-4-3z'/><path d='M30 62l8 1-1 6-7-2z'/><circle cx='78' cy='70' r='2.5'/><circle cx='44' cy='38' r='1.6'/></g><g ${fill2}><path d='M70 8l6 3-3 5-5-2z'/><path d='M18 44l6 0 1 6-6 1z'/><path d='M52 76l5-3 3 5-5 2z'/><circle cx='36' cy='14' r='2'/><circle cx='84' cy='40' r='1.8'/><circle cx='8' cy='78' r='2.2'/></g>`,
      )
    case "gingham":
      return `linear-gradient(90deg, ${hexWithAlpha(c, o * 0.45)} 50%, transparent 50%) 0 0 / 20px 20px, linear-gradient(${hexWithAlpha(c2, o * 0.55)} 50%, transparent 50%) 0 0 / 20px 20px`
    case "stripes":
      // wide stripes in two colours
      return `repeating-linear-gradient(90deg, ${hexWithAlpha(c, o * 0.6)} 0 14px, transparent 14px 20px, ${hexWithAlpha(c2, o * 0.7)} 20px 34px, transparent 34px 40px)`
    case "monogram":
      // the couple's monogram repeated, faint (needs a monogram in the Couple tab)
      return monogram ? `url("${monogram.replace(/"/g, "%22")}") 0 0 / 46px 46px space` : ""
    case "image":
      return image ? `url("${image.replace(/"/g, "%22")}") center / cover` : ""
    default:
      return ""
  }
}

/** Multiplier for the envelope animation waits. */
export const SPEED_FACTOR: Record<EnvelopeContent["speed"], number> = { relaxed: 1.35, normal: 1, quick: 0.6 }

/* ---------- Layer 1: opening card (optional) ---------- */

export interface OpeningCardContent {
  /** Off = guests start at the loading screen */
  show: boolean
  /** Only on phones (computers start at the loading screen) */
  mobileOnly: boolean
  hintText: string
  /** Ribbon centre line, % from the top of the card */
  ribbonY: number
  images: {
    /** Front of the gate-fold card (portrait) */
    card: string
    /** The whole bow (ribbon-whole.png layout: knot 50% across, 29.2% down) */
    bow: string
    /** One end of the ribbon band */
    band: string
    /** The knot drawn on the same canvas as the bow */
    knot: string
  }
}

export const DEFAULT_OPENING_CARD: OpeningCardContent = {
  show: true,
  mobileOnly: true,
  hintText: "Tap to open",
  ribbonY: 47.5,
  images: {
    card: "/loading-deco/front-card.webp",
    bow: "/loading-deco/ribbon-whole.webp",
    band: "/loading-deco/ribbon-band.webp",
    knot: "/loading-deco/Knot.webp",
  },
}

export function normalizeOpeningCard(raw: unknown): OpeningCardContent {
  const c = fill(DEFAULT_OPENING_CARD, raw)
  return { ...c, ribbonY: clamp(c.ribbonY, 10, 90) }
}

/** Screens that get the opening card when `mobileOnly` is on */
export const OPENING_CARD_MOBILE_MEDIA = "(max-width: 767px)"
