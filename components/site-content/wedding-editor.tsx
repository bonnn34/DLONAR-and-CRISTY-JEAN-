"use client"

import { CalendarDays, Clock, MapPin, Plus, Quote, X } from "lucide-react"
import { InfoTip } from "@/components/site-content/info-tip"
import { ObjectFields, type Json } from "@/components/site-content/fields"
import { fromIsoDate, fromIsoTime, toIsoDate, toIsoTime, weekday } from "@/lib/date-format"

const inputClass =
  "block w-full min-w-0 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"

const KNOWN = ["date", "time", "venue", "tagline", "theme", "motif"]

function Field({ label, path, icon: Icon, children, hint }: { label: string; path: string; icon?: typeof MapPin; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]">
        {Icon && <Icon className="h-3.5 w-3.5 text-[#A67C52]" />}
        {label}
        <InfoTip path={path} />
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-[#9CA3AF]">{hint}</span>}
    </div>
  )
}

function MotifColors({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const colors = value.match(/#[0-9a-f]{3,8}\b/gi) ?? []
  const save = (list: string[]) => onChange(list.join(", "))
  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((c, i) => (
        <span key={`${c}-${i}`} className="group relative">
          <label className="block h-11 w-11 cursor-pointer overflow-hidden rounded-full border-2 border-white shadow-md ring-1 ring-black/10" style={{ background: c }} title={c}>
            <input
              type="color"
              value={c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c.slice(0, 7)}
              onChange={(e) => save(colors.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)))}
              className="h-full w-full cursor-pointer opacity-0"
            />
          </label>
          <button
            type="button"
            onClick={() => save(colors.filter((_, j) => j !== i))}
            className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#374151] text-white opacity-0 shadow transition-opacity group-hover:opacity-100 focus:opacity-100"
            aria-label={`Remove ${c}`}
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => save([...colors, "#E4C5B2"])}
        className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed border-[#D1D5DB] text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
        aria-label="Add colour"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

export function WeddingEditor({ value, onChange }: { value: Record<string, Json>; onChange: (v: Json) => void }) {
  const str = (k: string) => (typeof value[k] === "string" ? (value[k] as string) : "")
  const set = (k: string, v: Json) => onChange({ ...value, [k]: v })
  const others = Object.fromEntries(Object.entries(value).filter(([k]) => !KNOWN.includes(k)))
  const date = str("date")

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3 sm:p-4">
        <h4 className="mb-3 text-sm font-semibold text-[#6B4423]">When &amp; where</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Wedding date" path="wedding.date" icon={CalendarDays} hint={date ? `${weekday(date)} · saved as “${date}”` : undefined}>
            <input type="date" className={inputClass} value={toIsoDate(date)} onChange={(e) => set("date", fromIsoDate(e.target.value))} />
          </Field>
          <Field label="Time" path="wedding.time" icon={Clock}>
            <input type="time" className={inputClass} value={toIsoTime(str("time"))} onChange={(e) => set("time", fromIsoTime(e.target.value))} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Venue" path="wedding.venue" icon={MapPin}>
              <input className={inputClass} value={str("venue")} onChange={(e) => set("venue", e.target.value)} placeholder="e.g. Greenleaf Hotel Gensan - Pandan Hall A" />
            </Field>
          </div>
        </div>
        <p className="mt-3 rounded-lg bg-white px-3 py-2 text-[11px] leading-snug text-[#6B7280] ring-1 ring-[#F3E8DC]">
          The countdown and the Details cards use the <b>Ceremony</b> and <b>Reception</b> tabs — update those too if the date changes.
        </p>
      </section>

      <section className="rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3 sm:p-4">
        <h4 className="mb-3 text-sm font-semibold text-[#6B4423]">Words</h4>
        <div className="space-y-3">
          <Field label="Tagline" path="wedding.tagline" icon={Quote}>
            <input className={inputClass} value={str("tagline")} onChange={(e) => set("tagline", e.target.value)} placeholder="are getting married!" />
          </Field>
          <Field label="Theme description" path="wedding.theme">
            <textarea className={`${inputClass} resize-y leading-relaxed`} rows={3} value={str("theme")} onChange={(e) => set("theme", e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3 sm:p-4">
        <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-[#6B4423]">
          Motif colours <InfoTip path="wedding.motif" />
        </h4>
        <p className="mb-3 text-[11px] text-[#9CA3AF]">Tap a colour to change it, hover for ×, or add more. (Page colours are in Theme &amp; Colours.)</p>
        <MotifColors value={str("motif")} onChange={(v) => set("motif", v)} />
      </section>

      {Object.keys(others).length > 0 && (
        <ObjectFields path="wedding" value={others} onChange={(v) => onChange({ ...value, ...v })} depth={1} />
      )}
    </div>
  )
}
