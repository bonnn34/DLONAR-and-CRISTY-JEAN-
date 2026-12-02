"use client"

import { useState } from "react"
import { ChevronDown, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Json } from "@/components/site-content/fields"
import { Choice, ColorField, Group, ImageList, Slider } from "@/components/site-content/intro-fields"
import { PAGE_SECTIONS } from "@/lib/section-layout"
import type { LinerPattern } from "@/lib/intro-content"
import {
  BG_KINDS,
  BG_PATTERNS,
  DEFAULT_SECTION_BG,
  THEME_COLORS,
  normalizeSectionBgs,
  sectionBgStyle,
  type BgKind,
  type SectionBg,
} from "@/lib/section-background"

/** Section Backgrounds tab: per section — as designed, none, plain, gradient, pattern, texture, glass or photo. */

const KIND_LABELS: Record<BgKind, string> = {
  default: "As designed",
  none: "None",
  plain: "Plain colour",
  gradient: "Gradient",
  pattern: "Pattern",
  texture: "Paper texture",
  glass: "Frosted glass",
  image: "Photo",
}
const PATTERN_LABELS: Partial<Record<LinerPattern, string>> = {
  polka: "Dots",
  damask: "Damask",
  lattice: "Lattice",
  botanical: "Botanical",
  artDeco: "Art Deco",
  pinstripe: "Pinstripe",
  herringbone: "Herringbone",
  hearts: "Hearts",
  peony: "Peony",
  monogram: "Monogram",
}

/** Theme colour swatches + a custom picker. */
function ThemeColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const custom = !value.startsWith("theme:")
  return (
    <div>
      <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {THEME_COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            title={`${c.label} (theme)`}
            aria-label={c.label}
            onClick={() => onChange(`theme:${c.id}`)}
            className={cn("h-7 w-7 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110", value === `theme:${c.id}` && "ring-2 ring-[#A67C52] ring-offset-2")}
            style={{ background: c.css }}
          />
        ))}
        <button
          type="button"
          onClick={() => onChange(custom ? value : "#F5EFE6")}
          className={cn("h-7 rounded-full border px-2.5 text-[11px] font-semibold", custom ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] text-[#6B7280]")}
        >
          Custom
        </button>
      </div>
      {custom && (
        <div className="mt-1.5">
          <ColorField label="" value={value} onChange={onChange} />
        </div>
      )}
      <p className="mt-1 text-[10.5px] text-[#9CA3AF]">Round swatches follow your theme colours.</p>
    </div>
  )
}

function Preview({ bg, monogram, className = "" }: { bg: SectionBg; monogram: string; className?: string }) {
  const style = sectionBgStyle(bg, monogram)
  return (
    <span
      className={cn("relative block overflow-hidden rounded-md ring-1 ring-black/10", className)}
      style={{
        background: "repeating-linear-gradient(45deg, #f4ede2 0 6px, #ece3d4 6px 12px)",
      }}
    >
      {style && <span className="absolute inset-0" style={{ ...style, WebkitBackdropFilter: style.backdropFilter }} />}
      {!style && <span className="absolute inset-0 flex items-center justify-center text-[9px] font-semibold uppercase tracking-wide text-[#8B6542]">as built</span>}
    </span>
  )
}

function SectionRow({ label, bg, open, onOpen, onChange, monogram }: {
  label: string
  bg: SectionBg
  open: boolean
  onOpen: () => void
  onChange: (b: SectionBg) => void
  monogram: string
}) {
  const set = (p: Partial<SectionBg>) => onChange({ ...bg, ...p })
  return (
    <div className={cn("rounded-lg border bg-white", open ? "border-[#EADCCB] shadow-sm" : "border-[#E5E7EB]")}>
      <button type="button" onClick={onOpen} className="flex w-full items-center gap-2.5 px-2.5 py-2 text-left">
        <Preview bg={bg} monogram={monogram} className="h-8 w-12 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-[#374151]">{label}</span>
          <span className="block text-[11px] text-[#9CA3AF]">{KIND_LABELS[bg.kind]}</span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-2.5 border-t border-[#F3F4F6] p-2.5">
          <Preview bg={bg} monogram={monogram} className="h-24 w-full" />
          <Choice label="Background" value={bg.kind} options={BG_KINDS.map((k) => [k, KIND_LABELS[k]] as const)} onChange={(kind) => set({ kind })} />

          {bg.kind === "none" && <p className="text-[11px] text-[#6B7280]">Transparent — the site background (Theme &amp; Colours) shows through.</p>}

          {(bg.kind === "plain" || bg.kind === "pattern" || bg.kind === "texture" || bg.kind === "glass") && (
            <ThemeColorPicker label={bg.kind === "glass" ? "Glass tint" : "Colour"} value={bg.color} onChange={(color) => set({ color })} />
          )}

          {bg.kind === "gradient" && (
            <>
              <ThemeColorPicker label="From" value={bg.color} onChange={(color) => set({ color })} />
              <ThemeColorPicker label="To" value={bg.color2} onChange={(color2) => set({ color2 })} />
              <Slider label="Direction" value={bg.angle} min={0} max={360} step={15} unit="°" onChange={(angle) => set({ angle })} />
            </>
          )}

          {bg.kind === "pattern" && (
            <Group title="Pattern">
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                {BG_PATTERNS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => set({ pattern: p })}
                    className={cn("overflow-hidden rounded-md border text-left", bg.pattern === p ? "border-[#A67C52] ring-1 ring-[#A67C52]" : "border-[#E5E7EB]")}
                  >
                    <Preview bg={{ ...bg, pattern: p }} monogram={monogram} className="h-9 w-full rounded-none ring-0" />
                    <span className="block truncate px-1.5 py-1 text-[10.5px] font-semibold text-[#4B5563]">{PATTERN_LABELS[p] ?? p}</span>
                  </button>
                ))}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <ColorField label="Pattern colour" value={bg.patternColor} onChange={(patternColor) => set({ patternColor })} />
                <Slider label="Pattern strength" value={Math.round(bg.patternStrength * 100)} min={5} max={100} unit="%" onChange={(v) => set({ patternStrength: v / 100 })} />
              </div>
            </Group>
          )}

          {bg.kind === "image" && (
            <Group title="Photo">
              <ImageList label="" value={bg.image ? [bg.image] : []} max={1} onChange={(v) => set({ image: v[0] ?? "" })} prefer="landscape" />
              <div className="grid gap-2.5 sm:grid-cols-2">
                <ColorField label="Tint (keeps text readable)" value={bg.tint} onChange={(tint) => set({ tint })} />
                <Slider label="Tint strength" value={bg.tintStrength} min={0} max={95} unit="%" onChange={(tintStrength) => set({ tintStrength })} />
              </div>
            </Group>
          )}

          {bg.kind !== "default" && (
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_SECTION_BG })}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B7280] hover:text-[#6B4423]"
            >
              <RotateCcw className="h-3 w-3" /> Back to as designed
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function SectionBackgroundsEditor({ value, onChange, monogram }: { value: Json; onChange: (v: Json) => void; monogram: string }) {
  const all = normalizeSectionBgs(value)
  const [open, setOpen] = useState<string | null>(null)
  const setOne = (id: string, bg: SectionBg) => {
    const next = { ...all, [id]: bg }
    // don't store sections left as designed
    if (bg.kind === "default") delete next[id]
    onChange(next as unknown as Json)
  }
  const applyAll = (bg: SectionBg | null) => {
    if (!bg) return onChange({} as Json)
    onChange(Object.fromEntries(PAGE_SECTIONS.map((s) => [s.id, bg])) as unknown as Json)
  }

  return (
    <div className="space-y-2">
      <p className="rounded-lg border border-[#EADCCB] bg-[#FFFCF8] px-3 py-2 text-[11px] leading-relaxed text-[#6B7280]">
        Pick a background for each section. <strong>As designed</strong> keeps it exactly as built. Theme colours (round swatches) follow
        <strong> Theme &amp; Colours</strong>, so the whole page stays on your motif. Tip: dark colours suit sections with light text.
      </p>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => applyAll({ ...DEFAULT_SECTION_BG, kind: "texture", color: "theme:bg" })}
          className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4B5563] hover:bg-[#FFF8F0]"
        >
          All: ivory paper
        </button>
        <button
          type="button"
          onClick={() => applyAll({ ...DEFAULT_SECTION_BG, kind: "none" })}
          className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4B5563] hover:bg-[#FFF8F0]"
        >
          All: none
        </button>
        <button
          type="button"
          onClick={() => applyAll(null)}
          className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4B5563] hover:bg-[#FFF8F0]"
        >
          All: as designed
        </button>
      </div>
      <div className="space-y-1.5">
        {PAGE_SECTIONS.map((s) => (
          <SectionRow
            key={s.id}
            label={s.label}
            bg={all[s.id] ?? DEFAULT_SECTION_BG}
            open={open === s.id}
            onOpen={() => setOpen(open === s.id ? null : s.id)}
            onChange={(bg) => setOne(s.id, bg)}
            monogram={monogram}
          />
        ))}
      </div>
    </div>
  )
}
