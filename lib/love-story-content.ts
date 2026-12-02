import { DEFAULT_DECORATIONS } from "@/lib/decorations"

/**
 * Love Story section (dashboard → Page Content → Love Story).
 */

export type StoryLayout = "alternate" | "alternate-right" | "image-left" | "image-right"
export type ChapterBackground = "auto" | "color" | "image"

export interface StoryChapter {
  title: string
  /** Small line under the title, e.g. a date or place ("" = none) */
  subtitle?: string
  /** Blank lines start a new paragraph */
  text: string
  image: string
  background: ChapterBackground
  backgroundColor: string
  backgroundImage: string
  /** Darkening over a background image, 0–80 (%) */
  overlay: number
  /** "" = chosen automatically for contrast */
  textColor: string
  /** Photo height as width/height, e.g. "2/3" (taller) — "" = default */
  imageAspect?: string
  hidden?: boolean
}

/** Photo heights offered per chapter (value = CSS aspect-ratio width/height). */
export const STORY_PHOTO_HEIGHTS: { id: string; label: string }[] = [
  { id: "", label: "Default (2:3)" },
  { id: "1/1", label: "Square" },
  { id: "4/5", label: "Medium" },
  { id: "3/4", label: "Tall" },
  { id: "2/3", label: "Taller" },
  { id: "9/16", label: "Tallest (full phone photo)" },
]
export const DEFAULT_STORY_PHOTO_ASPECT = "2/3"
const ASPECT_RE = /^\d{1,2}\/\d{1,2}$/
/** Safe CSS aspect-ratio for a chapter photo */
export const storyPhotoAspect = (v: string | undefined) => (v && ASPECT_RE.test(v) ? v : DEFAULT_STORY_PHOTO_ASPECT)

export interface LoveStoryContent {
  title: string
  subtitle: string
  layout: StoryLayout
  chapters: StoryChapter[]
  quote: { show: boolean; text: string; source: string }
  decorations: { topLeft: string; topRight: string; bottomLeft: string; bottomRight: string }
}

export const STORY_LAYOUTS: { id: StoryLayout; label: string; hint: string }[] = [
  { id: "alternate", label: "Alternate", hint: "Image left, then right, then left…" },
  { id: "alternate-right", label: "Alternate (right first)", hint: "Image right, then left, then right…" },
  { id: "image-left", label: "Images left", hint: "Every chapter: image left, text right" },
  { id: "image-right", label: "Images right", hint: "Every chapter: text left, image right" },
]

/** Which side the image is on for chapter number `index` (0-based, counting visible chapters). */
export function imageSide(layout: StoryLayout, index: number): "left" | "right" {
  if (layout === "image-left") return "left"
  if (layout === "image-right") return "right"
  const even = index % 2 === 0
  return layout === "alternate" ? (even ? "left" : "right") : even ? "right" : "left"
}

const chapter = (image: string, title: string, subtitle: string, text: string): StoryChapter => ({
  title,
  subtitle,
  text,
  image,
  background: "auto",
  backgroundColor: "",
  backgroundImage: "",
  overlay: 40,
  textColor: "",
  imageAspect: "",
})

export const DEFAULT_LOVE_STORY: LoveStoryContent = {
  title: "Our Love Story",
  subtitle: "From May 2013 to Forever",
  layout: "alternate",
  // Joy & Vester — photos 1–11 in order (public/mobile-background/couples (1)…(11) → pnpm images:webp)
  chapters: [
    chapter(
      "/images/story1-m.webp",
      "Where It All Began",
      "May 2013",
      "It all began in May 2013, in the middle of an election campaign. Neither of us knew that one ordinary day would quietly change our lives forever.",
    ),
    chapter(
      "/images/story2-m.webp",
      "There for Family",
      "An unexpected blessing",
      "We were simply there for our families — never expecting to find something so special along the way.",
    ),
    chapter(
      "/images/story3-m.webp",
      "Finding Each Other",
      "Between campaign days",
      "Somewhere between long campaign days, easy conversations, and little shared moments, we found each other.",
    ),
    chapter(
      "/images/story4-m.webp",
      "Never Planned, Forever Grateful",
      "The beginning of us",
      "What started as an unexpected meeting slowly grew into something we never planned — and will always be grateful for.",
    ),
    chapter(
      "/images/story5-m.webp",
      "Young and Unaware",
      "Making memories",
      "We were young, making memories without knowing that one day, those simple moments would mean everything to us.",
    ),
    chapter(
      "/images/story6-m.webp",
      "Thirteen Years Together",
      "Growing side by side",
      "Thirteen years of laughter, adventures, challenges, and growing together — always side by side.",
    ),
    chapter(
      "/images/story7-m.webp",
      "Imperfect, Yet Ours",
      "Every chapter counts",
      "Not every chapter was perfect, but every chapter brought us closer to the love we share today.",
    ),
    chapter(
      "/images/story8-m.webp",
      "Love Is a Choice",
      "Through every season",
      "Through every season of life, we learned that love is not just a feeling — it is a choice we keep making, again and again.",
    ),
    chapter(
      "/images/story9-m.webp",
      "Coming Home",
      "My favorite person",
      "After all these years, you are still my favorite person to come home to.",
    ),
    chapter(
      "/images/story10-m.webp",
      "Always Worth It",
      "Choosing each other",
      "From an unexpected beginning to a lifetime of choosing each other — our story has always been worth it.",
    ),
    chapter(
      "/images/story11-m.webp",
      "Our Forever Begins",
      "May 2013 — January 20, 2027",
      "Thirteen years in the making. From May 2013 to forever.\n\nAnd now, we finally get to call this our beginning. 🤍",
    ),
  ],
  quote: { show: true, text: "I have found the one whom my soul loves.", source: "Song of Solomon 3: 4" },
  // same as Corner Decorations until a different image is chosen for this section
  decorations: {
    topLeft: DEFAULT_DECORATIONS.topLeft,
    topRight: DEFAULT_DECORATIONS.topRight,
    bottomLeft: DEFAULT_DECORATIONS.bottomLeft,
    bottomRight: DEFAULT_DECORATIONS.bottomRight,
  },
}

/** True for dark colours (so text on them should be light). */
export function isDarkColor(hex: string): boolean {
  const h = hex.replace("#", "")
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6)
  if (!/^[0-9a-f]{6}$/i.test(full)) return false
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.4
}
