/**
 * Love Story section (dashboard → Page Content → Love Story).
 */

export type StoryLayout = "alternate" | "alternate-right" | "image-left" | "image-right"
export type ChapterBackground = "auto" | "color" | "image"

export interface StoryChapter {
  title: string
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
  hidden?: boolean
}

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

const chapter = (image: string, text: string): StoryChapter => ({
  title: "",
  text,
  image,
  background: "auto",
  backgroundColor: "",
  backgroundImage: "",
  overlay: 40,
  textColor: "",
})

export const DEFAULT_LOVE_STORY: LoveStoryContent = {
  title: "Our Love Story",
  subtitle: "Our Journey to Forever",
  layout: "alternate",
  chapters: [
    chapter("/mobile-background/couples (1).webp", "In 2018, what started as two strangers meeting turned into a beautiful journey neither of them expected."),
    chapter("/mobile-background/couples (2).webp", "From playful conversations and {groomNickname}'s endless teasing of {brideNickname}, a friendship slowly grew into something deeper."),
    chapter("/mobile-background/couples (3).webp", "Behind the jokes and little arguments was a love that continued to grow stronger every day."),
    chapter("/mobile-background/couples (4).webp", "Then in 2024, came the season of distance. As they began their long-distance relationship, they learned that love is not measured by the miles between them, but by the choice to keep choosing each other."),
    chapter("/mobile-background/couples (5).webp", "Through countless calls, prayers, patience, and waiting, they proved that love can overcome any distance."),
    chapter("/mobile-background/couples (6).webp", "In 2025, in Taiwan, {groomNickname} asked {brideNickname} the most important question of their lives."),
    chapter("/mobile-background/couples (7).webp", "And with a heart full of love, {brideNickname} said yes."),
    chapter("/mobile-background/couples (8).webp", "Now in 2026, surrounded by the people who mean the most to them, they begin their forever."),
    chapter("/mobile-background/couples (9).webp", "From strangers, to best friends, to forever partners."),
    chapter("/mobile-background/couples (10).webp", "Their greatest adventure begins — a lifetime of love, chosen again and again, no matter the distance."),
    chapter(
      "/mobile-background/couples (11).webp",
      'From two strangers meeting in 2018, through years of teasing, laughter, distance, and prayer, to a yes in Taiwan — {groomNickname} and {brideNickname} are ready to say "I do."\n\nJoin us as we begin forever.',
    ),
  ],
  quote: { show: true, text: "I have found the one whom my soul loves.", source: "Song of Solomon 3: 4" },
  decorations: {
    topLeft: "/decoration/deco/left-top-corner.webp",
    topRight: "/decoration/deco/right-top-corner.webp",
    bottomLeft: "/decoration/deco/left-bottom-corner.webp",
    bottomRight: "/decoration/deco/right-bottom-corner.webp",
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
