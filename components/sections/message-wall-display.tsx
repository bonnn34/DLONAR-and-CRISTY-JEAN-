"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { ChevronLeft, ChevronRight, Hand } from "lucide-react"
import { cinzel, ct, palette } from "@/components/sections/snap-share-ui"
import { useSiteConfig } from "@/hooks/use-site-config"

interface Message {
  timestamp: string
  name: string
  message: string
}

interface MessageWallDisplayProps {
  /** Newest first */
  messages: Message[]
  loading: boolean
}

const AUTOPLAY_MS = 7000
const SWIPE_THRESHOLD = 70
/** Cards drawn behind the front one */
const STACK_DEPTH = 2

const cardStyle = {
  background: "linear-gradient(165deg, #fffdf9 0%, var(--color-welcome-bg) 100%)",
  border: "1px solid color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
} as const

/** Plain motif colour for the avatar (no gradient) */
const AVATAR_BG = "var(--color-motif-deep)"

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "♥"
  )
}

function relativeTime(timestamp: string) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ""
  const minutes = Math.round((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

/** Starting size by length: short notes read big, long ones start smaller. */
function startSize(length: number) {
  if (length <= 60) return 26
  if (length <= 120) return 22
  if (length <= 200) return 19
  if (length <= 320) return 17
  return 15.5
}
const MIN_SIZE = 11

/**
 * Note text that always fits its box (no scrolling): starts at a size based on length,
 * then shrinks until it fits. Re-fits when the card is resized (rotation, window width).
 */
function FitText({ text }: { text: string }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const box = boxRef.current
    const el = textRef.current
    if (!box || !el) return
    const fit = () => {
      let size = startSize(text.length)
      el.style.fontSize = `${size}px`
      while (size > MIN_SIZE && el.scrollHeight > box.clientHeight) {
        size -= 0.5
        el.style.fontSize = `${size}px`
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    return () => ro.disconnect()
  }, [text])

  return (
    <div ref={boxRef} className="relative mt-1 flex min-h-0 flex-1 items-center overflow-hidden">
      <p
        ref={textRef}
        className="font-goudy-italic w-full whitespace-pre-line break-words text-center italic leading-[1.5]"
        style={{ color: palette.body }}
      >
        {text}
      </p>
    </div>
  )
}

function NoteCard({ msg, isLatest, monogram }: { msg: Message; isLatest: boolean; monogram: string }) {
  return (
    <article className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl px-6 pb-5 pt-6 shadow-[0_18px_40px_rgba(0,0,0,0.16)] sm:px-8 sm:pb-6 sm:pt-7" style={cardStyle}>
      {/* ghost monogram watermark */}
      {monogram && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2"
          style={{
            backgroundColor: "var(--color-motif-deep)",
            opacity: 0.07,
            WebkitMask: `url("${monogram.replace(/"/g, "%22")}") center / contain no-repeat`,
            mask: `url("${monogram.replace(/"/g, "%22")}") center / contain no-repeat`,
          }}
        />
      )}
      {/* fine inner frame, like a printed card */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-2 rounded-xl border sm:inset-2.5"
        style={{ borderColor: "color-mix(in srgb, var(--color-motif-deep) 16%, transparent)" }}
      />
      {isLatest && (
        <span
          className={`${cinzel.className} absolute right-5 top-5 rounded-full border px-2.5 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.16em]`}
          style={{ color: palette.accent, borderColor: "color-mix(in srgb, var(--color-welcome-green) 45%, transparent)", background: "color-mix(in srgb, white 70%, transparent)" }}
        >
          Latest
        </span>
      )}

      <span className="font-goudy-italic relative block select-none text-5xl leading-[0.6] sm:text-6xl" style={{ color: palette.accent, opacity: 0.45 }} aria-hidden>
        &ldquo;
      </span>
      <FitText text={msg.message} />

      <div className="relative mt-4 flex shrink-0 items-center gap-3 border-t pt-3.5" style={{ borderColor: "color-mix(in srgb, var(--color-motif-deep) 12%, transparent)" }}>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm ring-2 ring-white"
          style={{ background: AVATAR_BG }}
        >
          <span className={`${cinzel.className} text-xs font-semibold`}>{initials(msg.name)}</span>
        </div>
        <div className="min-w-0">
          <p className={`${cinzel.className} truncate text-sm font-semibold tracking-[0.04em]`} style={{ color: palette.heading }}>
            {msg.name || "A loved one"}
          </p>
          <p className={`${ct.label} opacity-80`} style={{ color: palette.label }}>
            {relativeTime(msg.timestamp)}
          </p>
        </div>
      </div>
    </article>
  )
}

export default function MessageWallDisplay({ messages, loading }: MessageWallDisplayProps) {
  const monogram = useSiteConfig().couple.monogram
  const [index, setIndex] = useState(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  /** Card flying off after "next"; starts from wherever it was dropped */
  const [leaving, setLeaving] = useState<{ key: number; fromX: number; id: number; dir: "left" | "right" } | null>(null)
  /** (kept for older animation code paths; notes only move forward now) */
  const [entering, setEntering] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const startX = useRef<number | null>(null)
  const dragXRef = useRef(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const count = messages.length

  // New list (e.g. after sending a note) → jump back to the latest
  useEffect(() => setIndex(0), [messages])

  /** Always forward to the next note; the front card flies off the way it was flung (or the arrow pressed). */
  const go = useCallback(
    (flyTo: "left" | "right" = "left", fromX = 0) => {
      if (count < 2) return
      setLeaving({ key: index, fromX, id: Date.now(), dir: flyTo })
      setEntering(null)
      setIndex((i) => (i + 1) % count)
    },
    [count, index],
  )

  // Animations are one-shot: clear them so a later re-render can't replay them
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => setLeaving(null), 500)
    return () => clearTimeout(t)
  }, [leaving])
  useEffect(() => {
    if (entering === null) return
    const t = setTimeout(() => setEntering(null), 500)
    return () => clearTimeout(t)
  }, [entering])

  // Only auto-advance while visible on screen
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [count])

  useEffect(() => {
    if (count < 2 || paused || dragging || !inView) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = setTimeout(() => go("left"), AUTOPLAY_MS)
    return () => clearTimeout(t)
  }, [count, paused, dragging, inView, index, go])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (count < 2 || e.button !== 0) return
    if (e.pointerType === "mouse") e.preventDefault() // no text selection / native drag ghost
    startX.current = e.clientX
    dragXRef.current = 0
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return
    const dx = e.clientX - startX.current
    if (!dragging && Math.abs(dx) < 6) return // a tap isn't a drag
    if (!dragging) setDragging(true)
    dragXRef.current = dx
    setDragX(dx)
  }
  const endDrag = () => {
    if (startX.current === null) return
    startX.current = null
    const dx = dragXRef.current
    dragXRef.current = 0
    setDragging(false)
    setDragX(0)
    if (dx <= -SWIPE_THRESHOLD) go("left", dx)
    else if (dx >= SWIPE_THRESHOLD) go("right", dx)
  }

  if (loading && count === 0) {
    return (
      <div className="mx-auto h-[340px] w-full max-w-md animate-pulse rounded-2xl sm:h-[360px]" style={{ background: "color-mix(in srgb, white 35%, transparent)" }} />
    )
  }

  if (count === 0) {
    return (
      <div className="mx-auto w-full max-w-md rounded-2xl border border-dashed border-white/50 px-6 py-12 text-center">
        <p className={`${cinzel.className} text-sm font-semibold uppercase tracking-[0.16em] text-white`}>No notes yet</p>
        <p className={`font-goudy-italic mt-2 ${ct.body} text-white/85`}>Be the first to leave a note for the happy couple.</p>
      </div>
    )
  }

  const stack = Array.from({ length: Math.min(STACK_DEPTH + 1, count) }, (_, depth) => ({
    depth,
    key: (index + depth) % count,
  }))

  return (
    <div
      ref={rootRef}
      className="mx-auto w-full max-w-md select-none [overscroll-behavior-x:contain]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go("right")
        if (e.key === "ArrowLeft") go("left")
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Love notes from guests"
    >
      <style>{`
        @keyframes note-fly-left {
          from { transform: translateX(var(--from-x, 0px)) rotate(var(--from-rot, 0deg)) }
          to { transform: translateX(-140%) rotate(-16deg); opacity: 0 }
        }
        @keyframes note-fly-right {
          from { transform: translateX(var(--from-x, 0px)) rotate(var(--from-rot, 0deg)) }
          to { transform: translateX(140%) rotate(16deg); opacity: 0 }
        }
        @keyframes note-enter { from { transform: translateX(-40%) rotate(-6deg); opacity: 0 } }
        @media (prefers-reduced-motion: reduce) { .note-card { transition: none !important; animation: none !important } }
      `}</style>

      {/* Deck — every card sits in the same grid cell, so the deck takes the front card's height */}
      <div className="relative grid h-[340px] pb-5 pt-1 sm:h-[360px]" aria-live="polite">
        {[...stack].reverse().map(({ depth, key }) => {
          const front = depth === 0
          const transform = front
            ? `translateX(${dragX}px) rotate(${dragX / 18}deg) scale(${dragging ? 1.02 : 1})`
            : `translateY(${depth * 14}px) scale(${1 - depth * 0.05}) rotate(${depth % 2 ? 2.5 : -2.5}deg)`
          return (
            <div
              key={key}
              className={`note-card h-full min-h-0 [grid-area:1/1] ${front ? (dragging ? "cursor-grabbing" : "cursor-grab") + " touch-pan-y" : "pointer-events-none"}`}
              style={{
                transform,
                opacity: front ? 1 - Math.min(Math.abs(dragX) / 500, 0.3) : 1 - depth * 0.22,
                zIndex: 10 - depth,
                transition: dragging && front ? "none" : "transform .5s cubic-bezier(.22,1,.36,1), opacity .5s",
                animation: front && key === entering ? "note-enter .45s cubic-bezier(.22,1,.36,1)" : undefined,
              }}
              onPointerDown={front ? onPointerDown : undefined}
              onPointerMove={front ? onPointerMove : undefined}
              onPointerUp={front ? endDrag : undefined}
              onPointerCancel={front ? endDrag : undefined}
              aria-hidden={!front}
            >
              <NoteCard msg={messages[key]} isLatest={key === 0} monogram={monogram} />
            </div>
          )
        })}

        {leaving && !stack.some((c) => c.key === leaving.key) && (
          <div
            key={`leaving-${leaving.id}`}
            className="note-card pointer-events-none h-full min-h-0 [grid-area:1/1]"
            style={{
              zIndex: 20,
              ["--from-x" as string]: `${leaving.fromX}px`,
              ["--from-rot" as string]: `${leaving.fromX / 18}deg`,
              animation: `note-fly-${leaving.dir} .45s cubic-bezier(.4,0,.8,.4) forwards`,
            }}
            aria-hidden
          >
            <NoteCard msg={messages[leaving.key]} isLatest={leaving.key === 0} monogram={monogram} />
          </div>
        )}
      </div>

      {count > 1 && (
        <div className="mt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go("left")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/30"
            aria-label="Next note"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span className={`${cinzel.className} text-xs font-semibold tracking-[0.2em] text-white`}>
              {String(index + 1).padStart(2, "0")} <span className="text-white/60">/ {String(count).padStart(2, "0")}</span>
            </span>
            <div className="h-0.5 w-full max-w-[10rem] overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white transition-[width] duration-500" style={{ width: `${((index + 1) / count) * 100}%` }} />
            </div>
            <span className={`${ct.label} flex items-center gap-1 text-white/70`}>
              <Hand className="h-3 w-3" /> Swipe either way for the next note
            </span>
          </div>

          <button
            type="button"
            onClick={() => go("right")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/30"
            aria-label="Next note"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  )
}
