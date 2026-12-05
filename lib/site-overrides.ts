import { siteConfig as baseSiteConfig } from "@/content/site"
import { readContentBlob } from "@/lib/content-store"
import { normalizeSiteAssetUrls } from "@/lib/site-asset-url"

/**
 * Page content edited in the dashboard ("Page Content" tab).
 * Saved per top-level group of content/site.ts under the `siteContent` key, and layered over the defaults:
 * objects merge key by key, arrays and plain values replace.
 */

export const SITE_CONTENT_KEY = "siteContent"

/** Groups of content/site.ts that are managed elsewhere and not shown in the editor. */
export const HIDDEN_PATHS = ["proposal.roles", "proposal.roleIdAliases"]

/** Whole groups not offered in the editor (not shown on the invitation). */
export const HIDDEN_GROUPS = ["contact", "giftRegistry", "colors", "spreadsheetUrl"]

/** Friendlier names and hints for the editor. Groups not listed get a name from their key. */
export const GROUP_INFO: Record<string, { label: string; hint?: string }> = {
  couple: { label: "Couple", hint: "Names, music and link preview" },
  wedding: { label: "Wedding", hint: "Date, time, venue and motif" },
  theme: { label: "Theme & Colours", hint: "Colours, silk background, text size" },
  openingCard: { label: "1 · Opening Card", hint: "Optional ribbon-tied card (phones)" },
  loadingScreen: { label: "2 · Loading Screen", hint: "Colours, titles, photos, duration" },
  envelope: { label: "3 · Envelope", hint: "Colours, seal, pattern, letter, photos" },
  hero: { label: "Hero", hint: "Photos, names, tagline, button" },
  entourage: { label: "Entourage", hint: "Order, titles, one or two columns" },
  timeline: { label: "Wedding Timeline", hint: "Moments, times, icons, closing words" },
  sectionBackgrounds: { label: "Section Backgrounds", hint: "Colour, pattern, texture or photo per section" },
  navMenu: { label: "Navigation Menu", hint: "Menu photo and text lines" },
  decorations: { label: "Corner Decorations", hint: "Show/hide or upload the flower corners" },
  ceremony: { label: "Ceremony", hint: "Location, time, map and photos" },
  detailsSection: { label: "Details section", hint: "Layout, attire guide and reminders" },
  reception: { label: "Reception", hint: "Location, time, map and photos" },
  dressCode: { label: "Dress Code", hint: "Attire, images and colour palettes" },
  loveStory: { label: "Love Story", hint: "Chapters, photos, layout and backgrounds" },
  coupleVideo: { label: "Couple Video", hint: "YouTube link or video file, titles, cover" },
  preweddingFilm: { label: "Prewedding Film", hint: "YouTube link or video file, titles, cover" },
  gallery: { label: "Gallery", hint: "Photos, captions, texts, full gallery page" },
  details: { label: "RSVP", hint: "Deadline and coordinator" },
  rsvp: { label: "RSVP section", hint: "Mode and texts" },
  registry: { label: "Gift Registry", hint: "Header, QR codes, accounts, closing" },
  playlist: { label: "Playlist", hint: "Spotify or YouTube songs" },
  snapShare: { label: "Snap & Share", hint: "Hashtags, upload, steps, tips, sharing" },
  accommodation: { label: "Accommodation", hint: "Show/hide, chapters, hotels, photos" },
  colors: { label: "Colours" },
  proposal: { label: "Proposal", hint: "Maid or Matron of Honor" },
  proposalPage: { label: "Proposal Page", hint: "Texts, images, decorations" },
  spreadsheetUrl: { label: "Spreadsheet Link", hint: "Shown as “Open Spreadsheet” in the dashboard" },
}

export type Overrides = Record<string, unknown>

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v)

export function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined) return base
  if (isPlainObject(base) && isPlainObject(override)) {
    const out: Record<string, unknown> = { ...base }
    for (const [k, v] of Object.entries(override)) out[k] = deepMerge((base as Record<string, unknown>)[k], v)
    return out as T
  }
  return override as T
}

/** Drop managed-elsewhere paths from a value of one group. */
export function stripHidden(group: string, value: unknown): unknown {
  if (!isPlainObject(value)) return value
  const out = { ...value }
  for (const path of HIDDEN_PATHS) {
    const [g, key] = path.split(".")
    if (g === group && key) delete out[key]
  }
  return out
}

/** The editable groups and their default values (hidden paths removed). */
export function getEditableDefaults(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [group, value] of Object.entries(baseSiteConfig)) {
    if (!HIDDEN_GROUPS.includes(group)) out[group] = stripHidden(group, value)
  }
  return out
}

export function isEditableGroup(group: string): boolean {
  return Object.prototype.hasOwnProperty.call(baseSiteConfig, group) && !HIDDEN_GROUPS.includes(group)
}

export async function getSiteOverrides(): Promise<Overrides> {
  try {
    const blob = await readContentBlob()
    const value = blob[SITE_CONTENT_KEY]
    return isPlainObject(value) ? normalizeSiteAssetUrls(value) : {}
  } catch (error) {
    console.error("Couldn't load page content overrides:", error)
    return {}
  }
}

export function applySiteOverrides<T extends object>(config: T, overrides: Overrides): T {
  const out = { ...config } as Record<string, unknown>
  for (const [group, value] of Object.entries(overrides)) {
    if (!isEditableGroup(group)) continue
    out[group] = deepMerge(out[group], stripHidden(group, value))
  }
  return out as T
}
