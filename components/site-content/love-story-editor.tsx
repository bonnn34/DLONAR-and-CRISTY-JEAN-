"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Copy, Image as ImageIcon, LayoutTemplate, Paintbrush, Plus, Quote, Trash2, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { InfoTip } from "@/components/site-content/info-tip"
import { AssetField, EyeToggle, type Json } from "@/components/site-content/fields"
import {
  DEFAULT_LOVE_STORY,
  STORY_LAYOUTS,
  STORY_PHOTO_HEIGHTS,
  imageSide,
  isDarkColor,
  type ChapterBackground,
  type LoveStoryContent,
  type StoryChapter,
  type StoryLayout,
} from "@/lib/love-story-content"

const inputClass =
  "block w-full min-w-0 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const labelClass = "mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]"
const iconBtn = "flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#6B4423] disabled:opacity-30"

const BLANK_CHAPTER: StoryChapter = {
  title: "",
  text: "",
  image: "",
  background: "auto",
  backgroundColor: "",
  backgroundImage: "",
  overlay: 40,
  textColor: "",
}

/** Fill gaps from the defaults so older saves keep working. */
function normalize(value: unknown): LoveStoryContent {
  const v = (value && typeof value === "object" ? value : {}) as Partial<LoveStoryContent>
  return {
    ...DEFAULT_LOVE_STORY,
    ...v,
    quote: { ...DEFAULT_LOVE_STORY.quote, ...(v.quote ?? {}) },
    decorations: { ...DEFAULT_LOVE_STORY.decorations, ...(v.decorations ?? {}) },
    chapters: (v.chapters ?? DEFAULT_LOVE_STORY.chapters).map((c) => ({ ...BLANK_CHAPTER, ...c })),
  }
}

function ColorInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className="h-9 w-12 shrink-0 cursor-pointer rounded border border-[#E5E7EB] bg-white p-0.5"
      />
      <input className={cn(inputClass, "font-mono")} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

/** Small picture of the chapter: image side, background and text colour. */
function ChapterThumb({ c, side, index }: { c: StoryChapter; side: "left" | "right"; index: number }) {
  const autoDark = index % 2 === 1
  const bg =
    c.background === "color" && c.backgroundColor
      ? c.backgroundColor
      : c.background === "image" && c.backgroundImage
        ? `linear-gradient(rgba(0,0,0,${c.overlay / 100}),rgba(0,0,0,${c.overlay / 100})), url("${c.backgroundImage}") center/cover`
        : autoDark
          ? "var(--color-welcome-green, #E76A32)"
          : "#FCFAF4"
  const dark =
    c.background === "color" && c.backgroundColor ? isDarkColor(c.backgroundColor) : c.background === "image" && c.backgroundImage ? c.overlay >= 25 : autoDark
  return (
    <span className={cn("flex h-10 w-16 shrink-0 items-center gap-1 overflow-hidden rounded-md border border-black/10 p-1", side === "right" && "flex-row-reverse")} style={{ background: bg }}>
      <span className="h-full w-6 shrink-0 overflow-hidden rounded-sm bg-black/10">
        {c.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.image} alt="" className="h-full w-full object-cover" />
        )}
      </span>
      <span className="flex flex-1 flex-col gap-0.5">
        {[0, 1, 2].map((l) => (
          <span key={l} className="h-0.5 rounded-full" style={{ background: c.textColor || (dark ? "rgba(255,255,255,.85)" : "rgba(0,0,0,.35)"), width: `${90 - l * 20}%` }} />
        ))}
      </span>
    </span>
  )
}

function ChapterEditor({ c, onChange }: { c: StoryChapter; onChange: (c: StoryChapter) => void }) {
  const set = (patch: Partial<StoryChapter>) => onChange({ ...c, ...patch })
  return (
    <div className="space-y-4">
      <div>
        <span className={labelClass}>
          <ImageIcon className="h-3.5 w-3.5 text-[#A67C52]" /> Photo <InfoTip path="loveStory.chapters.image" />
        </span>
        <AssetField value={c.image} onChange={(v) => set({ image: v })} kind="image" prefer="portrait" />
        {/* Photo height: a tall frame for portrait photos, shorter for wide ones */}
        <div className="mt-2">
          <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">Photo height</span>
          <div className="flex flex-wrap gap-1.5">
            {STORY_PHOTO_HEIGHTS.map((h) => {
              const on = (c.imageAspect ?? "") === h.id
              const [w, ht] = (h.id || "2/3").split("/").map(Number)
              return (
                <button
                  key={h.id || "default"}
                  type="button"
                  onClick={() => set({ imageAspect: h.id })}
                  aria-pressed={on}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors",
                    on ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-gray-50",
                  )}
                >
                  {/* tiny frame showing the shape */}
                  <span className="inline-block rounded-[2px] border border-current opacity-70" style={{ width: 10, height: Math.round((10 * ht) / w) }} aria-hidden />
                  {h.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <label className="block">
        <span className={labelClass}>
          <Type className="h-3.5 w-3.5 text-[#A67C52]" /> Title <span className="font-normal text-[#9CA3AF]">(optional)</span>
        </span>
        <input className={inputClass} value={c.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Where It All Began" />
      </label>

      <label className="block">
        <span className={labelClass}>
          Subtitle <span className="font-normal text-[#9CA3AF]">(optional — a date or place under the title)</span>
        </span>
        <input className={inputClass} value={c.subtitle ?? ""} onChange={(e) => set({ subtitle: e.target.value })} placeholder="e.g. May 2013" />
      </label>

      <label className="block">
        <span className={labelClass}>Text</span>
        <textarea
          className={cn(inputClass, "resize-y leading-relaxed")}
          rows={Math.min(10, Math.max(3, Math.ceil(c.text.length / 60) + 1))}
          value={c.text}
          onChange={(e) => set({ text: e.target.value })}
          placeholder="Tell this part of your story… (leave a blank line for a new paragraph)"
        />
      </label>

      <div className="rounded-lg border border-[#F3E8DC] bg-white p-3">
        <span className={labelClass}>
          <Paintbrush className="h-3.5 w-3.5 text-[#A67C52]" /> Background <InfoTip path="loveStory.chapters.background" />
        </span>
        <div className="mb-3 inline-flex rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-0.5">
          {(
            [
              ["auto", "Auto"],
              ["color", "Colour"],
              ["image", "Image"],
            ] as [ChapterBackground, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => set({ background: id })}
              className={cn("rounded-md px-3 py-1.5 text-xs font-semibold", c.background === id ? "bg-white text-[#6B4423] shadow-sm" : "text-[#6B7280] hover:text-[#6B4423]")}
            >
              {label}
            </button>
          ))}
        </div>

        {c.background === "auto" && <p className="text-[11px] text-[#9CA3AF]">Alternates between the light card colour and the accent colour from Theme &amp; Colours.</p>}
        {c.background === "color" && <ColorInput value={c.backgroundColor} onChange={(v) => set({ backgroundColor: v })} placeholder="#F5E6DA" />}
        {c.background === "image" && (
          <div className="space-y-3">
            <AssetField value={c.backgroundImage} onChange={(v) => set({ backgroundImage: v })} kind="image" prefer="landscape" />
            <label className="block">
              <span className="mb-1 flex justify-between text-xs font-semibold text-[#4B5563]">
                Darken image (so text is readable)
                <span className="font-normal tabular-nums text-[#9CA3AF]">{c.overlay}%</span>
              </span>
              <input type="range" min={0} max={80} step={5} value={c.overlay} onChange={(e) => set({ overlay: Number(e.target.value) })} className="w-full accent-[#A67C52]" />
            </label>
          </div>
        )}

        <div className="mt-3 border-t border-[#F3F4F6] pt-3">
          <span className={labelClass}>Text colour</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => set({ textColor: "" })}
              className={cn("rounded-md border px-2.5 py-1.5 text-xs font-semibold", !c.textColor ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] text-[#6B7280]")}
            >
              Automatic
            </button>
            <div className="min-w-0 flex-1 basis-40">
              <ColorInput value={c.textColor} onChange={(v) => set({ textColor: v })} placeholder="Automatic (best contrast)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LoveStoryEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const story = normalize(value)
  const [open, setOpen] = useState<number | null>(0)
  const save = (patch: Partial<LoveStoryContent>) => onChange({ ...story, ...patch } as unknown as Json)
  const setChapters = (chapters: StoryChapter[]) => save({ chapters })

  // image side follows the visible chapters, like on the page
  const visibleIndex = new Map<number, number>()
  story.chapters.forEach((c, i) => {
    if (!c.hidden) visibleIndex.set(i, visibleIndex.size)
  })

  const move = (i: number, d: number) => {
    const next = [...story.chapters]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    setChapters(next)
    setOpen(i + d)
  }

  return (
    <div className="space-y-4">
      {/* Header + layout */}
      <section className="rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3 sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Title <InfoTip path="loveStory.title" /></span>
            <input className={inputClass} value={story.title} onChange={(e) => save({ title: e.target.value })} />
          </label>
          <label className="block">
            <span className={labelClass}>Script line</span>
            <input className={inputClass} value={story.subtitle} onChange={(e) => save({ subtitle: e.target.value })} />
          </label>
        </div>

        <h4 className="mb-2 mt-4 flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
          <LayoutTemplate className="h-3.5 w-3.5 text-[#A67C52]" /> Layout <InfoTip path="loveStory.layout" />
        </h4>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {STORY_LAYOUTS.map((l) => {
            const active = story.layout === l.id
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => save({ layout: l.id as StoryLayout })}
                aria-pressed={active}
                className={cn("rounded-lg border bg-white p-2 text-left transition-all hover:shadow-md", active ? "border-[#A67C52] ring-2 ring-[#A67C52]/25" : "border-[#E5E7EB]")}
              >
                <span className="flex flex-col gap-1">
                  {[0, 1, 2].map((row) => (
                    <span key={row} className={cn("flex h-3 gap-1", imageSide(l.id, row) === "right" && "flex-row-reverse")}>
                      <span className="w-1/3 rounded-sm bg-[#C9A983]" />
                      <span className="flex-1 rounded-sm bg-[#F3E8DC]" />
                    </span>
                  ))}
                </span>
                <span className="mt-1.5 block text-xs font-semibold text-[#374151]">{l.label}</span>
                <span className="block text-[10px] leading-snug text-[#9CA3AF]">{l.hint}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Chapters */}
      <section>
        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#6B4423]">
          Chapters <span className="font-normal text-[#9CA3AF]">({story.chapters.filter((c) => !c.hidden).length} shown)</span>
          <InfoTip path="loveStory.chapters" />
        </h4>
        <div className="space-y-2">
          {story.chapters.map((c, i) => {
            const shownAt = visibleIndex.get(i)
            const side = imageSide(story.layout, shownAt ?? i)
            return (
              <div key={i} className={cn("rounded-xl border bg-white", c.hidden ? "border-dashed border-[#D1D5DB] opacity-60" : "border-[#E5E7EB]")}>
                <div className="flex items-center gap-2 px-2 py-2">
                  <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                    <ChapterThumb c={c} side={side} index={shownAt ?? i} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[#374151]">
                        {i + 1}. {c.title || c.text.split("\n")[0] || "New chapter"}
                      </span>
                      <span className="block text-[11px] text-[#9CA3AF]">
                        {c.hidden ? "Hidden" : `Image ${side}`} · {c.background === "auto" ? "Auto background" : c.background === "color" ? "Colour background" : "Image background"}
                      </span>
                    </span>
                    <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open === i && "rotate-180")} />
                  </button>
                  <div className="flex shrink-0 items-center">
                    <EyeToggle visible={!c.hidden} onToggle={() => setChapters(story.chapters.map((x, j) => (j === i ? { ...x, hidden: !x.hidden } : x)))} />
                    <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" className={iconBtn} disabled={i === story.chapters.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                    <button
                      type="button"
                      className={cn(iconBtn, "hidden sm:flex")}
                      onClick={() => {
                        setChapters([...story.chapters.slice(0, i + 1), { ...c, hidden: false }, ...story.chapters.slice(i + 1)])
                        setOpen(i + 1)
                      }}
                      aria-label="Duplicate"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      className={cn(iconBtn, "hover:text-red-600")}
                      onClick={() => window.confirm("Delete this chapter?") && setChapters(story.chapters.filter((_, j) => j !== i))}
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {open === i && (
                  <div className="border-t border-[#F3F4F6] p-3 sm:p-4">
                    <ChapterEditor c={c} onChange={(nc) => setChapters(story.chapters.map((x, j) => (j === i ? nc : x)))} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            setChapters([...story.chapters, { ...BLANK_CHAPTER }])
            setOpen(story.chapters.length)
          }}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-2 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
        >
          <Plus className="h-3.5 w-3.5" /> Add chapter
        </button>
      </section>

      {/* Closing quote */}
      <section className={cn("rounded-xl border bg-[#FFFCF8] p-3 sm:p-4", story.quote.show ? "border-[#EADCCB]" : "border-dashed border-[#D1D5DB]")}>
        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#6B4423]">
          <Quote className="h-4 w-4 text-[#A67C52]" /> Closing quote <InfoTip path="loveStory.quote" />
          <span className="ml-auto">
            <EyeToggle size="md" visible={story.quote.show} onToggle={() => save({ quote: { ...story.quote, show: !story.quote.show } })} />
          </span>
        </h4>
        <div className={cn("grid gap-3 sm:grid-cols-[2fr_1fr]", !story.quote.show && "opacity-60")}>
          <input className={inputClass} value={story.quote.text} onChange={(e) => save({ quote: { ...story.quote, text: e.target.value } })} placeholder="Quote" />
          <input className={inputClass} value={story.quote.source} onChange={(e) => save({ quote: { ...story.quote, source: e.target.value } })} placeholder="Source" />
        </div>
      </section>

      {/* Decorations */}
      <details className="group rounded-xl border border-[#EADCCB] bg-[#FFFCF8]">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-3 text-sm font-semibold text-[#6B4423] sm:px-4">
          Corner decorations <InfoTip path="loveStory.decorations" />
          <ChevronDown className="ml-auto h-4 w-4 text-[#A67C52] transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid gap-4 border-t border-[#F3E8DC] p-3 sm:grid-cols-2 sm:p-4">
          {(["topLeft", "topRight", "bottomLeft", "bottomRight"] as const).map((k) => (
            <div key={k}>
              <span className={labelClass}>{{ topLeft: "Top left", topRight: "Top right", bottomLeft: "Bottom left", bottomRight: "Bottom right" }[k]}</span>
              <AssetField value={story.decorations[k]} onChange={(v) => save({ decorations: { ...story.decorations, [k]: v } })} kind="image" prefer="decorations" />
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}
