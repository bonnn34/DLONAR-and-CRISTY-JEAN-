/**
 * Order and visibility of the invitation page's middle sections.
 * The loading screen, hero and footer are fixed and not part of this list.
 */

export const PAGE_SECTIONS = [
  { id: "welcome", label: "Welcome" },
  { id: "couple-video", label: "Couple Video" },
  { id: "love-story", label: "Love Story" },
  { id: "countdown", label: "Countdown" },
  { id: "gallery", label: "Gallery" },
  { id: "messages", label: "Messages" },
  { id: "details", label: "Details" },
  { id: "wedding-timeline", label: "Wedding Timeline" },
  { id: "entourage", label: "Entourage" },
  { id: "guest-list", label: "Guest List / RSVP" },
  { id: "book-of-guests", label: "Book of Guests" },
  { id: "wedding-playlist", label: "Wedding Playlist" },
  { id: "faq", label: "FAQ" },
  // off until switched on in the dashboard (it wasn't on the invitation before)
  { id: "accommodation", label: "Accommodation", defaultHidden: true },
  { id: "registry", label: "Registry" },
  { id: "snap-share", label: "Snap & Share" },
  { id: "guest-photos", label: "Guest Gallery (shared photos)" },
  { id: "prewedding-film", label: "Prewedding Film" },
] as const

export type PageSectionId = (typeof PAGE_SECTIONS)[number]["id"]

export interface SectionLayoutItem {
  id: PageSectionId
  hidden: boolean
}

const SECTION_IDS = new Set<string>(PAGE_SECTIONS.map((s) => s.id))

const isHiddenByDefault = (s: (typeof PAGE_SECTIONS)[number]) => "defaultHidden" in s && s.defaultHidden === true

export const DEFAULT_SECTION_LAYOUT: SectionLayoutItem[] = PAGE_SECTIONS.map((s) => ({
  id: s.id,
  hidden: isHiddenByDefault(s),
}))

export function getSectionLabel(id: PageSectionId): string {
  return PAGE_SECTIONS.find((s) => s.id === id)?.label ?? id
}

/**
 * Turns any saved value into a complete layout: unknown or duplicate ids are dropped,
 * and sections missing from the saved list (e.g. newly added ones) are appended (visible unless `defaultHidden`).
 */
export function normalizeSectionLayout(raw: unknown): SectionLayoutItem[] {
  const seen = new Set<string>()
  const result: SectionLayoutItem[] = []

  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (!entry || typeof entry !== "object") continue
      const id = String((entry as { id?: unknown }).id ?? "")
      if (!SECTION_IDS.has(id) || seen.has(id)) continue
      seen.add(id)
      result.push({ id: id as PageSectionId, hidden: (entry as { hidden?: unknown }).hidden === true })
    }
  }

  for (const s of PAGE_SECTIONS) {
    if (!seen.has(s.id)) result.push({ id: s.id, hidden: isHiddenByDefault(s) })
  }
  return result
}
