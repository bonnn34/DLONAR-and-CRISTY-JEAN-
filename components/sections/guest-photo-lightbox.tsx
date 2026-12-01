"use client"

import { useCallback, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cinzel } from "@/components/sections/snap-share-ui"

export interface LightboxPhoto {
  id: string
  guest: string
  created: string
}

const photoSrc = (id: string) => `/api/guest-photos/${encodeURIComponent(id)}`
const FULL_SIZES = "(min-width: 1024px) 80vw, 100vw"

/** Full-screen viewer: arrows, keyboard (← → Esc) and swipe. */
export function GuestPhotoLightbox({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: LightboxPhoto[]
  index: number
  onClose: () => void
  onIndex: (i: number) => void
}) {
  const count = photos.length
  const prev = useCallback(() => onIndex((index - 1 + count) % count), [index, count, onIndex])
  const next = useCallback(() => onIndex((index + 1) % count), [index, count, onIndex])
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowLeft") prev()
      else if (e.key === "ArrowRight") next()
    }
    window.addEventListener("keydown", onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose, prev, next])

  const photo = photos[index]
  if (!photo || typeof document === "undefined") return null

  const date = photo.created
    ? new Date(photo.created).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })
    : ""
  // Neighbours are rendered hidden so they're already loaded when you move
  const neighbours = count > 1 ? [photos[(index + 1) % count], photos[(index - 1 + count) % count]] : []

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/92 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo shared by ${photo.guest}`}
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)()
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white/80" onClick={(e) => e.stopPropagation()}>
        <span className={`${cinzel.className} text-xs uppercase tracking-[0.18em]`}>
          {index + 1} / {count}
        </span>
        <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <Image
          key={photo.id}
          src={photoSrc(photo.id)}
          alt={`Shared by ${photo.guest}`}
          fill
          sizes={FULL_SIZES}
          quality={85}
          priority
          className="object-contain px-2 animate-in fade-in zoom-in-95 duration-300 sm:px-16"
          onClick={(e) => e.stopPropagation()}
        />
        {neighbours.map((p) => (
          <Image key={`pre-${p.id}`} src={photoSrc(p.id)} alt="" fill sizes={FULL_SIZES} quality={85} className="invisible" aria-hidden />
        ))}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prev()
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white backdrop-blur transition hover:bg-white/25 sm:left-4"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                next()
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white backdrop-blur transition hover:bg-white/25 sm:right-4"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      <div className="px-4 pb-6 pt-3 text-center" onClick={(e) => e.stopPropagation()}>
        <p className={`${cinzel.className} text-sm font-semibold uppercase tracking-[0.16em] text-white`}>{photo.guest}</p>
        {date && <p className={`${cinzel.className} mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-white/50`}>{date}</p>}
      </div>
    </div>,
    document.body,
  )
}
