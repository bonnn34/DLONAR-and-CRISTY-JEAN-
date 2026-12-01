"use client"

import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { Check, Images, Plus, X } from "lucide-react"
import { PrimaryButton, aboveTheBeyond, cinzel, ct, palette } from "@/components/sections/snap-share-ui"

const MAX_THUMBS = 4

export function UploadSuccessModal({
  open,
  count,
  guestName,
  previews,
  onClose,
}: {
  open: boolean
  count: number
  guestName: string
  previews: string[]
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    dialogRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])

  if (!open || typeof document === "undefined") return null

  // The Guest Gallery can be hidden from the dashboard; only offer the link when it's on the page
  const hasGallery = !!document.getElementById("guest-photos")
  const firstName = guestName.trim().split(/\s+/)[0]
  const extra = previews.length - MAX_THUMBS

  const viewGallery = () => {
    onClose()
    setTimeout(() => document.getElementById("guest-photos")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-success-title"
        className="relative w-full max-w-sm overflow-hidden rounded-2xl text-center shadow-2xl outline-none animate-in fade-in zoom-in-95 duration-300"
        style={{
          background: "var(--color-welcome-bg)",
          border: "1px solid color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-2.5 top-2.5 rounded-full p-1.5 transition-colors hover:bg-black/5"
          style={{ color: palette.label }}
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-5 pb-5 pt-7 sm:px-6">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full shadow-md ring-8 animate-in zoom-in-50 duration-500"
            style={{
              background: palette.accent,
              // soft halo in the accent colour
              ["--tw-ring-color" as string]: "color-mix(in srgb, var(--color-welcome-green) 15%, transparent)",
            }}
          >
            <Check className="h-7 w-7 text-white" strokeWidth={3} />
          </div>

          <h2
            id="upload-success-title"
            className={`${cinzel.className} mt-4 text-lg font-semibold uppercase tracking-[0.14em] sm:text-xl`}
            style={{ color: palette.heading }}
          >
            Thank you{firstName ? `, ${firstName}` : ""}!
          </h2>
          <p className={`${aboveTheBeyond.className} mt-1 text-2xl leading-none`} style={{ color: palette.accent }}>
            for sharing the joy
          </p>
          <p className={`font-goudy-italic ${ct.body} mt-3`} style={{ color: palette.body }}>
            {count} photo{count > 1 ? "s were" : " was"} added to our Guest Gallery.
          </p>

          {previews.length > 0 && (
            <ul className="mt-4 flex justify-center -space-x-3">
              {previews.slice(0, MAX_THUMBS).map((src, i) => (
                <li
                  key={src}
                  className="h-14 w-14 overflow-hidden rounded-xl border-2 border-white shadow-md"
                  style={{ transform: `rotate(${(i - (Math.min(previews.length, MAX_THUMBS) - 1) / 2) * 6}deg)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </li>
              ))}
              {extra > 0 && (
                <li
                  className={`${cinzel.className} flex h-14 w-14 items-center justify-center rounded-xl border-2 border-white text-sm font-semibold text-white shadow-md`}
                  style={{ background: palette.heading }}
                >
                  +{extra}
                </li>
              )}
            </ul>
          )}

          <div className="mt-5 flex flex-col gap-2">
            {hasGallery && (
              <PrimaryButton onClick={viewGallery} className="w-full">
                <Images className="h-4 w-4" /> View Guest Gallery
              </PrimaryButton>
            )}
            <button
              type="button"
              onClick={onClose}
              className={`${cinzel.className} ${ct.btn} inline-flex w-full items-center justify-center gap-1.5 rounded-sm border px-5 py-2.5 font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-black/[0.03]`}
              style={{ color: palette.heading, borderColor: "color-mix(in srgb, var(--color-welcome-navy) 30%, transparent)" }}
            >
              <Plus className="h-4 w-4" /> Upload more
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
