"use client"

import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, ImageIcon, Loader2, Music, Plus, Trash2, Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { blobToBase64, compressImage } from "@/lib/image-compress"
import { MusicSourceField } from "@/components/site-content/music-field"
import { InfoTip } from "@/components/site-content/info-tip"
import { TIME_RE, fromIsoDate, fromIsoTime, isDisplayDate, toIsoDate, toIsoTime, weekday } from "@/lib/date-format"

/**
 * Form controls generated from the shape of the content: text, long text, images, audio,
 * colours, links, lists and nested groups.
 */

type Json = string | number | boolean | null | Json[] | { [k: string]: Json }

const IMAGE_RE = /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i
const AUDIO_RE = /\.(mp3|m4a|wav|ogg|aac)(\?.*)?$/i
const COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const IMAGE_KEYS = /^(image|images|img|src|photo|photos|picture|monogram|logo|background|decoration|qr)\d*$|image$|^(top|bottom)(left|right)$/i
const AUDIO_KEYS = /(music|audio|song)$/i
const COLOR_KEYS = /^(colou?rs?|hex)$/i

/** Fields with a fixed set of choices (key → [value, label]). */
const CHOICES: Record<string, [string, string][]> = {
  // Navigation menu photo crop
  imagePosition: [
    ["top", "Top of the photo"],
    ["35%", "Upper middle"],
    ["center", "Middle"],
    ["65%", "Lower middle"],
    ["bottom", "Bottom of the photo"],
  ],
  // Snap & Share photo tips (lib/snap-share-content.ts TIP_ICONS)
  icon: [
    ["heart", "Heart"],
    ["users", "People"],
    ["sparkles", "Sparkles"],
    ["clock", "Clock"],
    ["camera", "Camera"],
    ["sun", "Sun"],
    ["music", "Music"],
    ["star", "Star"],
    ["smile", "Smile"],
    ["gift", "Gift"],
  ],
  style: [
    ["soft", "Soft"],
    ["accent", "Highlighted"],
  ],
  imageAspect: [
    ["500/400", "Landscape (5:4)"],
    ["4/3", "Landscape (4:3)"],
    ["16/9", "Wide (16:9)"],
    ["677/369", "Wide banner"],
    ["1/1", "Square"],
    ["3/4", "Portrait (3:4)"],
  ],
}

type Kind = "image" | "audio" | "color" | "url" | "longtext" | "text" | "number" | "boolean" | "date" | "time" | "choice"

function kindOf(key: string, value: Json): Kind {
  if (typeof value === "boolean") return "boolean"
  if (typeof value === "number") return "number"
  const v = typeof value === "string" ? value : ""
  if (CHOICES[key]) return "choice"
  if (COLOR_RE.test(v) || (COLOR_KEYS.test(key) && !v)) return "color"
  if (/date$/i.test(key) && (!v || isDisplayDate(v))) return "date"
  if (/time$/i.test(key) && (!v || TIME_RE.test(v.trim()))) return "time"
  if (IMAGE_RE.test(v) || v.startsWith("https://lh3.googleusercontent.com/") || (IMAGE_KEYS.test(key) && (!v || v.startsWith("/")))) return "image"
  if (AUDIO_RE.test(v) || (AUDIO_KEYS.test(key) && (!v || v.startsWith("/")))) return "audio"
  if (/^https?:\/\//.test(v)) return "url"
  if (v.length > 70 || v.includes("\n") || /(description|story|note|text|message|answer|closing|instructions|bio|about)$/i.test(key)) return "longtext"
  return "text"
}

export function humanize(key: string): string {
  if (/^\d+$/.test(key)) return `Item ${Number(key) + 1}`
  return key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\bqr\b/gi, "QR")
    .replace(/\burl\b/gi, "URL")
    .replace(/^./, (c) => c.toUpperCase())
}

const inputClass =
  "block w-full min-w-0 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const labelClass = "mb-0.5 block text-[11px] font-semibold text-[#4B5563]"
const iconBtn =
  "flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#6B4423] disabled:opacity-30"

/** Empty copy of a value, used when adding a list item. */
function blankLike(value: Json): Json {
  if (typeof value === "string") return COLOR_RE.test(value) ? "#ffffff" : ""
  if (typeof value === "number") return 0
  if (typeof value === "boolean") return false
  if (Array.isArray(value)) return []
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blankLike(v)]))
  }
  return ""
}

function itemTitle(item: Json, index: number): string {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    for (const k of ["name", "title", "label", "question", "id", "heading"]) {
      const v = item[k]
      if (typeof v === "string" && v.trim()) return v.trim()
    }
  }
  return `Item ${index + 1}`
}

/* ---------- uploads ---------- */

async function uploadFile(file: File, kind: "image" | "audio"): Promise<string> {
  let payload: { data: string; mimeType: string }
  if (kind === "image") {
    payload =
      file.type === "image/gif" && file.size < 3_000_000
        ? { data: await blobToBase64(file), mimeType: file.type } // keep GIF animation
        : await compressImage(file, { maxDimension: 2400, maxBase64: 4_400_000 })
  } else {
    if (file.size > 3_300_000) throw new Error("Audio must be under about 3 MB.")
    payload = { data: await blobToBase64(file), mimeType: file.type === "audio/mp3" ? "audio/mpeg" : file.type || "audio/mpeg" }
  }
  const res = await fetch("/api/site-assets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, ...payload }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error || "Upload failed")
  return data.url as string
}

export function AssetField({ value, onChange, kind }: { value: string; onChange: (v: string) => void; kind: "image" | "audio" }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [broken, setBroken] = useState(false)

  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      onChange(await uploadFile(file, kind))
      setBroken(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex gap-3">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-[repeating-conic-gradient(#f3f4f6_0%_25%,#fff_0%_50%)] bg-[length:14px_14px]">
        {kind === "image" && value && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-contain" onError={() => setBroken(true)} onLoad={() => setBroken(false)} />
        ) : kind === "audio" ? (
          <Music className="h-6 w-6 text-[#9CA3AF]" />
        ) : (
          <ImageIcon className="h-6 w-6 text-[#9CA3AF]" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#A67C52] px-3 text-xs font-semibold text-white hover:bg-[#8B6542] disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="h-8 rounded-lg border border-[#E5E7EB] px-2.5 text-xs text-[#6B7280] hover:bg-gray-50">
              Remove
            </button>
          )}
        </div>
        <input
          className={cn(inputClass, "h-8 py-1 text-xs")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={kind === "image" ? "/path/image.png or https://…" : "/music/song.mp3 or https://…"}
        />
        {kind === "audio" && value && <audio src={value} controls preload="none" className="h-8 w-full" />}
        {error && <p className="text-xs text-red-600">{error}</p>}
        {broken && kind === "image" && value && <p className="text-xs text-amber-600">Image can&apos;t be previewed — check the path.</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={kind === "image" ? "image/*" : "audio/*"}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ""
        }}
      />
    </div>
  )
}

/* ---------- single values ---------- */

function ScalarField({ fieldKey, value, onChange }: { fieldKey: string; value: Json; onChange: (v: Json) => void }) {
  const kind = kindOf(fieldKey, value)
  const str = typeof value === "string" ? value : String(value ?? "")

  if (fieldKey === "backgroundMusic") {
    return (
      <MusicSourceField
        value={str}
        onChange={onChange}
        renderUpload={(v, set) => <AssetField value={v} onChange={set} kind="audio" />}
      />
    )
  }

  switch (kind) {
    case "choice": {
      const options = CHOICES[fieldKey]
      return (
        <select className={inputClass} value={str} onChange={(e) => onChange(e.target.value)}>
          {!options.some(([v]) => v === str) && <option value={str}>{str || "—"}</option>}
          {options.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      )
    }
    case "date":
      return (
        <div>
          <input type="date" className={inputClass} value={toIsoDate(str)} onChange={(e) => onChange(fromIsoDate(e.target.value))} />
          {str && <span className="mt-1 block text-[11px] text-[#9CA3AF]">{weekday(str)} · shown as “{str}”</span>}
        </div>
      )
    case "time":
      return <input type="time" className={inputClass} value={toIsoTime(str)} onChange={(e) => onChange(fromIsoTime(e.target.value))} />
    case "boolean":
      if (fieldKey === "show" || fieldKey === "visible") {
        return <EyeToggle size="md" visible={!!value} onToggle={() => onChange(!value)} />
      }
      return (
        <label className="inline-flex items-center gap-2 text-sm text-[#374151]">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#A67C52]" />
          {value ? "Yes" : "No"}
        </label>
      )
    case "number":
      return <input type="number" className={inputClass} value={Number(value)} onChange={(e) => onChange(Number(e.target.value))} />
    case "color":
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={!str ? "#ffffff" : str.length === 4 ? `#${str[1]}${str[1]}${str[2]}${str[2]}${str[3]}${str[3]}` : str.slice(0, 7)}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="h-9 w-12 shrink-0 cursor-pointer rounded border border-[#E5E7EB] bg-white p-0.5"
          />
          <input className={cn(inputClass, "font-mono")} value={str} onChange={(e) => onChange(e.target.value)} />
        </div>
      )
    case "image":
    case "audio":
      return <AssetField value={str} onChange={onChange} kind={kind} />
    case "longtext":
      return (
        <textarea
          className={cn(inputClass, "resize-y leading-relaxed")}
          rows={Math.min(10, Math.max(2, Math.ceil(str.length / 70) + str.split("\n").length - 1))}
          value={str}
          onChange={(e) => onChange(e.target.value)}
        />
      )
    default:
      return <input className={inputClass} type={kind === "url" ? "url" : "text"} value={str} onChange={(e) => onChange(e.target.value)} />
  }
}

/* ---------- visibility (eye) ---------- */

/** Lists whose items the page can hide (dot path without indexes) — keep in sync with the renderers. */
const HIDEABLE_LISTS = new Set(["detailsSection.attire.cards", "detailsSection.attire.cards.groups", "detailsSection.reminders.items"])
const plainPath = (path: string) => path.split(".").filter((p) => !/^\d+$/.test(p)).join(".")

export function EyeToggle({ visible, onToggle, size = "sm" }: { visible: boolean; onToggle: () => void; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // works inside <summary> without opening/closing it
        e.preventDefault()
        e.stopPropagation()
        onToggle()
      }}
      aria-pressed={visible}
      title={visible ? "Visible on the page — click to hide" : "Hidden from the page — click to show"}
      aria-label={visible ? "Hide from the page" : "Show on the page"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded-md transition-colors",
        size === "md" ? "h-8 px-2 text-xs font-semibold" : "h-7 w-7",
        visible ? "text-[#A67C52] hover:bg-[#FFF8F0]" : "bg-[#F3F4F6] text-[#9CA3AF] hover:text-[#6B4423]",
      )}
    >
      {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
      {size === "md" && <span>{visible ? "Shown" : "Hidden"}</span>}
    </button>
  )
}

/* ---------- lists ---------- */

function ListField({ fieldKey, path, value, onChange, depth }: { fieldKey: string; path: string; value: Json[]; onChange: (v: Json) => void; depth: number }) {
  // empty colour lists still add colour pickers
  const template = value[0] ?? (/colou?rs?$/i.test(fieldKey) ? "#FFFFFF" : "")
  const isObjects = value.length > 0 && value.every((v) => v && typeof v === "object" && !Array.isArray(v))
  const [open, setOpen] = useState<number | null>(null)

  const move = (i: number, d: number) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i))
  const add = () => {
    onChange([...value, blankLike(template)])
    if (isObjects) setOpen(value.length)
  }
  const singular = humanize(fieldKey).replace(/s$/, "")
  const hideable = isObjects && HIDEABLE_LISTS.has(plainPath(path))

  return (
    <div className="space-y-1.5">
      {value.map((item, i) =>
        isObjects ? (
          <div key={i} className={cn("rounded-lg border bg-white", hideable && (item as Record<string, Json>).hidden ? "border-dashed border-[#D1D5DB] opacity-60" : "border-[#E5E7EB]")}>
            <div className="flex items-center gap-1 px-2 py-1.5">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open === i && "rotate-180")} />
                <span className="truncate text-sm font-medium text-[#374151]">{itemTitle(item, i)}</span>
                {hideable && (item as Record<string, Json>).hidden === true && (
                  <span className="shrink-0 rounded-full bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280]">Hidden</span>
                )}
              </button>
              {hideable && (
                <EyeToggle
                  visible={(item as Record<string, Json>).hidden !== true}
                  onToggle={() =>
                    onChange(value.map((x, j) => (j === i ? { ...(x as Record<string, Json>), hidden: (x as Record<string, Json>).hidden !== true } : x)))
                  }
                />
              )}
              <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
              <button type="button" className={iconBtn} disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
              <button type="button" className={cn(iconBtn, "hover:text-red-600")} onClick={() => remove(i)} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            {open === i && (
              <div className="border-t border-[#F3F4F6] p-2.5">
                <ObjectFields path={`${path}.${i}`} value={item as Record<string, Json>} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} depth={depth + 1} />
              </div>
            )}
          </div>
        ) : (
          <div key={i} className="flex items-start gap-1">
            <div className="min-w-0 flex-1">
              <ScalarField fieldKey={fieldKey} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
            </div>
            <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" className={iconBtn} disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
            <button type="button" className={cn(iconBtn, "hover:text-red-600")} onClick={() => remove(i)} aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ),
      )}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
      >
        <Plus className="h-3.5 w-3.5" /> Add {singular.toLowerCase()}
      </button>
    </div>
  )
}

/* ---------- objects / any value ---------- */

export function ObjectFields({
  value,
  onChange,
  depth = 0,
  path = "",
}: {
  value: Record<string, Json>
  onChange: (v: Record<string, Json>) => void
  depth?: number
  /** dot path of this object in the content, for the ⓘ notes */
  path?: string
}) {
  return (
    <div className="space-y-2.5">
      {Object.entries(value).filter(([key]) => key !== "hidden").map(([key, v]) => (
        <ValueField key={key} fieldKey={key} path={path ? `${path}.${key}` : key} value={v} depth={depth} onChange={(nv) => onChange({ ...value, [key]: nv })} />
      ))}
    </div>
  )
}

export function ValueField({
  fieldKey,
  value,
  onChange,
  depth = 0,
  path = fieldKey,
}: {
  fieldKey: string
  value: Json
  onChange: (v: Json) => void
  depth?: number
  path?: string
}) {
  const label = humanize(fieldKey)
  const labelRow = (
    <span className={cn(labelClass, "flex items-center gap-1.5")}>
      {label}
      <InfoTip path={path} />
    </span>
  )

  if (Array.isArray(value)) {
    return (
      <div>
        {labelRow}
        <ListField fieldKey={fieldKey} path={path} value={value} onChange={onChange} depth={depth} />
      </div>
    )
  }

  if (value && typeof value === "object") {
    return (
      <details open={depth === 0} className="group rounded-lg border border-[#EADCCB] bg-[#FFFCF8]">
        <summary className="flex cursor-pointer list-none items-center justify-between px-2.5 py-1.5 text-[13px] font-semibold text-[#6B4423]">
          <span className="flex items-center gap-1.5">
            {label}
            <InfoTip path={path} />
          </span>
          <ChevronDown className="h-4 w-4 text-[#A67C52] transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-[#F3E8DC] p-2.5">
          <ObjectFields path={path} value={value} onChange={onChange as (v: Record<string, Json>) => void} depth={depth + 1} />
        </div>
      </details>
    )
  }

  return (
    <div>
      {labelRow}
      <ScalarField fieldKey={fieldKey} value={value} onChange={onChange} />
    </div>
  )
}

export type { Json }
