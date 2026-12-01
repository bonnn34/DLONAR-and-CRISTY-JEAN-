"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import Link from "next/link"
import Image from "next/image"
import localFont from "next/font/local"
import { Camera } from "lucide-react"
import { GalleryLightbox } from "@/components/sections/gallery-lightbox"
import { Cinzel } from "next/font/google"
import { Section } from "@/components/section"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useCornerDecorations } from "@/hooks/use-corner-decorations"
import { sectionType, welcomeTitleSize } from "@/lib/section-typography"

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
  "block h-auto w-auto max-w-[200px] sm:max-w-[240px] md:max-w-[280px] lg:max-w-[320px] xl:max-w-[380px]"

function GalleryCoupleLabel({ groom, bride }: { groom: string; bride: string }) {
  const lineStyle = {
    background:
      "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
  }

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mt-8 sm:mt-10 md:mt-12">
      <span className="h-px w-5 sm:w-7 md:w-9" style={lineStyle} aria-hidden />
      <p
        className={`${cinzel.className} ${sectionType.label} shrink-0 py-0.5 font-semibold uppercase leading-normal tracking-[0.34em] min-[400px]:tracking-[0.38em] sm:tracking-[0.44em]`}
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

function GalleryTitle() {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": welcomeTitleSize.main,
          "--script-size": welcomeTitleSize.script,
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em] pb-1 sm:pb-1.5`}
        style={{
          fontSize: "var(--title-size)",
          color: "var(--color-welcome-navy)",
        }}
      >
        Gallery
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
        style={{
          fontSize: "var(--script-size)",
          color: "var(--color-welcome-green)",
        }}
      >
        our favorite moments
      </span>
      <span className="sr-only">our favorite moments</span>
    </h2>
  )
}

const galleryItems = [
  { image: "/mobile-background/couples (10).webp", text: " " },
  { image: "/mobile-background/couples (11).webp", text: " " },
  { image: "/mobile-background/couples (12).webp", text: " " },
  { image: "/mobile-background/couples (13).webp", text: " " },
  { image: "/mobile-background/couples (14).webp", text: " " },
  { image: "/mobile-background/couples (15).webp", text: " " },
  { image: "/mobile-background/couples (16).webp", text: " " },
  { image: "/mobile-background/couples (17).webp", text: " " },
  { image: "/mobile-background/couples (18).webp", text: " " },
  { image: "/mobile-background/couples (19).webp", text: " " },
  { image: "/mobile-background/couples (20).webp", text: " " },

]

/** Bento grid: every so often a photo spans two rows or two columns */
function bentoSpan(i: number) {
  const k = i % 7
  if (k === 0) return "col-span-2 row-span-2"
  if (k === 3) return "row-span-2"
  if (k === 5) return "lg:col-span-2"
  return ""
}

/** Large outlined number in the corner of a photo */
function GhostNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className={`${cinzel.className} pointer-events-none absolute bottom-1.5 left-2.5 select-none text-[2.4rem] font-light leading-none tracking-wider text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.75)] sm:text-[2.8rem] lg:text-[3.2rem]`}
      style={{ textShadow: "0 2px 18px rgba(0,0,0,0.25)" }}
    >
      {String(n).padStart(2, "0")}
    </span>
  )
}

export function Gallery() {
  const siteConfig = useSiteConfig()
  const corners = useCornerDecorations()
  const brideName = siteConfig.couple.brideNickname || siteConfig.couple.bride
  const groomName = siteConfig.couple.groomNickname || siteConfig.couple.groom

  /** index of the photo open in the viewer (null = closed) */
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <div
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative w-full`}
      style={{ background: "var(--color-welcome-bg)" }}
    >
      <Section
        id="gallery"
        className="relative z-10 pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14"
      >
      {/* Corner decorations */}
      <div className="pointer-events-none absolute left-0 top-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topLeft && <img
            loading="lazy"
            decoding="async"
          src={corners.topLeft}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topRight && <img
            loading="lazy"
            decoding="async"
          src={corners.topRight}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomLeft && <img
            loading="lazy"
            decoding="async"
          src={corners.bottomLeft}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute bottom-0 right-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomRight && <img
            loading="lazy"
            decoding="async"
          src={corners.bottomRight}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>

      {/* Header */}
      <div className="relative z-20 mx-auto mb-6 max-w-5xl px-6 text-center @container/gallery sm:mb-8 sm:px-10 md:mb-10 md:px-12">
        <GalleryCoupleLabel groom={groomName} bride={brideName} />
        <div className="mt-6 mb-4 sm:mt-8 sm:mb-5 md:mt-10 md:mb-6">
          <GalleryTitle />
        </div>
        <p
          className={`font-goudy-italic mx-auto max-w-2xl px-2 ${sectionType.textRelaxed}`}
          style={{ color: "var(--color-welcome-text)" }}
        >
          From our first chapter to this beautiful season of commitment — every moment has been a
          testament to love, faith, and grace.
        </p>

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

      {/* Gallery */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 pb-2 sm:px-10 sm:pb-3 md:px-12">
        {/* Phones: a swipeable row of framed prints */}
        <div className="sm:hidden">
          <div
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[11%] pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Gallery — swipe to explore"
          >
            {galleryItems.map((item, index) => (
              <motion.button
                key={item.image + index}
                type="button"
                onClick={() => setOpenIndex(index)}
                className="group relative w-[78%] shrink-0 snap-center bg-white p-1.5 pb-1.5 shadow-[0_10px_28px_rgba(40,28,16,0.16)] active:scale-[0.98]"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.7, delay: Math.min(index, 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                aria-label={`Open photo ${index + 1}`}
              >
                <span className="relative block aspect-[3/4] overflow-hidden">
                  <Image src={item.image} alt={item.text?.trim() || `Gallery photo ${index + 1}`} fill sizes="78vw" className="object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden />
                  <GhostNumber n={index + 1} />
                </span>
              </motion.button>
            ))}
          </div>
          <p className={`font-goudy-italic mt-1 text-center tracking-wide ${sectionType.label}`} style={{ color: "var(--color-welcome-heading)" }}>
            Swipe to explore · tap to view
          </p>
        </div>

        {/* Tablets & computers: a bento grid — some photos larger, like a magazine spread */}
        <div className="hidden auto-rows-[150px] grid-cols-3 gap-3 sm:grid md:auto-rows-[170px] md:gap-4 lg:auto-rows-[190px] lg:grid-cols-4 lg:gap-5">
          {galleryItems.map((item, index) => (
            <motion.button
              key={item.image + index}
              type="button"
              onClick={() => setOpenIndex(index)}
              className={`group relative overflow-hidden rounded-[3px] bg-white p-1.5 shadow-[0_8px_24px_rgba(40,28,16,0.12)] transition-shadow duration-500 hover:shadow-[0_14px_36px_rgba(40,28,16,0.2)] ${bentoSpan(index)}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              aria-label={`Open photo ${index + 1}`}
            >
              <span className="relative block h-full w-full overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.text?.trim() || `Gallery photo ${index + 1}`}
                  fill
                  sizes="(max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
                <GhostNumber n={index + 1} />
              </span>
            </motion.button>
          ))}
        </div>

        <div className="mt-10 flex justify-center sm:mt-12 md:mt-14">
          <Link
            href="/gallery"
            className={`${cinzel.className} inline-flex items-center justify-center rounded-full border px-8 py-3 text-[0.625rem] font-semibold uppercase tracking-[0.18em] transition-all duration-300 hover:scale-[1.02] sm:text-[0.6875rem] sm:tracking-[0.22em]`}
            style={{
              backgroundColor: "var(--color-welcome-green)",
              borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
              color: "var(--color-welcome-bg)",
              boxShadow: "0 6px 20px color-mix(in srgb, var(--color-welcome-green) 35%, transparent)",
            }}
          >
            View Full Gallery
          </Link>
        </div>
      </div>

      {/* Viewer (rendered above everything, incl. the navbar) */}
      <AnimatePresence>
        {openIndex !== null && (
          <GalleryLightbox
            key="lightbox"
            items={galleryItems}
            index={openIndex}
            onIndex={setOpenIndex}
            onClose={() => setOpenIndex(null)}
            numberFont={cinzel.className}
          />
        )}
      </AnimatePresence>
      </Section>
    </div>
  )
}