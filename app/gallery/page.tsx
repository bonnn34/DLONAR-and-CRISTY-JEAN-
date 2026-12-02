import MasonryGallery from "@/components/masonry-gallery"
import { getCachedSiteConfig } from "@/lib/site-config"
import { cornerImages } from "@/lib/decorations"
import { normalizeGallery } from "@/lib/gallery-content"
// Written by `pnpm images:webp` — bundled at build time (the photo files themselves aren't on the server)
import library from "@/public/images/library.json"
import localFont from "next/font/local"
import { Cinzel } from "next/font/google"
import { Camera } from "lucide-react"

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
})

const theSeasons = localFont({
  src: "../../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

const aboveTheBeyond = localFont({
  src: "../../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

const CORNER_DECO_CLASS =
  "block h-auto w-auto max-w-[120px] sm:max-w-[180px] md:max-w-[260px] lg:max-w-[320px] xl:max-w-[380px]"

// Static, refreshed every 5 minutes (and when the dashboard saves) so Page Content → Gallery changes show up
export const revalidate = 300

type Lib = { mobile: string[]; desktop: string[]; sizes?: Record<string, [number, number]> }

/** Same photo whether written "/a (1).webp" or "/a%20(1).webp" */
const sameKey = (src: string) => {
  try {
    return decodeURI(src)
  } catch {
    return src
  }
}

/** Photos for the page: the couple's gallery photos first, then (optionally) every site photo not already shown. */
function galleryPageImages(photos: string[], includeSitePhotos: boolean) {
  const lib = library as unknown as Lib
  const seen = new Set<string>()
  const list: string[] = []
  for (const src of [...photos, ...(includeSitePhotos ? [...lib.mobile, ...lib.desktop] : [])]) {
    const key = sameKey(src)
    if (!src.trim() || seen.has(key)) continue
    seen.add(key)
    list.push(src)
  }
  return list.map((src) => {
    const known = lib.sizes?.[sameKey(src)]
    // unknown size (uploaded photo): assume portrait, like most phone photos
    const [width, height] = known ?? [1080, 1350]
    const portrait = height >= width
    return {
      src,
      category: portrait ? ("mobile" as const) : ("desktop" as const),
      width,
      height,
      orientation: portrait ? ("portrait" as const) : ("landscape" as const),
    }
  })
}

function GalleryCoupleLabel({ groom, bride }: { groom: string; bride: string }) {
  const lineStyle = {
    background:
      "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
  }

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
      <span className="h-px w-5 sm:w-7 md:w-9" style={lineStyle} aria-hidden />
      <p
        className={`${cinzel.className} shrink-0 py-0.5 text-[0.525rem] font-semibold uppercase leading-normal tracking-[0.34em] min-[400px]:text-[0.55rem] min-[400px]:tracking-[0.38em] sm:text-[0.575rem] sm:tracking-[0.44em]`}
        style={{ color: "var(--color-welcome-navy)" }}
      >
        With {groom}
        <span
          className={`${aboveTheBeyond.className} mx-1.5 inline-block normal-case tracking-normal sm:mx-2`}
          style={{
            fontSize: "1.35em",
            color: "var(--color-welcome-green)",
            verticalAlign: "middle",
          }}
          aria-hidden
        >
          &
        </span>
        {bride}
      </p>
      <span
        className="h-px w-5 sm:w-7 md:w-9"
        style={{
          background:
            "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
        }}
        aria-hidden
      />
    </div>
  )
}

function GalleryTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <h1
      className="relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": "clamp(2.15rem, 11vw, 4.5rem)",
          "--script-size": "clamp(1.1rem, 4.5vw, 2.25rem)",
          "--script-overlap": "clamp(-0.65rem, -2.8vw, -1.5rem)",
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.15em] md:tracking-[0.18em]`}
        style={{
          fontSize: "var(--title-size)",
          color: "var(--color-welcome-navy)",
        }}
      >
        {title}
      </span>
      {subtitle && (
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} relative z-10 mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9]`}
        style={{
          marginTop: "var(--script-overlap)",
          fontSize: "var(--script-size)",
          color: "var(--color-welcome-green)",
          textShadow:
            "0 1px 0 color-mix(in srgb, var(--color-welcome-bg) 95%, white), 0 0 10px color-mix(in srgb, var(--color-welcome-bg) 65%, white)",
        }}
      >
        {subtitle}
      </span>
      )}
      {subtitle && <span className="sr-only">{subtitle}</span>}
    </h1>
  )
}

export default async function GalleryPage() {
  const siteConfig = await getCachedSiteConfig()
  const corners = cornerImages(siteConfig.decorations)
  const gallery = normalizeGallery(siteConfig.gallery)
  const images = galleryPageImages(
    gallery.photos.map((p) => p.image),
    gallery.fullGallery.includeSitePhotos,
  )

  return (
    <main
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative min-h-screen overflow-hidden`}
      style={{ background: "var(--color-welcome-bg)" }}
    >
      <div className="pointer-events-none absolute left-0 top-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topLeft && <img loading="lazy" decoding="async"
          src={corners.topLeft}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topRight && <img loading="lazy" decoding="async"
          src={corners.topRight}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomLeft && <img loading="lazy" decoding="async"
          src={corners.bottomLeft}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute bottom-0 right-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomRight && <img loading="lazy" decoding="async"
          src={corners.bottomRight}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>

      <section className="relative z-20 mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="mb-6 px-3 text-center sm:mb-8 sm:px-4 md:mb-10">
          <GalleryCoupleLabel
            groom={siteConfig.couple.groomNickname}
            bride={siteConfig.couple.brideNickname}
          />
          <div className="my-4 sm:my-5 md:my-6">
            <GalleryTitle title={gallery.title} subtitle={gallery.subtitle} />
          </div>
          {gallery.description && (
          <p
            className="font-goudy-italic mx-auto max-w-2xl px-2 text-[0.75rem] leading-[1.62] sm:text-[0.8125rem] sm:leading-[1.65] md:text-[0.84375rem]"
            style={{ color: "var(--color-welcome-text)" }}
          >
            {gallery.description}
          </p>
          )}

          <div className="flex items-center justify-center gap-2 pt-3 sm:pt-4">
            <span
              className="h-px w-8 sm:w-12 md:w-16"
              style={{
                background:
                  "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 38%, transparent))",
              }}
            />
            <Camera
              className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              style={{ color: "var(--color-welcome-green)" }}
              aria-hidden
            />
            <span
              className="h-px w-8 sm:w-12 md:w-16"
              style={{
                background:
                  "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-welcome-navy) 38%, transparent))",
              }}
            />
          </div>
        </div>

        {images.length > 0 ? (
          <MasonryGallery images={images} />
        ) : (
          <p className="font-goudy-italic py-16 text-center text-sm" style={{ color: "var(--color-welcome-text)" }}>
            Photos are coming soon.
          </p>
        )}
      </section>
    </main>
  )
}
