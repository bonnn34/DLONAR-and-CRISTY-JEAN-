"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Camera, RefreshCw } from "lucide-react"
import { GuestPhotoLightbox } from "@/components/sections/guest-photo-lightbox"
import {
  CardText,
  ContentCard,
  GUEST_PHOTOS_EVENT,
  PrimaryButton,
  SectionHeader,
  aboveTheBeyond,
  cinzel,
  ct,
  palette,
  theSeasons,
} from "@/components/sections/snap-share-ui"

interface SharedPhoto {
  id: string
  guest: string
  created: string
}

/** Most recent photos shown on the wall (keeps the page light). */
const MAX_ON_WALL = 60
/** Each column repeats its photos until it has at least this many, so short columns still loop smoothly. */
const MIN_PER_COLUMN = 4
/** Seconds of scrolling per photo in a column. */
const SECONDS_PER_PHOTO = 9

const photoSrc = (id: string) => `/api/guest-photos/${encodeURIComponent(id)}`

function useColumnCount() {
  const [count, setCount] = useState(2)
  useEffect(() => {
    const sm = window.matchMedia("(min-width: 640px)")
    const lg = window.matchMedia("(min-width: 1024px)")
    const update = () => setCount(lg.matches ? 4 : sm.matches ? 3 : 2)
    update()
    sm.addEventListener("change", update)
    lg.addEventListener("change", update)
    return () => {
      sm.removeEventListener("change", update)
      lg.removeEventListener("change", update)
    }
  }, [])
  return count
}

const TILTS = [-3, 2, -1.5, 2.5, -2.5, 1]
const TAPES = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6"]
const JUST_SHARED_MS = 30 * 60_000

/** Thumbnail widths: ~2 columns on phones, 3 on tablets, 4 on desktop (the wall is scaled up a little). */
const THUMB_SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 40vw, 60vw"

function PhotoTile({
  photo,
  index,
  eager,
  focusable,
  onOpen,
}: {
  photo: SharedPhoto
  index: number
  eager: boolean
  focusable: boolean
  onOpen?: () => void
}) {
  const created = photo.created ? new Date(photo.created) : null
  const isNew = !!created && Date.now() - created.getTime() < JUST_SHARED_MS
  const date = created?.toLocaleDateString(undefined, { month: "short", day: "numeric" })

  return (
    <figure
      onClick={onOpen}
      onKeyDown={(e) => {
        if (onOpen && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onOpen()
        }
      }}
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen && focusable ? 0 : -1}
      aria-label={onOpen ? `View photo shared by ${photo.guest}` : undefined}
      className="guest-polaroid relative mx-1 cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-white rounded-[3px] bg-[#fffdf8] p-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.35),0_2px_6px_rgba(0,0,0,0.2)] sm:mx-1.5 sm:p-2"
      style={{ ["--tilt" as string]: `${TILTS[index % TILTS.length]}deg` }}
    >
      {/* washi tape */}
      <span
        aria-hidden
        className={`absolute -top-2 left-1/2 z-10 h-4 w-10 -translate-x-1/2 sm:w-12 ${TAPES[index % TAPES.length]} bg-[color-mix(in_srgb,var(--color-welcome-green)_40%,white)] opacity-75 shadow-sm`}
      />
      <div className="relative aspect-square overflow-hidden bg-neutral-200">
        <Image
          src={photoSrc(photo.id)}
          alt={`Shared by ${photo.guest}`}
          fill
          sizes={THUMB_SIZES}
          quality={70}
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          className="select-none object-cover"
        />
        {isNew && (
          <span
            className={`${cinzel.className} absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[0.5rem] font-bold uppercase tracking-[0.12em] shadow-sm`}
            style={{ color: palette.accent }}
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: palette.accent }} />
            New
          </span>
        )}
      </div>
      <figcaption className="px-1 pb-0.5 pt-2 text-center sm:pt-2.5">
        <span
          className={`${cinzel.className} block truncate text-[0.62rem] font-semibold uppercase tracking-[0.14em] sm:text-[0.7rem]`}
          style={{ color: palette.heading }}
        >
          {photo.guest}
        </span>
        {date && (
          <span className={`${cinzel.className} mt-0.5 block text-[0.5rem] uppercase tracking-[0.18em] text-neutral-400 sm:text-[0.55rem]`}>
            {date}
          </span>
        )}
      </figcaption>
    </figure>
  )
}

function MarqueeColumn({ photos, direction, onOpen }: { photos: SharedPhoto[]; direction: "up" | "down"; onOpen: (id: string) => void }) {
  // Pad short columns, then render twice so translating by -50% loops seamlessly
  const loop = useMemo(() => {
    if (!photos.length) return []
    const padded = [...photos]
    while (padded.length < MIN_PER_COLUMN) padded.push(...photos)
    return padded
  }, [photos])

  if (!loop.length) return <div />
  const duration = loop.length * SECONDS_PER_PHOTO

  return (
    <div className="guest-marquee-col relative">
      <div
        className="guest-marquee-track flex flex-col"
        style={{
          animationName: direction === "up" ? "guest-marquee-up" : "guest-marquee-down",
          animationDuration: `${duration}s`,
        }}
      >
        {[0, 1].map((copy) => (
          // bottom padding (not a gap between copies) keeps -50% exactly one copy, so the loop never jumps
          <div key={copy} className="flex flex-col gap-5 pb-5 pt-3 sm:gap-6 sm:pb-6" aria-hidden={copy === 1}>
            {loop.map((photo, i) => (
              <PhotoTile
                key={`${photo.id}-${i}`}
                photo={photo}
                index={i}
                eager={copy === 0 && i < 3}
                focusable={copy === 0}
                onOpen={() => onOpen(photo.id)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function GuestPhotos() {
  const [photos, setPhotos] = useState<SharedPhoto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const columnCount = useColumnCount()

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/guest-photos", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error)
      setPhotos(Array.isArray(data.photos) ? data.photos : [])
      setFailed(false)
    } catch {
      setFailed(true)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    window.addEventListener(GUEST_PHOTOS_EVENT, load)
    return () => window.removeEventListener(GUEST_PHOTOS_EVENT, load)
  }, [load])

  // Deal photos round-robin into columns (never more columns than photos)
  const columns = useMemo(() => {
    const wall = photos.slice(0, MAX_ON_WALL)
    const n = Math.max(1, Math.min(columnCount, wall.length))
    const cols: SharedPhoto[][] = Array.from({ length: n }, () => [])
    wall.forEach((p, i) => cols[i % n].push(p))
    return cols
  }, [photos, columnCount])

  const [openId, setOpenId] = useState<string | null>(null)
  const wallPhotos = useMemo(() => photos.slice(0, MAX_ON_WALL), [photos])
  const openIndex = openId ? wallPhotos.findIndex((p) => p.id === openId) : -1

  const guestCount = useMemo(() => new Set(photos.map((p) => p.guest.toLowerCase())).size, [photos])

  return (
    <section
      id="guest-photos"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-10 bg-transparent pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14`}
    >
      <style>{`
        @keyframes guest-marquee-up { from { transform: translateY(0) } to { transform: translateY(-50%) } }
        @keyframes guest-marquee-down { from { transform: translateY(-50%) } to { transform: translateY(0) } }
        @keyframes guest-glow { 0%, 100% { opacity: .55 } 50% { opacity: .9 } }
        .guest-marquee-track { animation-timing-function: linear; animation-iteration-count: infinite; will-change: transform; }
        .guest-stage:hover .guest-marquee-track { animation-play-state: paused; }
        .guest-stage {
          perspective: 1400px;
          -webkit-mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent);
          mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent);
        }
        .guest-wall { transform: rotateX(14deg) rotateZ(-5deg) scale(1.12); transform-style: preserve-3d; }
        @media (min-width: 1024px) { .guest-wall { transform: rotateX(20deg) rotateZ(-7deg) scale(1.18); } }
        .guest-polaroid { transform: rotate(var(--tilt)); transition: transform .45s cubic-bezier(.22,1,.36,1), box-shadow .45s; }
        .guest-polaroid:hover { transform: rotate(0deg) scale(1.08) translateZ(40px); z-index: 20; box-shadow: 0 28px 50px rgba(0,0,0,.45); }
        .guest-glow { animation: guest-glow 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .guest-marquee-track, .guest-glow { animation: none !important; }
          .guest-wall { transform: none; }
          .guest-marquee-col { overflow-y: auto; }
        }
      `}</style>

      <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
        <SectionHeader main="Guest Gallery" script="Through your eyes" />

        {photos.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-5">
            {[
              `${photos.length} photo${photos.length > 1 ? "s" : ""}`,
              `${guestCount} guest${guestCount > 1 ? "s" : ""}`,
            ].map((label) => (
              <span
                key={label}
                className={`${cinzel.className} ${ct.label} rounded-full border border-white/40 bg-white/15 px-3 py-1 font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm`}
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="relative z-20 mt-5 sm:mt-6 md:mt-8">
          {isLoading && photos.length === 0 ? (
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-4 sm:px-6 md:px-8 lg:grid-cols-4">
              {Array.from({ length: columnCount * 2 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-white/25" style={{ height: 150 + ((i * 53) % 110) }} />
              ))}
            </div>
          ) : photos.length === 0 ? (
            <div className="px-4">
            <ContentCard className="mx-auto max-w-md">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-motif-deep/10">
                <Camera className="h-5 w-5" style={{ color: palette.accent }} />
              </div>
              <CardText>
                {failed ? "We couldn't load the photos right now." : "No photos yet — be the first to share a moment!"}
              </CardText>
              <div className="flex justify-center">
                {failed ? (
                  <PrimaryButton onClick={load}>
                    <RefreshCw className="h-3.5 w-3.5" /> Try again
                  </PrimaryButton>
                ) : (
                  <a href="#snap-share" className={`${cinzel.className} ${ct.btn} font-semibold uppercase tracking-[0.14em] underline underline-offset-4`} style={{ color: palette.accent }}>
                    Share a photo
                  </a>
                )}
              </div>
            </ContentCard>
            </div>
          ) : (
            <div
              className="guest-stage relative mx-auto h-[520px] overflow-hidden sm:h-[600px] lg:h-[680px]"
              style={{ maxWidth: columns.length < columnCount ? `${columns.length * 320}px` : undefined }}
              aria-label="Photos shared by our guests"
            >
              {/* spotlight behind the prints */}
              <div
                aria-hidden
                className="guest-glow pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                style={{ background: "radial-gradient(closest-side, rgba(255,236,200,0.55), transparent)" }}
              />
              <div
                className="guest-wall absolute inset-x-[-10%] inset-y-[-18%] grid gap-2 sm:gap-4"
                style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
              >
                {columns.map((col, i) => (
                  <MarqueeColumn key={`${columns.length}-${i}`} photos={col} direction={i % 2 === 0 ? "up" : "down"} onOpen={setOpenId} />
                ))}
              </div>
              {/* vignette */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.45) 100%)" }}
              />
            </div>
          )}
      </div>

      {openIndex >= 0 && (
        <GuestPhotoLightbox
          photos={wallPhotos}
          index={openIndex}
          onClose={() => setOpenId(null)}
          onIndex={(i) => setOpenId(wallPhotos[i]?.id ?? null)}
        />
      )}
    </section>
  )
}
