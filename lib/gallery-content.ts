/**
 * Gallery section + full gallery page — edit in dashboard → Page Content → Gallery.
 * The photos below are placeholders from public/mobile-background; replace them with
 * Upload or "Choose photo" on each photo.
 */

export interface GalleryPhoto {
  image: string
  /** Optional caption, shown in the photo viewer */
  caption: string
}

export interface GalleryContent {
  title: string
  subtitle: string
  description: string
  /** Photos in the Gallery section (in order). Also shown first on the full gallery page. */
  photos: GalleryPhoto[]
  /** Full gallery page ("View Full Gallery") */
  fullGallery: {
    show: boolean
    buttonLabel: string
    /** Also list every photo from the site's photo folders after the photos above */
    includeSitePhotos: boolean
  }
}

const photo = (n: number): GalleryPhoto => ({ image: `/mobile-background/couples (${n}).webp`, caption: "" })

export const DEFAULT_GALLERY: GalleryContent = {
  title: "Gallery",
  subtitle: "our favorite moments",
  description:
    "From our first chapter to this beautiful season of commitment — every moment has been a testament to love, faith, and grace.",
  photos: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(photo),
  fullGallery: {
    show: true,
    buttonLabel: "View Full Gallery",
    includeSitePhotos: true,
  },
}

/** Saved gallery content with every field filled (older saves may miss some). */
export function normalizeGallery(value: unknown): GalleryContent {
  const v = (value && typeof value === "object" ? value : {}) as Partial<GalleryContent>
  const photos = Array.isArray(v.photos)
    ? v.photos
        .map((p) => (typeof p === "string" ? { image: p, caption: "" } : { image: String(p?.image ?? ""), caption: String(p?.caption ?? "") }))
        .filter((p) => p.image.trim())
    : DEFAULT_GALLERY.photos
  return {
    title: typeof v.title === "string" ? v.title : DEFAULT_GALLERY.title,
    subtitle: typeof v.subtitle === "string" ? v.subtitle : DEFAULT_GALLERY.subtitle,
    description: typeof v.description === "string" ? v.description : DEFAULT_GALLERY.description,
    photos,
    fullGallery: { ...DEFAULT_GALLERY.fullGallery, ...(v.fullGallery ?? {}) },
  }
}
