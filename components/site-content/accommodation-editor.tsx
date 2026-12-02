"use client"

import { useEffect, useState } from "react"
import { BookOpen, ChevronDown, Eye, EyeOff, Heart, Loader2, MessageCircle, Plus, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { AssetField, EyeToggle, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { BlockFields, RowButtons, Text, labelClass, moveItem } from "@/components/site-content/accommodation-block-editor"
import { normalizeSectionLayout, type SectionLayoutItem } from "@/lib/section-layout"
import { BLANK_BLOCK, BLANK_HIGHLIGHT, normalizeAccommodation, type AccBlock, type AccommodationContent } from "@/lib/accommodation-content"

/** Accommodation tab: show/hide the section, header, chapters (add / reorder / photos / places), contact and sign-off. */

/**
 * Show/hide switch for the whole section. It saves straight away to the same setting as
 * dashboard → Page Sections, so both places always agree.
 */
function SectionVisibility() {
  const [layout, setLayout] = useState<SectionLayoutItem[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/section-layout", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setLayout(normalizeSectionLayout(d.layout)))
      .catch(() => setError("Couldn't load the section settings."))
  }, [])

  const item = layout?.find((s) => s.id === "accommodation")
  const visible = item ? !item.hidden : false

  const toggle = async () => {
    if (!layout) return
    setBusy(true)
    setError(null)
    const next = layout.map((s) => (s.id === "accommodation" ? { ...s, hidden: visible } : s))
    try {
      const res = await fetch("/api/section-layout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ layout: next }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Couldn't save")
      setLayout(normalizeSectionLayout(data.layout))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={cn("flex items-center gap-3 rounded-lg border p-3", visible ? "border-green-200 bg-green-50" : "border-dashed border-[#D1D5DB] bg-[#F9FAFB]")}>
      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", visible ? "bg-green-600 text-white" : "bg-[#E5E7EB] text-[#6B7280]")}>
        {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[#374151]">
          {layout === null ? "Checking…" : visible ? "Shown on the invitation" : "Hidden from the invitation"}
        </span>
        <span className="block text-[11px] text-[#6B7280]">
          {error ?? "Saves right away. Change its position in Page Sections."}
        </span>
      </span>
      <button
        type="button"
        onClick={toggle}
        disabled={busy || layout === null}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold disabled:opacity-50",
          visible ? "border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-gray-50" : "bg-[#A67C52] text-white hover:bg-[#8B6542]",
        )}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {visible ? "Hide section" : "Show section"}
      </button>
    </div>
  )
}

function Switch({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-white px-2.5 py-2 ring-1 ring-[#F3E8DC]">
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-[#374151]">{label}</span>
        <span className="block text-[11px] text-[#9CA3AF]">{hint}</span>
      </span>
      <EyeToggle visible={on} onToggle={() => onChange(!on)} />
    </div>
  )
}

function BlockCard({ block, index, count, open, onOpen, onChange, onMove, onRemove }: {
  block: AccBlock
  index: number
  count: number
  open: boolean
  onOpen: () => void
  onChange: (b: AccBlock) => void
  onMove: (d: number) => void
  onRemove: () => void
}) {
  const places = block.places.filter((p) => !p.hidden).length
  return (
    <div className={cn("rounded-lg border bg-white", block.hidden ? "border-dashed border-[#D1D5DB]" : "border-[#E5E7EB]", open && "shadow-sm")}>
      <div className={cn("flex items-center gap-1.5 px-2 py-1.5", block.hidden && "opacity-60")}>
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF3E6] text-[11px] font-bold text-[#8B6542]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#374151]">{block.title || "Untitled chapter"}</span>
            <span className="block truncate text-[11px] text-[#9CA3AF]">
              {block.hidden
                ? "Hidden"
                : [block.image && "photo", block.highlight.show && "highlight", places > 0 && `${places} place${places > 1 ? "s" : ""}`].filter(Boolean).join(" · ") || "Text only"}
            </span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
        </button>
        <EyeToggle visible={!block.hidden} onToggle={() => onChange({ ...block, hidden: !block.hidden })} />
        <RowButtons index={index} count={count} onMove={onMove} onRemove={onRemove} />
      </div>
      {open && (
        <div className="border-t border-[#F3F4F6] p-2.5">
          <BlockFields block={block} onChange={onChange} />
        </div>
      )}
    </div>
  )
}

export function AccommodationEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeAccommodation(value)
  const [open, setOpen] = useState<number | null>(null)
  const save = (patch: Partial<AccommodationContent>) => onChange({ ...c, ...patch } as unknown as Json)
  const setBlocks = (blocks: AccBlock[]) => save({ blocks })

  return (
    <div className="space-y-2">
      <SectionVisibility />

      <Panel icon={Type} title="Header" info="accommodation" hint="Tip: {brideNickname} etc. work here too">
        <div className="space-y-2.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Text label="Small line above the title" value={c.eyebrow} onChange={(v) => save({ eyebrow: v })} />
            <Text label="Title" value={c.title} onChange={(v) => save({ title: v })} />
            <div className="sm:col-span-2">
              <Text label="Script line" value={c.script} onChange={(v) => save({ script: v })} />
            </div>
            <div className="sm:col-span-2">
              <Text label="Intro" value={c.intro} onChange={(v) => save({ intro: v })} long />
            </div>
          </div>
          <div>
            <span className={labelClass}>Cover photo (optional, wide image at the top)</span>
            <AssetField value={c.coverImage} onChange={(v) => save({ coverImage: v })} kind="image" prefer="landscape" />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Switch label="Numbers (01, 02…)" hint="Before each chapter title" on={c.numbered} onChange={(numbered) => save({ numbered })} />
            <Switch label="Quick links" hint="Chips under the header that jump to each chapter" on={c.showJumpLinks} onChange={(showJumpLinks) => save({ showJumpLinks })} />
          </div>
        </div>
      </Panel>

      <Panel icon={BookOpen} title={`Chapters (${c.blocks.filter((b) => !b.hidden).length} shown)`} info="accommodation.blocks" hint="Arrival, getting around, hotels, favourites…" defaultOpen>
        <div className="space-y-1.5">
          {c.blocks.map((b, i) => (
            <BlockCard
              key={i}
              block={b}
              index={i}
              count={c.blocks.length}
              open={open === i}
              onOpen={() => setOpen(open === i ? null : i)}
              onChange={(nb) => setBlocks(c.blocks.map((x, j) => (j === i ? nb : x)))}
              onMove={(d) => {
                setBlocks(moveItem(c.blocks, i, d))
                setOpen(i + d)
              }}
              onRemove={() => window.confirm(`Delete the chapter “${b.title || "untitled"}” and everything in it?`) && setBlocks(c.blocks.filter((_, j) => j !== i))}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setBlocks([...c.blocks, { ...BLANK_BLOCK, highlight: { ...BLANK_HIGHLIGHT }, places: [] }])
            setOpen(c.blocks.length)
          }}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
        >
          <Plus className="h-3.5 w-3.5" /> Add chapter
        </button>
      </Panel>

      <Panel
        icon={MessageCircle}
        title="Contact card"
        info="accommodation.contact"
        hint="Who guests can message for help"
        visible={c.contact.show}
        onToggleVisible={() => save({ contact: { ...c.contact, show: !c.contact.show } })}
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Text label="Label" value={c.contact.label} onChange={(v) => save({ contact: { ...c.contact, label: v } })} />
          <Text label="Name" value={c.contact.name} onChange={(v) => save({ contact: { ...c.contact, name: v } })} />
          <Text label="Phone" value={c.contact.phone} onChange={(v) => save({ contact: { ...c.contact, phone: v } })} />
          <Text label="Note" value={c.contact.note} onChange={(v) => save({ contact: { ...c.contact, note: v } })} />
        </div>
      </Panel>

      <Panel
        icon={Heart}
        title="Sign-off"
        info="accommodation.closing"
        visible={c.closing.show}
        onToggleVisible={() => save({ closing: { ...c.closing, show: !c.closing.show } })}
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Text label="Script line" value={c.closing.script} onChange={(v) => save({ closing: { ...c.closing, script: v } })} />
          <Text label="Small line" value={c.closing.line} onChange={(v) => save({ closing: { ...c.closing, line: v } })} />
        </div>
      </Panel>
    </div>
  )
}
