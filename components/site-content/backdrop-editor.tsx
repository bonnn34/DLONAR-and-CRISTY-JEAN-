"use client"

import { Film, Images, PaintBucket } from "lucide-react"
import { cn } from "@/lib/utils"
import { SceneBackdrop } from "@/components/scene-backdrop"
import { Choice, ColorField, Group, ImageList, Slider, Toggle } from "@/components/site-content/intro-fields"
import { PLAIN_EFFECTS, PLAIN_TEMPLATES, SLIDE_TRANSITIONS, type Backdrop, type PlainEffect, type PlainTemplate, type SlideTransition } from "@/lib/backdrop"

/** Background picker shared by the Loading Screen, Envelope and Hero tabs: marquee / plain / slideshow, with a live preview. */

const TYPES = [
  { id: "marquee", label: "Moving photos", hint: "Rows of photos gliding sideways", icon: Film },
  { id: "plain", label: "Plain", hint: "Colours with a gentle effect", icon: PaintBucket },
  { id: "slideshow", label: "Photo slideshow", hint: "Changing photos, or just one", icon: Images },
] as const

const EFFECT_LABELS: Record<PlainEffect, string> = {
  none: "None",
  glow: "Soft glow",
  shimmer: "Shimmer",
  drift: "Drifting colours",
  bokeh: "Floating lights",
  sparkles: "Sparkles",
}
const TRANSITION_LABELS: Record<SlideTransition, string> = { fade: "Fade", zoom: "Slow zoom", slide: "Slide in" }
const SPEEDS = [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]] as const

export function BackdropEditor({
  value,
  onChange,
  previewContent,
  themeBackground = "#F5EFE5",
  themeLabel = "Site theme",
  showOverlay = true,
}: {
  value: Backdrop
  onChange: (v: Backdrop) => void
  /** What to draw on top of the preview (e.g. a title) */
  previewContent?: React.ReactNode
  /** What "Site theme" looks like in the preview */
  themeBackground?: string
  themeLabel?: string
  showOverlay?: boolean
}) {
  const set = (p: Partial<Backdrop>) => onChange({ ...value, ...p })
  const plain = (p: Partial<Backdrop["plain"]>) => set({ plain: { ...value.plain, ...p } })
  const marquee = (p: Partial<Backdrop["marquee"]>) => set({ marquee: { ...value.marquee, ...p } })
  const slide = (p: Partial<Backdrop["slideshow"]>) => set({ slideshow: { ...value.slideshow, ...p } })

  return (
    <div className="space-y-2.5">
      {/* Live preview */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#EADCCB]" style={{ background: themeBackground }}>
        <SceneBackdrop bg={value} />
        {previewContent && <div className="absolute inset-0 z-10 flex items-center justify-center">{previewContent}</div>}
        <span className="absolute left-2 top-2 z-10 rounded bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Preview</span>
      </div>

      {/* Kind */}
      <div className="grid grid-cols-3 gap-1.5">
        {TYPES.map(({ id, label, hint, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => set({ type: id })}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg border p-2 text-center transition-colors",
              value.type === id ? "border-[#A67C52] bg-[#FFF8F0] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] bg-white hover:bg-[#FFFCF8]",
            )}
          >
            <Icon className={cn("h-4 w-4", value.type === id ? "text-[#A67C52]" : "text-[#9CA3AF]")} />
            <span className="text-[12px] font-semibold leading-tight text-[#374151]">{label}</span>
            <span className="hidden text-[10px] leading-tight text-[#9CA3AF] sm:block">{hint}</span>
          </button>
        ))}
      </div>

      {value.type === "plain" && (
        <Group title="Plain background">
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">Template</span>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {(Object.keys(PLAIN_TEMPLATES) as PlainTemplate[]).map((t) => {
                const [a, b] = t === "custom" ? [value.plain.color1, value.plain.color2] : PLAIN_TEMPLATES[t].colors
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => plain({ template: t })}
                    className={cn("overflow-hidden rounded-md border text-left", value.plain.template === t ? "border-[#A67C52] ring-1 ring-[#A67C52]" : "border-[#E5E7EB]")}
                  >
                    <span
                      className="block h-8"
                      style={{ background: t === "theme" ? `repeating-linear-gradient(45deg, ${themeBackground} 0 6px, #fff 6px 12px)` : `linear-gradient(135deg, ${a || "#fff"}, ${b || a || "#fff"})` }}
                    />
                    <span className="block truncate px-1.5 py-1 text-[10.5px] font-semibold text-[#4B5563]">{t === "theme" ? themeLabel : PLAIN_TEMPLATES[t].label}</span>
                  </button>
                )
              })}
            </div>
          </div>
          {value.plain.template === "custom" && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <ColorField label="Colour 1" value={value.plain.color1} onChange={(color1) => plain({ color1 })} />
              <ColorField label="Colour 2" value={value.plain.color2} onChange={(color2) => plain({ color2 })} />
            </div>
          )}
          {value.plain.template !== "theme" && (
            <Slider label="Gradient direction" value={value.plain.angle} min={0} max={360} step={15} unit="°" onChange={(angle) => plain({ angle })} />
          )}
          <Choice label="Animation" value={value.plain.effect} options={PLAIN_EFFECTS.map((e) => [e, EFFECT_LABELS[e]] as const)} onChange={(effect) => plain({ effect })} />
          {value.plain.effect !== "none" && <Choice label="Speed" value={value.plain.speed} options={SPEEDS} onChange={(speed) => plain({ speed })} />}
        </Group>
      )}

      {value.type === "marquee" && (
        <Group title="Moving photos">
          <ImageList label="Photos (landscape works best)" value={value.marquee.images} onChange={(images) => marquee({ images })} max={24} prefer="landscape" />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Slider label="Rows" value={value.marquee.rows} min={1} max={4} onChange={(rows) => marquee({ rows })} />
            <Slider label="Space between photos" value={value.marquee.gap} min={0} max={30} unit="px" onChange={(gap) => marquee({ gap })} />
          </div>
          <Choice label="Speed" value={value.marquee.speed} options={SPEEDS} onChange={(speed) => marquee({ speed })} />
          <div className="grid gap-2 sm:grid-cols-3">
            <Toggle label="Rows go opposite ways" on={value.marquee.alternate} onChange={(alternate) => marquee({ alternate })} />
            <Toggle label="Tilted" on={value.marquee.tilt} onChange={(tilt) => marquee({ tilt })} />
            <Toggle label="Rounded corners" on={value.marquee.rounded} onChange={(rounded) => marquee({ rounded })} />
          </div>
        </Group>
      )}

      {value.type === "slideshow" && (
        <Group title="Photo slideshow">
          <Toggle
            label="One photo only"
            hint="Show just the first photo below — no changing"
            on={value.slideshow.single}
            onChange={(single) => slide({ single })}
          />
          <ImageList label={value.slideshow.single ? "Photo (only the first is used)" : "Photos (computers & tablets)"} value={value.slideshow.images} onChange={(images) => slide({ images })} max={16} prefer="landscape" />
          <ImageList label="Phone photos (optional, portrait — empty = use the ones above)" value={value.slideshow.mobileImages} onChange={(mobileImages) => slide({ mobileImages })} max={16} prefer="portrait" />
          {!value.slideshow.single && (
            <>
              <Choice label="Transition" value={value.slideshow.transition} options={SLIDE_TRANSITIONS.map((t) => [t, TRANSITION_LABELS[t]] as const)} onChange={(transition) => slide({ transition })} />
              <Slider label="Each photo stays" value={value.slideshow.seconds} min={2} max={30} unit=" s" onChange={(seconds) => slide({ seconds })} />
            </>
          )}
          {value.slideshow.single && (
            <Choice label="Effect on the photo" value={value.slideshow.transition} options={[["fade", "Still"], ["zoom", "Slow zoom"]] as const} onChange={(transition) => slide({ transition })} />
          )}
        </Group>
      )}

      {showOverlay && value.type !== "plain" && (
        <Group title="Tint over the photos (keeps text readable)">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <ColorField label="Tint colour" value={value.overlay.color} onChange={(color) => set({ overlay: { ...value.overlay, color } })} />
            <Slider label="Strength" value={value.overlay.strength} min={0} max={95} unit="%" onChange={(strength) => set({ overlay: { ...value.overlay, strength } })} />
          </div>
        </Group>
      )}
    </div>
  )
}
