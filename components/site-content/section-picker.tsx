"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Phone/tablet picker for the Page Content tabs: a button showing the current tab,
 * opening a sheet with a search box and every tab in 2 columns.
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

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-xl border border-[#EADCCB] bg-white px-3 py-2.5 text-left shadow-sm active:bg-[#FFF8F0]"
        aria-haspopup="dialog"
      >
        <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg bg-[#A67C52] px-1.5 text-xs font-bold text-white">
          {index + 1}/{items.length}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-[#111827]">{current?.label ?? "Choose a section"}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-[#FFF8F0] px-2 py-1 text-[11px] font-semibold text-[#8B6542]">
          Change <ChevronDown className="h-3.5 w-3.5" />
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Choose a section to edit">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-black/35" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-2xl bg-white shadow-2xl" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
            <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-[#E5E7EB]" />
            <div className="flex shrink-0 items-center gap-2 px-4 pb-2 pt-3">
              <p className="flex-1 text-sm font-bold text-[#111827]">Edit which part?</p>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 text-[#6B7280] hover:bg-gray-100" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mx-4 mb-2 flex shrink-0 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-2">
              <Search className="h-4 w-4 text-[#9CA3AF]" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9CA3AF]"
              />
            </label>
            <div className="grid grid-cols-2 gap-1.5 overflow-y-auto px-4 pb-1">
              {shown.map((item) => {
                const isActive = item.key === active
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => choose(item.key)}
                    className={cn(
                      "relative flex min-h-[40px] items-center rounded-lg border px-3 py-2 text-left transition-colors",
                      isActive ? "border-[#A67C52] bg-[#FFF8F0]" : "border-[#E5E7EB] bg-white active:bg-[#FFF8F0]",
                    )}
                  >
                    <span className={cn("truncate pr-3 text-[13px] font-semibold leading-tight", isActive ? "text-[#6B4423]" : "text-[#374151]")}>{item.label}</span>
                    {item.edited && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#A67C52]" title="Edited" />}
                  </button>
                )
              })}
              {shown.length === 0 && <p className="col-span-2 py-6 text-center text-xs text-[#9CA3AF]">Nothing matches “{query}”.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
