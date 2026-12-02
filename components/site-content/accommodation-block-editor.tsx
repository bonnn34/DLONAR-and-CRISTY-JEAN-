"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, ImageIcon, LayoutGrid, List, MapPin, Plus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { AssetField, EyeToggle } from "@/components/site-content/fields"
import { BLANK_PLACE, type AccBlock, type AccPlace } from "@/lib/accommodation-content"

/** Editor for one Accommodation chapter: text, photo, highlighted box and places. */

export const inputClass =
  "block w-full min-w-0 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
export const labelClass = "mb-0.5 block text-[11px] font-semibold text-[#4B5563]"
export const iconBtn = "flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#6B4423] disabled:opacity-30"

export function Text({ label, value, onChange, placeholder, long }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; long?: boolean }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {long ? (
        <textarea
          className={cn(inputClass, "resize-y leading-relaxed")}
          rows={Math.min(8, Math.max(2, Math.ceil(value.length / 70) + value.split("\n").length - 1))}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input className={inputClass} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

/** Up / down / delete buttons for a list row. */
export function RowButtons({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (d: number) => void; onRemove: () => void }) {
  return (
    <>
      <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
      <button type="button" className={iconBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
      <button type="button" className={cn(iconBtn, "hover:text-red-600")} onClick={onRemove} aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
    </>
  )
}

export function moveItem<T>(list: T[], i: number, d: number): T[] {
  const next = [...list]
  ;[next[i], next[i + d]] = [next[i + d], next[i]]
  return next
}

function PlaceCard({ p, index, count, open, onOpen, onChange, onMove, onRemove }: {
  p: AccPlace
  index: number
  count: number
  open: boolean
  onOpen: () => void
  onChange: (p: AccPlace) => void
  onMove: (d: number) => void
  onRemove: () => void
}) {
  const set = (patch: Partial<AccPlace>) => onChange({ ...p, ...patch })
  return (
    <div className={cn("rounded-lg border bg-white", p.hidden ? "border-dashed border-[#D1D5DB] opacity-60" : "border-[#E5E7EB]")}>
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-[#F3F4F6]">
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <MapPin className="h-3.5 w-3.5 text-[#9CA3AF]" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#374151]">{p.name || "Unnamed place"}</span>
            <span className="block truncate text-[11px] text-[#9CA3AF]">{[p.category, p.badge, p.address].filter(Boolean).join(" · ") || "No details yet"}</span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
        </button>
        <EyeToggle visible={!p.hidden} onToggle={() => set({ hidden: !p.hidden })} />
        <RowButtons index={index} count={count} onMove={onMove} onRemove={onRemove} />
      </div>
      {open && (
        <div className="grid gap-2.5 border-t border-[#F3F4F6] p-2.5 sm:grid-cols-2">
          <Text label="Name" value={p.name} onChange={(v) => set({ name: v })} placeholder="e.g. Seda BGC" />
          <Text label="Group (optional)" value={p.category} onChange={(v) => set({ category: v })} placeholder="e.g. Hotels, Cafés, Car rental" />
          <div className="sm:col-span-2">
            <Text label="Description" value={p.note} onChange={(v) => set({ note: v })} long placeholder="Why you recommend it" />
          </div>
          <Text label="Badge / discount" value={p.badge} onChange={(v) => set({ badge: v })} placeholder="e.g. 10% off for wedding guests" />
          <Text label="Phone" value={p.phone} onChange={(v) => set({ phone: v })} placeholder="e.g. 0917 123 4567" />
          <div className="sm:col-span-2">
            <Text label="Address" value={p.address} onChange={(v) => set({ address: v })} placeholder="Street, city — a Map button is added automatically" />
          </div>
          <Text label="Website / Facebook / booking link" value={p.link} onChange={(v) => set({ link: v })} placeholder="https://…" />
          <Text label="Map link (optional)" value={p.map} onChange={(v) => set({ map: v })} placeholder="https://maps.app.goo.gl/…" />
          <div className="sm:col-span-2">
            <span className={labelClass}>Photo (optional)</span>
            <AssetField value={p.image} onChange={(v) => set({ image: v })} kind="image" prefer="details" />
          </div>
        </div>
      )}
    </div>
  )
}

export function BlockFields({ block, onChange }: { block: AccBlock; onChange: (b: AccBlock) => void }) {
  const [openPlace, setOpenPlace] = useState<number | null>(null)
  const set = (patch: Partial<AccBlock>) => onChange({ ...block, ...patch })
  const h = block.highlight
  const setH = (patch: Partial<AccBlock["highlight"]>) => set({ highlight: { ...h, ...patch } })
  const setPlaces = (places: AccPlace[]) => set({ places })

  return (
    <div className="space-y-3">
      <Text label="Chapter title" value={block.title} onChange={(v) => set({ title: v })} />
      <Text label="Text" value={block.text} onChange={(v) => set({ text: v })} long placeholder="Blank line = new paragraph" />

      <div>
        <span className={cn(labelClass, "flex items-center gap-1")}><ImageIcon className="h-3 w-3" /> Photo (optional, shown above the text)</span>
        <AssetField value={block.image} onChange={(v) => set({ image: v })} kind="image" prefer="details" />
      </div>

      {/* Highlighted box */}
      <div className={cn("rounded-lg border p-2.5", h.show ? "border-[#EADCCB] bg-[#FFFCF8]" : "border-dashed border-[#E5E7EB]")}>
        <div className="flex items-center gap-2">
          <span className="flex-1 text-xs font-semibold text-[#6B4423]">
            Highlighted box <span className="font-normal text-[#9CA3AF]">— an address, a must-do, the venue…</span>
          </span>
          <EyeToggle size="md" visible={h.show} onToggle={() => setH({ show: !h.show })} />
        </div>
        {h.show && (
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            <Text label="Small label" value={h.label} onChange={(v) => setH({ label: v })} placeholder="e.g. Grab destination" />
            <Text label="Title" value={h.title} onChange={(v) => setH({ title: v })} placeholder="e.g. Shangri-La The Fort" />
            <div className="sm:col-span-2">
              <Text label="Text" value={h.text} onChange={(v) => setH({ text: v })} long />
            </div>
            <Text label="Button link (optional)" value={h.link} onChange={(v) => setH({ link: v })} placeholder="https://…" />
            <Text label="Button text" value={h.linkLabel} onChange={(v) => setH({ linkLabel: v })} placeholder="Open link" />
          </div>
        )}
      </div>

      {/* Places */}
      <div className="rounded-lg border border-[#EADCCB] bg-[#FFFCF8] p-2.5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="flex-1 text-xs font-semibold text-[#6B4423]">
            Places ({block.places.filter((p) => !p.hidden).length} shown) <span className="font-normal text-[#9CA3AF]">— hotels, restaurants, car rentals…</span>
          </span>
          <div className="inline-flex rounded-md border border-[#E5E7EB] bg-white p-0.5">
            {([["list", List, "List"], ["cards", LayoutGrid, "Cards"]] as const).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => set({ placesLayout: id })}
                className={cn("inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold", block.placesLayout === id ? "bg-[#A67C52] text-white" : "text-[#6B7280] hover:bg-[#F3F4F6]")}
              >
                <Icon className="h-3 w-3" /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          {block.places.map((p, i) => (
            <PlaceCard
              key={i}
              p={p}
              index={i}
              count={block.places.length}
              open={openPlace === i}
              onOpen={() => setOpenPlace(openPlace === i ? null : i)}
              onChange={(np) => setPlaces(block.places.map((x, j) => (j === i ? np : x)))}
              onMove={(d) => {
                setPlaces(moveItem(block.places, i, d))
                setOpenPlace(i + d)
              }}
              onRemove={() => window.confirm(`Delete “${p.name || "this place"}”?`) && setPlaces(block.places.filter((_, j) => j !== i))}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setPlaces([...block.places, { ...BLANK_PLACE, category: block.places[block.places.length - 1]?.category ?? "" }])
            setOpenPlace(block.places.length)
          }}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add place
        </button>
        {block.places.length > 0 && (
          <div className="mt-3 grid gap-2.5 border-t border-[#F3E8DC] pt-3 sm:grid-cols-2">
            <Text label="Text before the places" value={block.placesIntro} onChange={(v) => set({ placesIntro: v })} long />
            <Text label="Text after the places" value={block.placesOutro} onChange={(v) => set({ placesOutro: v })} long />
          </div>
        )}
      </div>
    </div>
  )
}
