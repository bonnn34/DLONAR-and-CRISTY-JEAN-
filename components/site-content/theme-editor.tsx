"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { Check, Monitor, Palette, Smartphone, Sparkles, Type, Waves } from "lucide-react"
import { cn } from "@/lib/utils"
import { InfoTip } from "@/components/site-content/info-tip"
import { TEXT_SIZES, THEME_PRESETS, normalizeTheme, type Theme, type ThemeColors } from "@/lib/theme"

const Silk = dynamic(() => import("@/components/silk"), { ssr: false })

const COLOR_FIELDS: { key: keyof ThemeColors; label: string; hint: string }[] = [
  { key: "card", label: "Card background", hint: "Panels that hold each section's content" },
  { key: "heading", label: "Headings", hint: "Main titles inside cards" },
  { key: "label", label: "Labels", hint: "Small headings, captions and labels" },
  { key: "text", label: "Body text", hint: "Paragraphs and details" },
  { key: "script", label: "Script accents", hint: "Handwritten-style words" },
  { key: "accent", label: "Buttons & icons", hint: "Buttons, icons and decorative lines" },
  { key: "border", label: "Borders & tints", hint: "Card borders and soft tinted areas" },
  { key: "onBackground", label: "Text on background", hint: "Section titles placed directly on the silk" },
]

function ColorRow({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-3 rounded-lg border border-[#F3F4F6] bg-white p-2 transition-colors hover:border-[#EADCCB]">
      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-black/10 shadow-inner" style={{ background: value }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-[#374151]">{label}</span>
        <span className="block truncate text-[11px] text-[#9CA3AF]">{hint}</span>
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[5.5rem] shrink-0 rounded-md border border-[#E5E7EB] px-2 py-1 font-mono text-xs uppercase text-[#4B5563] focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
        aria-label={`${label} hex colour`}
      />
    </label>
  )
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  format: (v: number) => string
}) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-xs font-semibold text-[#4B5563]">
        {label}
        <span className="font-normal tabular-nums text-[#9CA3AF]">{format(value)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#A67C52]" />
    </label>
  )
}

function Panel({ icon: Icon, title, info, children }: { icon: typeof Palette; title: string; info: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3 sm:p-4">
      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#6B4423]">
        <Icon className="h-4 w-4 text-[#A67C52]" /> {title}
        <InfoTip path={info} />
      </h4>
      {children}
    </section>
  )
}

/** Mini mock of the invitation using the chosen theme. */
function Preview({ theme, device, compact }: { theme: Theme; device: "phone" | "desktop"; compact?: boolean }) {
  const { colors: c, silk } = theme
  const scale = TEXT_SIZES.find((t) => t.id === theme.textSize)?.scale ?? 1
  return (
    <div
      className={cn(
        "relative mx-auto overflow-hidden border border-[#E5E7EB] shadow-sm transition-[width,height,border-radius] duration-300",
        device === "phone" ? "w-[13.5rem] rounded-[1.6rem] border-[5px] border-[#1F2937]" : "w-full rounded-xl",
        compact ? "h-44" : device === "phone" ? "h-[22rem]" : "h-72",
      )}
      style={{ fontSize: `${scale * (device === "phone" ? 0.86 : 1)}rem` }}
    >
      <div className="absolute inset-0" style={{ background: silk.color }}>
        {silk.enabled && (
          <Silk speed={silk.speed} scale={silk.scale} color={silk.color} noiseIntensity={silk.noise} rotation={silk.rotation} fps={60} />
        )}
      </div>
      <div className="relative flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
        <p className="font-serif text-[1.6em] leading-none" style={{ color: c.onBackground, textShadow: "0 2px 8px rgba(0,0,0,.25)" }}>
          Our Wedding
        </p>
        <div
          className="w-full max-w-[17rem] rounded-xl p-4 shadow-lg"
          style={{ background: c.card, border: `1px solid color-mix(in srgb, ${c.border} 18%, transparent)` }}
        >
          <p className="text-[0.62em] font-semibold uppercase tracking-[0.2em]" style={{ color: c.label }}>The Ceremony</p>
          <p className="mt-1 text-[1.05em] font-bold uppercase tracking-wide" style={{ color: c.heading }}>October 11, 2026</p>
          <p className="font-serif text-[1.15em]" style={{ color: c.script }}>with love</p>
          {!compact && (
            <p className="mt-1 text-[0.75em] leading-snug" style={{ color: c.text }}>Join us as we celebrate our special day with family and friends.</p>
          )}
          <span className="mt-3 inline-block rounded-sm px-3 py-1.5 text-[0.62em] font-semibold uppercase tracking-[0.18em] text-white" style={{ background: c.accent }}>
            RSVP
          </span>
        </div>
      </div>
    </div>
  )
}

export function ThemeEditor({ value, onChange }: { value: unknown; onChange: (v: Theme) => void }) {
  const theme = normalizeTheme(value)
  const set = (patch: Partial<Theme>) => onChange({ ...theme, ...patch })
  const setColor = (key: keyof ThemeColors, v: string) => set({ preset: "custom", colors: { ...theme.colors, [key]: v } })
  const setSilk = (patch: Partial<Theme["silk"]>) => set({ silk: { ...theme.silk, ...patch } })
  const [device, setDevice] = useState<"phone" | "desktop">("phone")

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      {/* Phones/tablets: compact preview pinned at the top while you scroll the controls */}
      <div className="sticky top-0 z-20 -mx-3 border-b border-[#F3F4F6] bg-white/95 px-3 py-2 backdrop-blur xl:hidden">
        <Preview theme={theme} device="desktop" compact />
      </div>

      <div className="space-y-4">
        <Panel icon={Sparkles} title="Colour presets" info="theme">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {THEME_PRESETS.map((p) => {
              const active = theme.preset === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => set({ preset: p.id, colors: p.colors, silk: { ...theme.silk, color: p.silk } })}
                  className={cn(
                    "relative overflow-hidden rounded-lg border bg-white p-2 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                    active ? "border-[#A67C52] ring-2 ring-[#A67C52]/30" : "border-[#E5E7EB]",
                  )}
                >
                  <span className="flex h-8 overflow-hidden rounded-md">
                    {[p.silk, p.colors.card, p.colors.heading, p.colors.accent, p.colors.script].map((c, i) => (
                      <span key={i} className="flex-1" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="mt-1.5 block truncate text-xs font-medium text-[#374151]">{p.label}</span>
                  {active && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#A67C52] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          {theme.preset === "custom" && <p className="mt-2 text-[11px] text-[#9CA3AF]">Custom colours — pick a preset to start over.</p>}
        </Panel>

        <Panel icon={Palette} title="Colours" info="theme.colors">
          <div className="grid gap-2 sm:grid-cols-2">
            {COLOR_FIELDS.map((f) => (
              <ColorRow key={f.key} label={f.label} hint={f.hint} value={theme.colors[f.key]} onChange={(v) => setColor(f.key, v)} />
            ))}
          </div>
        </Panel>

        <Panel icon={Waves} title="Background (silk)" info="theme.silk">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-white p-0.5">
                {[
                  [true, "Animated silk"],
                  [false, "Solid colour"],
                ].map(([on, label]) => (
                  <button
                    key={String(on)}
                    type="button"
                    onClick={() => setSilk({ enabled: on as boolean })}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-semibold",
                      theme.silk.enabled === on ? "bg-[#A67C52] text-white" : "text-[#6B7280] hover:text-[#6B4423]",
                    )}
                  >
                    {label as string}
                  </button>
                ))}
              </div>
              <ColorRow label="Background colour" hint="Silk colour or solid fill" value={theme.silk.color} onChange={(v) => setSilk({ color: v })} />
            </div>
            {theme.silk.enabled && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Slider label="Speed" value={theme.silk.speed} min={0} max={15} step={0.5} onChange={(v) => setSilk({ speed: v })} format={(v) => (v === 0 ? "Still" : `${v}`)} />
                <Slider label="Wave size" value={theme.silk.scale} min={0.3} max={2} step={0.05} onChange={(v) => setSilk({ scale: v })} format={(v) => `${v.toFixed(2)}×`} />
                <Slider label="Angle" value={theme.silk.rotation} min={-3.1} max={3.1} step={0.05} onChange={(v) => setSilk({ rotation: v })} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
                <Slider label="Grain" value={theme.silk.noise} min={0} max={1} step={0.05} onChange={(v) => setSilk({ noise: v })} format={(v) => `${Math.round(v * 100)}%`} />
              </div>
            )}
          </div>
        </Panel>

        <Panel icon={Type} title="Text size" info="theme.textSize">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TEXT_SIZES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => set({ textSize: t.id })}
                className={cn(
                  "rounded-lg border bg-white px-2 py-2.5 text-center transition-colors",
                  theme.textSize === t.id ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423] ring-2 ring-[#A67C52]/25" : "border-[#E5E7EB] text-[#4B5563] hover:border-[#EADCCB]",
                )}
              >
                <span className="block font-serif leading-none" style={{ fontSize: `${t.scale * 1.4}rem` }}>Aa</span>
                <span className="mt-1 block text-xs font-medium">{t.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[#9CA3AF]">Scales text and spacing on the invitation only (not the dashboard).</p>
        </Panel>
      </div>

      <div className="hidden xl:sticky xl:top-4 xl:block xl:self-start">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" /> Live preview
          </span>
          <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-white p-0.5">
            {(
              [
                ["phone", Smartphone],
                ["desktop", Monitor],
              ] as const
            ).map(([id, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                className={cn("rounded-md p-1.5", device === id ? "bg-[#A67C52] text-white" : "text-[#6B7280] hover:text-[#6B4423]")}
                aria-label={`${id} preview`}
                aria-pressed={device === id}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
        <Preview theme={theme} device={device} />
        <p className="mt-2 text-[11px] leading-snug text-[#9CA3AF]">Updates as you change anything. Save, then refresh the invitation to see it everywhere.</p>
      </div>
    </div>
  )
}
