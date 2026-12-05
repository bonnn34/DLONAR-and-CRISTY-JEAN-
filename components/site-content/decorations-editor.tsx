"use client"

import { useEffect, useState } from "react"
import { AssetField, type Json } from "@/components/site-content/fields"
import { Toggle } from "@/components/site-content/intro-fields"
import { CORNERS, CORNER_LABELS, DEFAULT_CORNER_APPEARANCE, cornerAppearanceStyle, cornerImages, normalizeDecorations, type Corner, type CornerAppearance, type DecorationsContent } from "@/lib/decorations"

function Adjustment({ label, value, min, max, unit, original = false, onChange }: { label: string; value: number; min: number; max: number; unit: string; original?: boolean; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  const commit = () => {
    const n = draft.trim() === "" ? value : Number(draft)
    const next = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : value
    setDraft(String(next))
    onChange(next)
  }
  return (
    <label className="block space-y-1">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-[#4B5563]">
        {label}
        <span className="flex items-center gap-1 font-normal text-[#8B6542]">
          {original && <span className="text-[10px]">Original</span>}
          <input aria-label={`${label} value`} type="number" min={min} max={max} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur() }} className="w-16 rounded border border-[#E5E7EB] bg-white px-1.5 py-1 text-right text-xs" />
          {unit}
        </span>
      </span>
      <input aria-label={label} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#A67C52]" />
    </label>
  )
}

export function DecorationsEditor({ value, onChange }: { value: Json; onChange: (value: Json) => void }) {
  const c = normalizeDecorations(value)
  const images = cornerImages(c)
  const [dark, setDark] = useState(true)
  const save = (patch: Partial<DecorationsContent>) => onChange({ ...c, ...patch } as unknown as Json)
  const adjust = (corner: Corner, patch: Partial<CornerAppearance>) => save({ appearance: { ...c.appearance, [corner]: { ...c.appearance[corner], ...patch } } })
  return (
    <div className="space-y-4">
      <Toggle label="Show corner decorations" hint="Applies throughout the invitation" on={c.show} onChange={(show) => save({ show })} />
      <div data-decoration-preview className="sticky top-[68px] z-20 space-y-2 border-b border-[#EADCCB] bg-white py-2 lg:top-[84px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#4B5563]">Live preview</span>
          <button type="button" onClick={() => setDark(!dark)} className="rounded border border-[#E5E7EB] px-2 py-1 text-xs text-[#6B7280]">{dark ? "Use light background" : "Use dark background"}</button>
        </div>
        <div aria-label="Corner decorations preview" className="relative isolate aspect-[4/3] max-h-[min(28dvh,24rem)] overflow-hidden rounded-xl border border-[#EADCCB]" style={{ background: dark ? "#343C42" : "#FFF8ED" }}>
          {CORNERS.map((corner) => images[corner] && (
            <div key={corner} className={`pointer-events-none absolute ${corner.startsWith("top") ? "top-0" : "bottom-0"} ${corner.endsWith("Left") ? "left-0" : "right-0"}`} style={{ width: "32%" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={images[corner]} alt="" data-preview-corner={corner} className="block h-auto w-full" style={cornerAppearanceStyle({ ...c.appearance[corner], opacity: c.appearance[corner].opacity ?? 75 }, corner)} />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8 text-center">
            <p className="max-w-48 text-xs" style={{ color: dark ? "#F8F3EA" : "#5B4636" }}>Preview of all four corners<br /><span className="mt-1 block text-[10px] opacity-70">Sizes adapt to each section and screen.</span></p>
          </div>
        </div>
      </div>
      <p className="text-[11px] text-[#6B7280]">Size is relative to each section's original size. Position uses pixels: positive horizontal moves right; positive vertical moves down. Edges may crop ornaments moved outside a section.</p>
      {CORNERS.map((corner) => {
        const a = c.appearance[corner]
        return (
          <section key={corner} aria-label={`${CORNER_LABELS[corner]} decoration controls`} className="space-y-3 rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[#6B4423]">{CORNER_LABELS[corner]}</h4>
              <button type="button" onClick={() => adjust(corner, DEFAULT_CORNER_APPEARANCE)} className="text-xs text-[#8B6542] hover:underline">Reset adjustments</button>
            </div>
            <AssetField value={c[corner]} onChange={(image) => save({ [corner]: image })} kind="image" prefer="decorations" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Adjustment label={`${CORNER_LABELS[corner]} opacity`} value={a.opacity ?? 75} min={0} max={100} unit="%" original={a.opacity === null} onChange={(opacity) => adjust(corner, { opacity })} />
              <Adjustment label={`${CORNER_LABELS[corner]} size`} value={a.size} min={25} max={200} unit="%" onChange={(size) => adjust(corner, { size })} />
              <Adjustment label={`${CORNER_LABELS[corner]} horizontal position`} value={a.x} min={-300} max={300} unit="px" onChange={(x) => adjust(corner, { x })} />
              <Adjustment label={`${CORNER_LABELS[corner]} vertical position`} value={a.y} min={-300} max={300} unit="px" onChange={(y) => adjust(corner, { y })} />
            </div>
            {a.opacity === null && <p className="text-[11px] text-[#9CA3AF]">Original opacity varies by section (75% on the loading screen). Move the opacity slider to set your own value everywhere.</p>}
          </section>
        )
      })}
    </div>
  )
}
