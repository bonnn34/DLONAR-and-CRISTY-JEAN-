"use client"

import { useState, type CSSProperties, type ReactNode } from "react"
import { ImageIcon, Plus, Trash2, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { AssetField, EyeToggle } from "@/components/site-content/fields"
import type { LibraryTab } from "@/components/site-content/photo-library"
import { FONT_STYLE } from "@/components/title-art"
import { TITLE_FONTS, envelopeCssVars, safeColor, type EnvelopeContent, type TitleArt, type TitleFont } from "@/lib/intro-content"
import { EnvelopeFront, FLAP_INNER_CLIP, FLAP_LINER_CLIP, FlapOuter, StampedMonogram, WaxSeal, envPalette } from "@/components/loader/envelope-art"
import "@/components/loader/envelope-invite.css"

/** Small controls shared by the Loading Screen, Envelope and Hero tabs, plus the envelope preview. */

export const inputClass =
  "block w-full min-w-0 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
export const labelClass = "mb-0.5 block text-[11px] font-semibold text-[#4B5563]"

export function Text({ label, value, onChange, placeholder, long }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; long?: boolean }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {long ? (
        <textarea className={cn(inputClass, "resize-y")} rows={2} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inputClass} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

export function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-white px-2.5 py-2 ring-1 ring-[#F3E8DC]">
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-[#374151]">{label}</span>
        {hint && <span className="block text-[11px] text-[#9CA3AF]">{hint}</span>}
      </span>
      <EyeToggle visible={on} onToggle={() => onChange(!on)} />
    </div>
  )
}

/** Colour picker; empty value = "use the theme colour". */
export function ColorField({ label, value, onChange, allowEmpty }: { label: string; value: string; onChange: (v: string) => void; allowEmpty?: boolean }) {
  const valid = /^#[0-9a-f]{6}$/i.test(value)
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="color"
          value={valid ? value : "#ffffff"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-11 shrink-0 cursor-pointer rounded border border-[#E5E7EB] bg-white p-0.5"
        />
        <input className={cn(inputClass, "font-mono")} value={value} placeholder={allowEmpty ? "Theme colour" : "#RRGGBB"} onChange={(e) => onChange(e.target.value)} />
        {allowEmpty && value && (
          <button type="button" onClick={() => onChange("")} className="shrink-0 rounded px-1.5 py-1 text-[11px] text-[#6B7280] hover:bg-gray-100">
            Reset
          </button>
        )}
      </span>
    </label>
  )
}

export function Slider({ label, value, min, max, step = 1, unit = "", onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className={cn(labelClass, "flex justify-between")}>
        {label} <span className="font-mono text-[#8B6542]">{value}{unit}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#A67C52]" />
    </label>
  )
}

/** Row of option chips. */
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map(([v, l]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors",
              value === v ? "border-[#A67C52] bg-[#A67C52] text-white" : "border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#FFF8F0]",
            )}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2 rounded-lg border border-[#F3E8DC] bg-white/60 p-2.5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-[#8B6542]">{title}</p>
      {children}
    </div>
  )
}

const FONT_LABELS: Record<TitleFont, string> = {
  script: "Script",
  greatVibes: "Great Vibes",
  seasons: "Elegant caps",
  cinzel: "Classic caps",
  cormorant: "Serif italic",
  goudy: "Old-style italic",
}

/** Choose image or font for a title, with a live sample of the font. */
export function TitleArtField({ label, value, onChange, sampleBg = "#FFFCF8", sampleColor = "#5B4636" }: {
  label: string
  value: TitleArt
  onChange: (v: TitleArt) => void
  sampleBg?: string
  sampleColor?: string
}) {
  const set = (p: Partial<TitleArt>) => onChange({ ...value, ...p })
  return (
    <Group title={label}>
      <Choice
        label="Show as"
        value={value.mode}
        options={[["image", "Uploaded image"], ["text", "Text with a font"]] as const}
        onChange={(mode) => set({ mode })}
      />
      {value.mode === "image" ? (
        <>
          <div>
            <span className={cn(labelClass, "flex items-center gap-1")}><ImageIcon className="h-3 w-3" /> Image (PNG with transparent background works best)</span>
            <AssetField value={value.image} onChange={(image) => set({ image })} kind="image" prefer="decorations" />
          </div>
          <Toggle label="Use the selected text colour" hint="Off = show the image's own colours" on={value.tint} onChange={(tint) => set({ tint })} />
        </>
      ) : (
        <>
          <Text label="Text" value={value.text} onChange={(text) => set({ text })} placeholder="e.g. {groomNickname} & {brideNickname}" />
          <div>
            <span className={cn(labelClass, "flex items-center gap-1")}><Type className="h-3 w-3" /> Font</span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {TITLE_FONTS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => set({ font: f })}
                  className={cn("rounded-md border px-2 py-1.5 text-left", value.font === f ? "border-[#A67C52] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] hover:border-[#D6BFA4]")}
                  style={{ background: sampleBg }}
                >
                  <span className={cn("block truncate text-lg", FONT_STYLE[f].className)} style={{ ...FONT_STYLE[f].style, color: sampleColor }}>
                    {sampleText(value.text)}
                  </span>
                  <span className="block text-[10px] text-[#9CA3AF]">{FONT_LABELS[f]}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </Group>
  )
}

const sampleText = (t: string) => (t.replace(/\{[^}]+\}/g, "").replace(/\s*&\s*$/, "").trim() || "Vester & Joy").slice(0, 22)

/** Editable list of image paths with upload per item. */
export function ImageList({
  label,
  value,
  onChange,
  max = 12,
  prefer,
}: {
  label: string
  value: string[]
  onChange: (v: string[]) => void
  max?: number
  /** Media-library tab to open on */
  prefer?: LibraryTab
}) {
  // Parent normalizers remove empty image paths. Keep a new slot local until a photo is chosen.
  const [adding, setAdding] = useState(false)
  const images = adding && value.length < max ? [...value, ""] : value
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="space-y-1.5">
        {images.map((src, i) => (
          <div key={i} className="flex items-start gap-1.5">
            <span className="mt-2 w-5 shrink-0 text-center text-[11px] font-semibold text-[#9CA3AF]">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <AssetField value={src} onChange={(v) => {
                if (i === value.length) {
                  if (!v.trim()) return
                  onChange([...value, v])
                  setAdding(false)
                } else {
                  onChange(value.map((x, j) => (j === i ? v : x)))
                }
              }} kind="image" prefer={prefer} />
            </div>
            <button type="button" onClick={() => i === value.length ? setAdding(false) : onChange(value.filter((_, j) => j !== i))} className="mt-1.5 rounded p-1 text-[#9CA3AF] hover:bg-red-50 hover:text-red-600" aria-label="Remove">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      {value.length < max && !adding && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
        >
          <Plus className="h-3.5 w-3.5" /> Add photo
        </button>
      )}
    </div>
  )
}

/* ---------- envelope preview ---------- */

const SEAL_BG =
  "radial-gradient(circle at 32% 28%, var(--env-seal-light) 0%, var(--env-seal-gold) 38%, var(--env-seal-mid) 62%, var(--env-seal-deep) 82%, var(--env-seal-shadow) 100%)"

function Seal({ c, monogram }: { c: EnvelopeContent; monogram: string }) {
  const image = c.seal.style === "image" && c.seal.image
  return (
    <span
      className="absolute left-1/2 top-[57%] z-20 h-[22%] w-auto -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{ aspectRatio: "1", background: image ? "none" : SEAL_BG, boxShadow: image ? "none" : "0 4px 10px rgba(0,0,0,.35), inset 0 2px 3px rgba(255,255,255,.35)" }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.seal.image} alt="" className="h-full w-full object-contain drop-shadow-md" />
      ) : (
        c.seal.showMonogram &&
        monogram && (
          <span
            className="absolute inset-[24%]"
            style={{
              backgroundColor: c.seal.monogramColor,
              WebkitMask: `url("${monogram}") center / contain no-repeat`,
              mask: `url("${monogram}") center / contain no-repeat`,
            }}
          />
        )
      )}
    </span>
  )
}

const BODY_BG = "linear-gradient(180deg, color-mix(in srgb, var(--env-highlight) 78%, white) 0%, var(--env-base) 42%, var(--env-fold) 78%, var(--env-shadow) 100%)"
const FLAP_BG = "linear-gradient(160deg, var(--env-highlight) 0%, var(--env-base) 55%, var(--env-fold) 100%)"

/** Two small drawings — closed and open — using the same colour variables as the real envelope. */
export function EnvelopePreview({ c, monogram }: { c: EnvelopeContent; monogram: string }) {
  if (c.look === "realistic") return <RealisticPreview c={c} monogram={monogram} />
  const vars = envelopeCssVars(c, monogram) as CSSProperties
  const liner: CSSProperties = { background: "var(--env-liner)", opacity: "var(--env-liner-opacity)" as unknown as number }
  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#EADCCB] p-3" style={{ ...vars, background: "#FBF6EE" }}>
      {/* Closed */}
      <figure className="text-center">
        <div className="relative mx-auto aspect-[3/2] w-full max-w-[220px] rounded-[3px] shadow-lg" style={{ background: BODY_BG }}>
          {/* side folds */}
          <div className="absolute inset-0" style={{ background: "var(--env-fold)", opacity: 0.35, clipPath: "polygon(0 0, 50% 58%, 0 100%)" }} />
          <div className="absolute inset-0" style={{ background: "var(--env-fold)", opacity: 0.35, clipPath: "polygon(100% 0, 50% 58%, 100% 100%)" }} />
          <div className="absolute inset-0" style={{ background: "var(--env-base)", clipPath: "polygon(0 100%, 50% 52%, 100% 100%)" }} />
          {/* flap */}
          <div className="absolute inset-x-0 top-0 h-[62%] shadow" style={{ background: FLAP_BG, clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
          <Seal c={c} monogram={monogram} />
        </div>
        <figcaption className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#8B6542]">Closed</figcaption>
      </figure>

      {/* Open */}
      <figure className="text-center">
        <div className="relative mx-auto mt-[18%] aspect-[3/2] w-full max-w-[220px]">
          {/* open flap above, showing the pattern inside */}
          <div className="absolute inset-x-0 bottom-full h-[55%]" style={{ background: FLAP_BG, clipPath: "polygon(0 100%, 100% 100%, 50% 0)" }}>
            <div className="absolute inset-0" style={liner} />
          </div>
          <div className="absolute inset-0 rounded-[3px] shadow-lg" style={{ background: BODY_BG }}>
            {/* inside well with the pattern */}
            <div className="absolute inset-x-[6%] top-[8%] bottom-[30%]" style={{ background: "rgba(0,0,0,.25)" }}>
              <div className="absolute inset-0" style={liner} />
            </div>
          </div>
          {/* letter peeking out */}
          <div
            className="absolute left-1/2 top-[-22%] flex h-[78%] w-[58%] -translate-x-1/2 items-start justify-center rounded-sm pt-[6%] shadow"
            style={{ background: "var(--env-paper, #FFF8EE)", backgroundColor: /^#[0-9a-f]{6}$/i.test(c.letter.paperColor) ? c.letter.paperColor : "#FFF8EE" }}
          >
            <span className="text-[8px] uppercase tracking-[0.2em]" style={{ color: "var(--env-letter-ink)" }}>{c.letter.label || "Save the Date"}</span>
          </div>
          {/* front pocket */}
          <div className="absolute inset-0 rounded-[3px]" style={{ background: "var(--env-base)", clipPath: "polygon(0 30%, 50% 62%, 100% 30%, 100% 100%, 0 100%)" }} />
          <div className="absolute inset-0" style={{ background: "var(--env-fold)", opacity: 0.4, clipPath: "polygon(0 30%, 50% 62%, 0 100%)" }} />
          <div className="absolute inset-0" style={{ background: "var(--env-fold)", opacity: 0.4, clipPath: "polygon(100% 30%, 50% 62%, 100% 100%)" }} />
        </div>
        <figcaption className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#8B6542]">Open · pattern inside</figcaption>
      </figure>
    </div>
  )
}

/** Realistic look: the same SVG artwork the guests see, closed and open. */
function RealisticPreview({ c, monogram }: { c: EnvelopeContent; monogram: string }) {
  const vars = envelopeCssVars(c, monogram) as CSSProperties
  const p = envPalette(safeColor(c.envelopeColor, "#E76A32"))
  const wax = safeColor(c.seal.color, "#8E2A35")
  const seal = (
    <span className="absolute left-1/2 top-[57%] z-20 aspect-square h-[24%] -translate-x-1/2 -translate-y-1/2">
      {c.seal.style === "image" && c.seal.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={c.seal.image} alt="" className="h-full w-full object-contain drop-shadow-md" />
      ) : (
        <span className="env-invite-seal-btn env-invite-seal-btn--wax block h-full w-full">
          <WaxSeal color={wax} />
          {c.seal.showMonogram && monogram && <StampedMonogram src={monogram} color={wax} />}
        </span>
      )}
    </span>
  )
  const paperBack = <div className="absolute inset-0 rounded-[4px]" style={{ background: "var(--env-base)" }} />
  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#EADCCB] bg-[#F4EEE4] p-3" style={vars}>
      <figure className="text-center">
        <div className="relative mx-auto aspect-[3/2] w-full max-w-[220px] drop-shadow-[0_10px_14px_rgba(40,25,10,.22)]">
          {paperBack}
          <div className="absolute inset-0"><EnvelopeFront p={p} /></div>
          <div className="absolute inset-x-0 top-0 h-[60%]"><FlapOuter p={p} /></div>
          {seal}
        </div>
        <figcaption className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#8B6542]">Closed</figcaption>
      </figure>
      <figure className="text-center">
        <div className="relative mx-auto mt-[20%] aspect-[3/2] w-full max-w-[220px] drop-shadow-[0_10px_14px_rgba(40,25,10,.22)]">
          {/* open flap above, lined inside */}
          <div className="absolute inset-x-0 bottom-full h-[60%]">
            <span className="absolute inset-0" style={{ clipPath: FLAP_INNER_CLIP, background: "linear-gradient(0deg, var(--env-fold), var(--env-base) 55%, var(--env-highlight))" }} />
            <span className="absolute inset-0" style={{ clipPath: FLAP_LINER_CLIP, background: "var(--env-liner)", opacity: "var(--env-liner-opacity)" as unknown as number }} />
          </div>
          {paperBack}
          <div className="absolute inset-x-[3.7%] bottom-0 top-0" style={{ background: "var(--env-liner)", opacity: "var(--env-liner-opacity)" as unknown as number }} />
          {/* letter peeking out */}
          <div
            className="absolute left-1/2 top-[-24%] flex h-[80%] w-[56%] -translate-x-1/2 justify-center rounded-sm pt-[6%] shadow"
            style={{ background: /^#[0-9a-f]{6}$/i.test(c.letter.paperColor) ? c.letter.paperColor : "#FFF8EE" }}
          >
            <span className="text-[8px] uppercase tracking-[0.2em]" style={{ color: "var(--env-letter-ink)" }}>{c.letter.label || "Save the Date"}</span>
          </div>
          <div className="absolute inset-0"><EnvelopeFront p={p} /></div>
        </div>
        <figcaption className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#8B6542]">Open · inside</figcaption>
      </figure>
    </div>
  )
}
