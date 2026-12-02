import { DEFAULT_DECORATIONS } from "@/lib/decorations"

/**
 * Content of the Details section (dashboard → Page Content → Details).
 * Ceremony/reception facts live in `ceremony` / `reception`; this holds layout, attire and reminders.
 */

export type DetailsLayout = "combined" | "both" | "ceremony" | "reception"

export interface PaletteColor {
  name: string
  hex: string
}

export interface AttireGroup {
  label: string
  description: string
  /** Words in the description shown bold + underlined */
  highlight: string
  colors: string[]
  /** Eye off in the dashboard */
  hidden?: boolean
}

export interface AttireCard {
  title: string
  image: string
  /** Image shape as "width/height", e.g. "500/400" */
  imageAspect: string
  paletteTitle: string
  paletteSubtitle: string
  /** Small heading above the note, e.g. "Color Guide" ("" = hidden) */
  paletteLabel?: string
  paletteNote: string
  palette: PaletteColor[]
  groups: AttireGroup[]
  hidden?: boolean
}

export interface Reminder {
  title: string
  /** Blank lines start a new paragraph. {guestsTime} and {ceremonyTime} are filled in. */
  text: string
  style: "soft" | "accent"
  colors: string[]
  hidden?: boolean
}

export interface DetailsSectionContent {
  layout: DetailsLayout
  eyebrow: string
  intro: string
  combinedLabel: string
  decorations: { topLeft: string; topRight: string; bottomLeft: string; bottomRight: string }
  attire: { show: boolean; title: string; intro: string; cards: AttireCard[] }
  reminders: { show: boolean; title: string; intro: string; images: string[]; items: Reminder[] }
}

export const DETAILS_LAYOUTS: { id: DetailsLayout; label: string; hint: string }[] = [
  { id: "combined", label: "Combined", hint: "Same venue — one card for ceremony & reception" },
  { id: "both", label: "Both, separately", hint: "A ceremony card and a reception card" },
  { id: "ceremony", label: "Ceremony only", hint: "Only the ceremony card" },
  { id: "reception", label: "Reception only", hint: "Only the reception card" },
]

export const DEFAULT_DETAILS_SECTION: DetailsSectionContent = {
  layout: "combined",
  eyebrow: "Our Celebration",
  intro: "Everything you need to know about our special day.",
  combinedLabel: "Ceremony & Reception",
  // same as Corner Decorations until a different image is chosen for this section
  decorations: {
    topLeft: DEFAULT_DECORATIONS.topLeft,
    topRight: DEFAULT_DECORATIONS.topRight,
    bottomLeft: DEFAULT_DECORATIONS.bottomLeft,
    bottomRight: DEFAULT_DECORATIONS.bottomRight,
  },
  attire: {
    show: true,
    title: "Attire Guidelines",
    intro: "Please dress according to the guidelines below.",
    cards: [
      {
        title: "Guests",
        image: "", // add an attire image in dashboard → Page Content → Details
        imageAspect: "500/400",
        paletteTitle: "Dress Code Palette",
        paletteSubtitle: "Long Gown and Barong Tagalog",
        paletteLabel: "Color Guide",
        paletteNote: "Please refer to the exact colors below for dress code.",
        palette: [
          { name: "Purple Orchid", hex: "#9B4CB5" },
          { name: "Golden Cypress", hex: "#8A8D3B" },
          { name: "Sangria Sunset", hex: "#E06C9A" },
          { name: "Lemon Drop", hex: "#F2C94C" },
          { name: "Golden Poppy", hex: "#E9703A" },
          { name: "Nantucket Breeze", hex: "#A9C6DF" },
        ],
        groups: [
          {
            label: "Ladies",
            description:
              "Elegant floor-length formal gowns in a vibrant True Spring palette. Dresses may vary in style while maintaining a sophisticated and coordinated formal look.",
            highlight: "Elegant floor-length formal gowns",
            colors: [],
          },
          {
            label: "Gentlemen",
            description:
              "Traditional long-sleeved Cream Barong Tagalog paired with tailored black trousers and polished black formal shoes for a timeless and elegant Filipino formal ensemble.",
            highlight: "Cream Barong Tagalog",
            colors: [],
          },
        ],
      },
    ],
  },
  reminders: {
    show: true,
    title: "Gentle Reminders",
    intro: "A few thoughtful notes to help everyone enjoy our celebration.",
    // placeholders — replace in dashboard → Page Content → Details
    images: ["/mobile-background/couples (22).webp", "/mobile-background/couples (23).webp", "/mobile-background/couples (24).webp", "/mobile-background/couples (25).webp"],
    items: [
      {
        title: "Adults-Only Celebration",
        text: "We kindly request that our wedding be an adults-only occasion. We hope this allows everyone to relax and fully enjoy the celebration with us.",
        style: "accent",
        colors: [],
      },
      {
        title: "Unplugged Ceremony",
        text: "We're having a mostly unplugged ceremony. Guests may take photos, but we kindly ask that it be kept minimal. Please avoid blocking or crowding our official photographers so they can capture the special moments. We'd love for everyone to stay present and share the moment with us. Don't worry—professional photos will be shared with you after the event. Thank you for your understanding.",
        style: "soft",
        colors: [],
      },
      {
        title: "Strictly Formal",
        text: "Kindly follow our suggested attire and color palette above to match our wedding theme.\n\nStrictly no casual clothes, shoes, or white-colored attire.",
        style: "accent",
        colors: ["#9A52A6", "#DF6B90", "#F8C353", "#E76A32", "#ABC3DB", "#988C38"],
      },
      {
        title: "Arrival",
        text: "To ensure everything runs smoothly, please arrive at {guestsTime}. This will give you enough time to find your seat, settle in comfortably, and fully enjoy the beautiful ceremony before it begins at {ceremonyTime}. We truly appreciate your punctuality and look forward to celebrating this special moment with you.",
        style: "soft",
        colors: [],
      },
    ],
  },
}
