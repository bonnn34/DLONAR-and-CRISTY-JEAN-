"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Check, ChevronDown, ChevronRight, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Phone/tablet picker for the Page Content tabs: a button showing the current tab,
 * opening a sheet with instructions, a search box and every tab (name + short hint) in one list.
 */

export interface PickerItem {
  key: string
  label: string
  hint?: string
  edited: boolean
}

export function MobileSectionPicker({ items, active, onChoose }: { items: PickerItem[]; active: string; onChoose: (key: string) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)
  const index = items.findIndex((i) => i.key === active)
  const current = items[index]

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => `${i.label} ${i.hint ?? ""}`.toLowerCase().includes(q)) : items
  }, [items, query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  const choose = (key: string) => {
    setOpen(false)
    setQuery("")
    onChoose(key)
  }

  const editedCount = items.filter((i) => i.edited).length

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-xl border border-[#EADCCB] bg-white px-3 py-2.5 text-left shadow-sm active:bg-[#FFF8F0]"
        aria-haspopup="dialog"
      >
        <span className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-[#A67C52] px-1.5 text-xs font-bold text-white">
          {index + 1}/{items.length}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">Now editing</span>
          <span className="block truncate text-sm font-semibold text-[#111827]">{current?.label ?? "Choose a section"}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-[#FFF8F0] px-2.5 py-1.5 text-xs font-semibold text-[#8B6542]">
          Change <ChevronDown className="h-3.5 w-3.5" />
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Choose a section to edit">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div
            className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-[#E5E7EB]" />

            {/* Title + instructions */}
            <div className="flex shrink-0 items-start gap-2 px-4 pb-1 pt-3">
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-[#111827]">Which part do you want to edit?</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280]">
                  Tap a part of the invitation to open its settings. Your changes show on the invitation once you save.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B7280] hover:bg-gray-100 active:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search */}
            <label className="mx-4 mt-2 flex shrink-0 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 focus-within:border-[#A67C52] focus-within:bg-white">
              <Search className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search e.g. photos, date, music"
                enterKeyHint="search"
                className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#9CA3AF]"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="rounded-full p-1 text-[#9CA3AF] hover:bg-gray-200">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>

            {/* Legend */}
            <p className="flex shrink-0 items-center gap-1.5 px-4 pb-1.5 pt-2.5 text-[11px] text-[#6B7280]">
              <span className="rounded-full bg-[#F3E8DA] px-1.5 py-px text-[10px] font-semibold text-[#8B6542]">Edited</span>
              = you already changed this part{editedCount ? ` (${editedCount} of ${items.length})` : ""}
            </p>

            {/* Sections */}
            <div className="flex flex-col gap-1.5 overflow-y-auto overscroll-contain px-4 pb-2">
              {shown.map((item) => {
                const isActive = item.key === active
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => choose(item.key)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                      isActive ? "border-[#A67C52] bg-[#FFF8F0]" : "border-[#EEF0F3] bg-white active:bg-[#FFF8F0]",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("truncate text-sm font-semibold", isActive ? "text-[#6B4423]" : "text-[#1F2937]")}>{item.label}</span>
                        {item.edited && (
                          <span className="shrink-0 rounded-full bg-[#F3E8DA] px-1.5 py-px text-[10px] font-semibold text-[#8B6542]">Edited</span>
                        )}
                      </span>
                      {item.hint && <span className="mt-0.5 block truncate text-xs text-[#6B7280]">{item.hint}</span>}
                    </span>
                    {isActive ? (
                      <Check className="h-4 w-4 shrink-0 text-[#A67C52]" aria-label="Currently open" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#D1D5DB]" aria-hidden />
                    )}
                  </button>
                )
              })}
              {shown.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm font-semibold text-[#374151]">Nothing matches “{query}”</p>
                  <button type="button" onClick={() => setQuery("")} className="mt-2 text-xs font-semibold text-[#8B6542] underline">
                    Show all parts
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
