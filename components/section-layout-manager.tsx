"use client"

import { useEffect, useState } from "react"
import { ArrowDown, ArrowUp, Eye, EyeOff, Lock, RotateCcw, Save, AlertCircle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DEFAULT_SECTION_LAYOUT,
  getSectionLabel,
  normalizeSectionLayout,
  type SectionLayoutItem,
} from "@/lib/section-layout"

function sameLayout(a: SectionLayoutItem[], b: SectionLayoutItem[]) {
  return a.length === b.length && a.every((item, i) => item.id === b[i].id && item.hidden === b[i].hidden)
}

function FixedRow({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2.5 text-sm text-[#9CA3AF]">
      <Lock className="h-4 w-4 shrink-0" />
      <span className="flex-1">{label}</span>
      <span className="text-xs">Always shown</span>
    </div>
  )
}

export function SectionLayoutManager() {
  const [layout, setLayout] = useState<SectionLayoutItem[]>(DEFAULT_SECTION_LAYOUT)
  const [saved, setSaved] = useState<SectionLayoutItem[]>(DEFAULT_SECTION_LAYOUT)
  const [configured, setConfigured] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: "ok" | "error"; text: string } | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch("/api/section-layout", { cache: "no-store" })
        const data = await res.json()
        const loaded = normalizeSectionLayout(data.layout)
        setLayout(loaded)
        setSaved(loaded)
        setConfigured(data.configured !== false)
      } catch (error) {
        console.error("Error loading section layout:", error)
        setNotice({ type: "error", text: "Couldn't load the current layout." })
      } finally {
        setIsLoading(false)
      }
    })()
  }, [])

  const dirty = !sameLayout(layout, saved)

  const move = (index: number, delta: number) => {
    const target = index + delta
    if (target < 0 || target >= layout.length) return
    const next = [...layout]
    ;[next[index], next[target]] = [next[target], next[index]]
    setLayout(next)
  }

  const toggle = (index: number) => {
    setLayout(layout.map((item, i) => (i === index ? { ...item, hidden: !item.hidden } : item)))
  }

  const save = async () => {
    setIsSaving(true)
    setNotice(null)
    try {
      const res = await fetch("/api/section-layout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layout }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Couldn't save the layout")
      const next = normalizeSectionLayout(data.layout)
      setLayout(next)
      setSaved(next)
      setNotice({ type: "ok", text: "Saved. The invitation page now uses this layout." })
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "Couldn't save the layout" })
    } finally {
      setIsSaving(false)
    }
  }

  const visibleCount = layout.filter((s) => !s.hidden).length

  return (
    <div>
      <div className="mb-3 sm:mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-2xl font-bold text-[#111827]">Page Sections</h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Hide sections or change their order on the invitation page. {visibleCount} of {layout.length} shown.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLayout(DEFAULT_SECTION_LAYOUT)}
            disabled={isLoading || isSaving || sameLayout(layout, DEFAULT_SECTION_LAYOUT)}
            className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#6B7280] hover:text-[#6B4423] disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to default
          </button>
          <button
            type="button"
            onClick={save}
            disabled={isLoading || isSaving || !dirty || !configured}
            className="flex items-center gap-1.5 rounded-lg bg-[#A67C52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8B6542] disabled:opacity-40"
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      {!configured && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertCircle className="h-5 w-5 shrink-0" />
          Saving isn&apos;t set up yet. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET to enable it.
        </div>
      )}
      {notice && (
        <div
          className={cn(
            "mb-4 flex items-start gap-2 rounded-lg border p-3 text-sm",
            notice.type === "ok"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700",
          )}
        >
          {notice.type === "ok" ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          {notice.text}
        </div>
      )}

      <div className="space-y-2 sm:rounded-xl sm:border sm:border-[#E5E7EB] sm:bg-white sm:p-6 sm:shadow-sm">
        <FixedRow label="Loading screen & Hero" />

        {isLoading ? (
          <p className="py-8 text-center text-sm text-[#9CA3AF]">Loading layout…</p>
        ) : (
          <ol className="space-y-2">
            {layout.map((item, index) => (
              <li
                key={item.id}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors",
                  item.hidden ? "border-[#E5E7EB] bg-[#F9FAFB]" : "border-[#EADCCB] bg-[#FFF8F0]",
                )}
              >
                <span className="w-6 text-center text-xs font-semibold text-[#9CA3AF]">{index + 1}</span>
                <span
                  className={cn(
                    "flex-1 text-sm font-medium",
                    item.hidden ? "text-[#9CA3AF] line-through" : "text-[#6B4423]",
                  )}
                >
                  {getSectionLabel(item.id)}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  className={cn(
                    "flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium",
                    item.hidden ? "text-[#9CA3AF] hover:bg-white" : "text-[#A67C52] hover:bg-white",
                  )}
                  aria-label={item.hidden ? `Show ${getSectionLabel(item.id)}` : `Hide ${getSectionLabel(item.id)}`}
                >
                  {item.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="hidden sm:inline">{item.hidden ? "Hidden" : "Shown"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className="rounded-md p-1.5 text-[#6B7280] hover:bg-white hover:text-[#6B4423] disabled:opacity-30"
                  aria-label={`Move ${getSectionLabel(item.id)} up`}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === layout.length - 1}
                  className="rounded-md p-1.5 text-[#6B7280] hover:bg-white hover:text-[#6B4423] disabled:opacity-30"
                  aria-label={`Move ${getSectionLabel(item.id)} down`}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ol>
        )}

        <FixedRow label="Footer" />
      </div>
    </div>
  )
}
