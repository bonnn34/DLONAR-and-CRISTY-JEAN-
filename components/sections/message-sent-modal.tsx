"use client"

import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { Check, Heart, X } from "lucide-react"
import { aboveTheBeyond, cinzel, ct, palette } from "@/components/sections/snap-share-ui"

const AUTO_CLOSE_MS = 4000

export function MessageSentModal({ open, name, onClose }: { open: boolean; name: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    dialogRef.current?.focus()
    const timer = setTimeout(onClose, AUTO_CLOSE_MS)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener("keydown", onKey)
      clearTimeout(timer)
    }
  }, [open, onClose])

  if (!open || typeof document === "undefined") return null
  const firstName = name.trim().split(/\s+/)[0]

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <style>{`
        @keyframes sent-float { 0% { transform: translateY(0) scale(.6); opacity: 0 } 20% { opacity: .9 } 100% { transform: translateY(-70px) scale(1); opacity: 0 } }
        @keyframes sent-progress { from { transform: scaleX(1) } to { transform: scaleX(0) } }
      `}</style>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="message-sent-title"
        aria-describedby="message-sent-desc"
        className="relative w-full max-w-[18.5rem] overflow-hidden rounded-3xl text-center shadow-2xl outline-none animate-in fade-in zoom-in-90 duration-300"
        style={{
          background: "var(--color-welcome-bg)",
          border: "1px solid color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-2.5 top-2.5 z-10 rounded-full p-1.5 transition-colors hover:bg-black/5"
          style={{ color: palette.label }}
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pb-7 pt-8">
          {/* check with rising hearts */}
          <div className="relative mx-auto h-16 w-16">
            {[-22, 0, 22].map((x, i) => (
              <Heart
                key={x}
                aria-hidden
                className="absolute left-1/2 top-1/2 h-3.5 w-3.5 fill-current"
                style={{
                  color: palette.accent,
                  marginLeft: x - 7,
                  marginTop: -7,
                  animation: `sent-float 1.6s ease-out ${0.25 + i * 0.25}s both`,
                }}
              />
            ))}
            <span className="absolute inset-0 rounded-full opacity-15" style={{ background: palette.accent }} />
            <div
              className="absolute inset-2 flex items-center justify-center rounded-full shadow-md animate-in zoom-in-50 duration-500"
              style={{ background: palette.accent }}
            >
              <Check className="h-6 w-6 text-white" strokeWidth={3} />
            </div>
          </div>

          <h2
            id="message-sent-title"
            className={`${cinzel.className} mt-5 text-base font-semibold uppercase leading-snug tracking-[0.14em] sm:text-lg`}
            style={{ color: palette.heading }}
          >
            Thank you{firstName ? `, ${firstName}` : ""}!
          </h2>
          <p className={`${aboveTheBeyond.className} mt-2 text-[1.65rem] leading-tight`} style={{ color: palette.accent }}>
            your love note is sent
          </p>
          <p id="message-sent-desc" className={`font-goudy-italic ${ct.body} mt-2`} style={{ color: palette.body }}>
            We&apos;ll treasure your kind words.
          </p>
        </div>

        {/* time until it closes by itself */}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1 origin-left"
          style={{ background: palette.accent, opacity: 0.6, animation: `sent-progress ${AUTO_CLOSE_MS}ms linear forwards` }}
        />
      </div>
    </div>,
    document.body,
  )
}
