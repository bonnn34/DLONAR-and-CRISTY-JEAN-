"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Image, { getImageProps } from "next/image"
import { AnimatePresence, motion, type PanInfo } from "motion/react"
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react"

/**
 * Full-screen photo viewer for the Gallery.
 * Rendered into <body> (a portal) so nothing on the page — navbar, floating pill — can sit above it.
 * Swipe or use the arrows / keyboard; double-tap (or double-click) to zoom.
 */

export interface LightboxItem {
  image: string
  text?: string
}

const pad = (n: number) => String(n).padStart(2, "0")

export function GalleryLightbox({
  items,
  index,
  onIndex,
  onClose,
  numberFont,
}: {
  items: LightboxItem[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  /** font class for the ghost counter */
  numberFont: string
}) {
  const count = items.length
  const [dir, setDir] = useState<1 | -1>(1)
  const [zoomed, setZoomed] = useState(false)
  const lastTap = useRef(0)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  /** photos that finished loading — a spinner shows until the open one is ready */
  const [loaded, setLoaded] = useState<Record<string, boolean>>({})

  const go = useCallback(
    (step: 1 | -1) => {
      if (count < 2) return
      setDir(step)
      setZoomed(false)
      onIndex((index + step + count) % count)
    },
    [count, index, onIndex],
  )
  const jump = (i: number) => {
    if (i === index) return
    setDir(i > index ? 1 : -1)
    setZoomed(false)
    onIndex(i)
  }

  // keyboard + no page scroll behind the viewer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
      if (e.key === "Escape") onClose()
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
    }
  }, [go, onClose])

  // keep the active thumbnail in view
  useEffect(() => {
    const el = thumbsRef.current?.children[index] as HTMLElement | undefined
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
  }, [index])

  // preload the next/previous photo in the same resized version the viewer shows
  // (not the full original file), so swiping is instant without downloading extra megabytes
  useEffect(() => {
    if (count < 2) return
    for (const step of [1, -1]) {
      const src = items[(index + step + count) % count]?.image
      if (!src) continue
      const { props } = getImageProps({ src, alt: "", fill: true, sizes: "100vw" })
      const img = new window.Image()
      img.sizes = "100vw"
      if (props.srcSet) img.srcset = props.srcSet
      img.src = props.src
    }
  }, [index, count, items])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (zoomed) return
    if (info.offset.x < -70 || info.velocity.x < -450) go(1)
    else if (info.offset.x > 70 || info.velocity.x > 450) go(-1)
  }

  const onTap = () => {
    const now = Date.now()
    if (now - lastTap.current < 280) setZoomed((z) => !z)
    lastTap.current = now
  }

  if (!mounted) return null
  const item = items[index]

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col bg-[#0d0b09]/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* Top: ghost counter + close */}
      <div className="relative z-20 flex shrink-0 items-start justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
        <p className={`${numberFont} select-none leading-none text-white`} aria-live="polite">
          <span className="text-[2.6rem] font-light tracking-wider text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.55)] sm:text-[3.4rem]">
            {pad(index + 1)}
          </span>
          <span className="ml-1.5 align-top text-xs tracking-[0.3em] text-white/45 sm:text-sm">/ {pad(count)}</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/20 active:scale-95 sm:h-12 sm:w-12"
          aria-label="Close"
        >
          <X className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      </div>

      {/* Photo */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 sm:px-20" onClick={onClose}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={index}
            custom={dir}
            className="relative flex h-full w-full items-center justify-center"
            variants={{
              enter: (d: number) => ({ x: d * 80, opacity: 0, scale: 0.97 }),
              center: { x: 0, opacity: 1, scale: 1 },
              exit: (d: number) => ({ x: d * -80, opacity: 0, scale: 0.97 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            drag={zoomed ? true : "x"}
            dragConstraints={zoomed ? undefined : { left: 0, right: 0 }}
            dragElastic={zoomed ? 0.2 : 0.6}
            onDragEnd={onDragEnd}
          >
            <motion.div
              className="relative h-full max-h-[78dvh] w-full"
              animate={{ scale: zoomed ? 2 : 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => {
                e.stopPropagation()
                onTap()
              }}
              onDoubleClick={() => setZoomed((z) => !z)}
              style={{ cursor: zoomed ? "zoom-out" : "zoom-in" }}
            >
              {!loaded[item.image] && (
                <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
                  <Loader2 className="h-7 w-7 animate-spin text-white/50" />
                </span>
              )}
              <Image
                src={item.image}
                alt={item.text?.trim() || `Photo ${index + 1}`}
                fill
                sizes="100vw"
                priority
                draggable={false}
                onLoad={() => setLoaded((l) => ({ ...l, [item.image]: true }))}
                className={`select-none object-contain transition-opacity duration-300 ${loaded[item.image] ? "opacity-100" : "opacity-0"}`}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Arrows at the sides: faint icons on phones (swipe is the main way), round buttons on larger screens */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                go(-1)
              }}
              className="absolute left-1 top-1/2 z-10 flex h-10 w-8 -translate-y-1/2 items-center justify-center text-white/45 transition active:text-white sm:left-4 sm:h-14 sm:w-14 sm:rounded-full sm:bg-white/10 sm:text-white sm:ring-1 sm:ring-white/25 sm:backdrop-blur-md sm:hover:bg-white/20"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] sm:h-7 sm:w-7" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                go(1)
              }}
              className="absolute right-1 top-1/2 z-10 flex h-10 w-8 -translate-y-1/2 items-center justify-center text-white/45 transition active:text-white sm:right-4 sm:h-14 sm:w-14 sm:rounded-full sm:bg-white/10 sm:text-white sm:ring-1 sm:ring-white/25 sm:backdrop-blur-md sm:hover:bg-white/20"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] sm:h-7 sm:w-7" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>

      {/* Bottom: big buttons on phones + thumbnails */}
      <div className="relative z-20 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {count > 1 && (
          <div
            ref={thumbsRef}
            className="mx-auto flex max-w-3xl gap-1.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((t, i) => (
              <button
                key={t.image + i}
                type="button"
                onClick={() => jump(i)}
                className={`relative h-12 w-9 shrink-0 overflow-hidden rounded-sm transition sm:h-14 sm:w-11 ${
                  i === index ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-80"
                }`}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === index}
              >
                <Image src={t.image} alt="" fill sizes="44px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
        {item.text?.trim() && (
          <p className="mx-auto mb-1 max-w-xl px-6 text-center font-goudy-italic text-sm leading-snug text-white/85">{item.text.trim()}</p>
        )}
        <p className="mt-1 text-center text-[11px] tracking-wide text-white/40">Swipe · double-tap to zoom</p>
      </div>
    </motion.div>,
    document.body,
  )
}
