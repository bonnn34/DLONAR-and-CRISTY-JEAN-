"use client"

import { useEffect, useRef, useState } from "react"
import Image, { getImageProps } from "next/image"
import { AnimatePresence, motion } from "motion/react"
import { X } from "lucide-react"
import { Cormorant_Garamond } from "next/font/google"

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] })

export interface NavLink {
  href: string
  label: string
}

const INK = "var(--color-welcome-navy)"
const ACCENT = "var(--color-welcome-green)"
const MUTED = "color-mix(in srgb, var(--color-welcome-navy) 78%, transparent)"
const HAIRLINE = "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)"
const BG = "var(--color-welcome-bg)"

/** Bundled monogram used if the saved one (e.g. an uploaded Google image) fails to load. */
const FALLBACK_MONOGRAM = "/monogram/dlonar-cristy.svg"

/**
 * Monogram through next/image (served from our own domain, so hosts that block direct
 * browser hot-linking still work), falling back to the bundled file on error.
 * Parent must be `relative` with a size.
 */
export function MonogramImage({
  src,
  alt = "",
  sizes,
  className = "object-contain",
  style,
  tint,
}: {
  src: string
  alt?: string
  sizes: string
  className?: string
  style?: React.CSSProperties
  /**
   * Recolour the monogram (any CSS colour, e.g. "var(--color-welcome-green)"): its shape is used
   * as a mask filled with this colour, so it follows the motif / theme colours.
   */
  tint?: string
}) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  const url = failed || !src ? FALLBACK_MONOGRAM : src
  const onError = () => !failed && setFailed(true)

  if (!tint) {
    return <Image src={url} alt={alt} fill sizes={sizes} className={className} style={style} onError={onError} />
  }

  // Same-origin optimized URL (/_next/image?…): masks from other sites (e.g. Google) are blocked by the browser
  const { props } = getImageProps({ src: url, alt, fill: true, sizes })
  const mask = `url("${props.src.replace(/"/g, "%22")}") center / contain no-repeat`
  return (
    <>
      {/* invisible copy: loads the same file so a broken monogram falls back to the bundled one */}
      <Image src={url} alt={alt} fill sizes={sizes} className="pointer-events-none opacity-0" onError={onError} />
      <span
        aria-hidden
        className="absolute inset-0"
        style={{ background: tint, WebkitMask: mask, mask, ...style }}
      />
    </>
  )
}

/**
 * Menu sheet: photo on top, couple + date, then a compact numbered two-column list.
 * Full screen on phones, a side sheet on larger screens.
 */
export function NavMenu({
  open,
  onClose,
  onNavigate,
  links,
  active,
  image,
  imagePosition = "center",
  monogram,
  names,
  date,
  venue,
  time,
  footerDate = date,
}: {
  open: boolean
  onClose: () => void
  /** Called with the link's href instead of jumping straight there (smooth transition) */
  onNavigate?: (href: string) => void
  links: NavLink[]
  active: string
  image: string
  /** CSS object-position Y value: top / 35% / center / bottom */
  imagePosition?: string
  monogram: string
  names: string
  date: string
  venue: string
  time: string
  /** Date in the bottom line (defaults to `date`) */
  footerDate?: string
}) {
  const closeRef = useRef<HTMLButtonElement>(null)

  // Escape closes; lock page scroll while open; focus the close button
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={`${cormorant.className} fixed inset-y-0 right-0 z-[61] flex h-[100dvh] w-full flex-col overflow-y-auto overflow-x-hidden overscroll-contain shadow-2xl [scrollbar-width:none] sm:w-[26rem] [&::-webkit-scrollbar]:hidden`}
            style={{ background: BG }}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Photo — fades itself out (mask), so there's no hard edge under it */}
            <div className="relative shrink-0">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt=""
                  className="block h-[25dvh] max-h-56 min-h-32 w-full object-cover"
                  style={{
                    objectPosition: `center ${/^(top|center|bottom|\d{1,3}%)$/.test(imagePosition) ? imagePosition : "center"}`,
                    maskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
                  }}
                />
              ) : (
                <div className="h-16" />
              )}
              {image && <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/35 to-transparent" />}
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                  image ? "text-white hover:bg-white/15 focus-visible:ring-white/70" : "hover:bg-black/5"
                }`}
                style={image ? undefined : { color: INK }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Couple — monogram in a framed circle overlapping the photo */}
            <div className="relative -mt-11 shrink-0 px-6 text-center">
              {monogram && (
                <span
                  className="relative mx-auto flex h-[5.25rem] w-[5.25rem] items-center justify-center rounded-full"
                  style={{ background: BG, boxShadow: `0 0 0 1px ${HAIRLINE}, 0 8px 22px rgba(0,0,0,0.14)` }}
                >
                  {/* inner hairline ring */}
                  <span className="absolute inset-[5px] rounded-full border" style={{ borderColor: "color-mix(in srgb, var(--color-welcome-green) 45%, transparent)" }} aria-hidden />
                  <span className="relative block h-[3.25rem] w-[3.25rem]">
                    <MonogramImage src={monogram} sizes="52px" tint={ACCENT} />
                  </span>
                </span>
              )}
              {date && (
                <p className="mt-2 text-[0.95rem] font-medium italic tracking-[0.12em]" style={{ color: ACCENT }}>
                  {date}
                </p>
              )}
              {names && (
                <p className="mt-0.5 text-[0.7rem] font-medium uppercase tracking-[0.2em]" style={{ color: MUTED }}>
                  The wedding of {names}
                </p>
              )}
              <div className="mx-auto mt-2.5 flex items-center justify-center gap-1.5" aria-hidden>
                <span className="h-px w-8" style={{ background: `linear-gradient(to right, transparent, ${HAIRLINE})` }} />
                <span className="h-1 w-1 rotate-45" style={{ background: ACCENT, opacity: 0.6 }} />
                <span className="h-px w-8" style={{ background: `linear-gradient(to left, transparent, ${HAIRLINE})` }} />
              </div>
            </div>

            {/* Links */}
            <nav aria-label="Sections" className="min-h-0 flex-1 px-5 pt-2 pb-1">
              <ol className="grid grid-cols-2 gap-x-4">
                {links.map((l, i) => {
                  const isActive = active === l.href
                  return (
                    <motion.li
                      key={l.href}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.025, duration: 0.3 }}
                      className="border-b"
                      style={{ borderColor: HAIRLINE }}
                    >
                      <a
                        href={l.href}
                        onClick={(e) => {
                          if (onNavigate) {
                            e.preventDefault()
                            onNavigate(l.href)
                          } else onClose()
                        }}
                        aria-current={isActive ? "true" : undefined}
                        className="group flex min-w-0 items-center gap-2.5 py-[clamp(0.3rem,1dvh,0.55rem)]"
                      >
                        <span
                          className="flex h-[1.35rem] w-[1.35rem] shrink-0 items-center justify-center rounded-full border text-[0.62rem] font-semibold tabular-nums transition-colors"
                          style={
                            isActive
                              ? { background: ACCENT, borderColor: ACCENT, color: BG }
                              : { borderColor: "color-mix(in srgb, var(--color-welcome-green) 40%, transparent)", color: ACCENT }
                          }
                        >
                          {i + 1}
                        </span>
                        <span
                          className="truncate text-[1.12rem] leading-tight transition-colors group-hover:opacity-70 sm:text-[1.2rem]"
                          style={{ color: isActive ? ACCENT : INK, fontWeight: isActive ? 700 : 600 }}
                        >
                          {l.label}
                        </span>
                      </a>
                    </motion.li>
                  )
                })}
              </ol>
            </nav>

            {/* Venue + time */}
            {(venue || footerDate || time) && (
              <div className="shrink-0 px-6 pt-2 pb-[max(0.875rem,env(safe-area-inset-bottom))] text-center text-[0.82rem] font-medium italic leading-snug" style={{ color: MUTED }}>
                {venue && <p>{venue}</p>}
                {(footerDate || time) && <p>{[footerDate, time].filter(Boolean).join(" · ")}</p>}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
