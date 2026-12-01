"use client"

import { useEffect, useRef, useState } from "react"
import { Info, MapPin, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { usageFor } from "@/lib/content-usage"

/** ⓘ button that shows where a piece of content appears on the invitation. */
export function InfoTip({ path, className }: { path: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)
  const usage = usageFor(path)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  if (!usage) return null
  const hidden = usage.places.length === 0

  return (
    <span ref={rootRef} className={cn("relative inline-flex align-middle", className)}>
      <button
        type="button"
        onClick={(e) => {
          // inside <summary>: don't open/close the group
          e.preventDefault()
          e.stopPropagation()
          setOpen((o) => !o)
        }}
        aria-expanded={open}
        aria-label="Where does this appear?"
        className={cn(
          "flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-bold italic leading-none transition-colors",
          open
            ? "border-[#A67C52] bg-[#A67C52] text-white"
            : hidden
              ? "border-[#D1D5DB] text-[#9CA3AF] hover:border-[#A67C52] hover:text-[#A67C52]"
              : "border-[#C9A983] text-[#A67C52] hover:bg-[#FFF8F0]",
        )}
      >
        i
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 top-full z-40 mt-1.5 block w-64 -translate-x-1/2 rounded-xl border border-[#E5E7EB] bg-white p-3 text-left font-normal normal-case shadow-xl animate-in fade-in zoom-in-95 duration-150 sm:left-0 sm:translate-x-0"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
        >
          <span className="mb-1.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
              {hidden ? <Info className="h-3.5 w-3.5 text-[#9CA3AF]" /> : <MapPin className="h-3.5 w-3.5 text-[#A67C52]" />}
              {hidden ? "Not on the page" : "Appears in"}
            </span>
            <button type="button" onClick={() => setOpen(false)} className="rounded p-0.5 text-[#9CA3AF] hover:text-[#6B7280]" aria-label="Close">
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
          {!hidden && (
            <span className="flex flex-wrap gap-1">
              {usage.places.map((p) => (
                <span key={p} className="rounded-full bg-[#FFF8F0] px-2 py-0.5 text-[11px] font-medium text-[#6B4423] ring-1 ring-[#EADCCB]">
                  {p}
                </span>
              ))}
            </span>
          )}
          {usage.note && <span className={cn("block text-[11px] leading-snug text-[#6B7280]", !hidden && "mt-2")}>{usage.note}</span>}
        </span>
      )}
    </span>
  )
}
