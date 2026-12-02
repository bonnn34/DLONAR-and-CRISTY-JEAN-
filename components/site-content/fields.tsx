"use client"

import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, ImageIcon, Loader2, Music, Plus, Trash2, Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { blobToBase64, compressImage } from "@/lib/image-compress"
import { MusicSourceField } from "@/components/site-content/music-field"
import { PhotoLibraryButton, libraryTabFor, type LibraryTab } from "@/components/site-content/photo-library"
import { InfoTip } from "@/components/site-content/info-tip"
import { VideoField } from "@/components/site-content/video-field"
import { TIME_RE, fromIsoDate, fromIsoTime, isDisplayDate, toIsoDate, toIsoTime, weekday } from "@/lib/date-format"

/**
 * Form controls generated from the shape of the content: text, long text, images, audio,
 * colours, links, lists and nested groups.
 */

type Json = string | number | boolean | null | Json[] | { [k: string]: Json }

const IMAGE_RE = /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i
const AUDIO_RE = /\.(mp3|m4a|wav|ogg|aac)(\?.*)?$/i
const VIDEO_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i
const COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const IMAGE_KEYS = /^(image|images|img|src|photo|photos|picture|monogram|logo|background|decoration|qr|poster)\d*$|image$|^(top|bottom)(left|right)$/i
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

type Kind = "image" | "audio" | "video" | "color" | "url" | "longtext" | "text" | "number" | "boolean" | "date" | "time" | "choice"

function kindOf(key: string, value: Json): Kind {
  if (typeof value === "boolean") return "boolean"
  if (typeof value === "number") return "number"
  const v = typeof value === "string" ? value : ""
  if (CHOICES[key]) return "choice"
  if (COLOR_RE.test(v) || (COLOR_KEYS.test(key) && !v)) return "color"
  if (/date$/i.test(key) && (!v || isDisplayDate(v))) return "date"
  if (/time$/i.test(key) && (!v || TIME_RE.test(v.trim()))) return "time"
  // video fields take YouTube links, files and video links
  if (VIDEO_RE.test(v) || /video$/i.test(key)) return "video"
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

export function AssetField({
  value,
  onChange,
  kind,
  prefer,
}: {
  value: string
  onChange: (v: string) => void
  kind: "image" | "audio"
  /** Media-library tab to open on (portrait, landscape, decorations…) */
  prefer?: LibraryTab
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [broken, setBroken] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [showLink, setShowLink] = useState(false)
  const isImage = kind === "image"

  const pick = async (file: File | undefined) => {
    if (!file) return
    if (isImage ? !file.type.startsWith("image/") : !file.type.startsWith("audio/")) {
      setError(isImage ? "That file isn't an image — use JPG, PNG, WebP or GIF." : "That file isn't an audio file — use MP3 or M4A.")
      return
    }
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

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (!busy) pick(e.dataTransfer.files?.[0])
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (!dragging) setDragging(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={onDrop}
      className={cn(
        "relative flex gap-3 rounded-lg border border-dashed p-2 transition-colors",
        dragging ? "border-[#A67C52] bg-[#FFF8F0]" : "border-[#E5E7EB] bg-white",
      )}
    >
      {/* preview — click to choose a file */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        title={value ? "Click to replace" : "Click to upload"}
        className={cn(
          "group relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E5E7EB] bg-[repeating-conic-gradient(#f3f4f6_0%_25%,#fff_0%_50%)] bg-[length:14px_14px]",
          isImage ? "h-24 w-24 sm:h-28 sm:w-28" : "h-16 w-16",
        )}
      >
        {isImage && value && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-contain" onError={() => setBroken(true)} onLoad={() => setBroken(false)} />
        ) : kind === "audio" ? (
          <Music className="h-6 w-6 text-[#9CA3AF]" />
        ) : (
          <span className="flex flex-col items-center gap-1 px-1 text-center text-[10px] font-medium leading-tight text-[#9CA3AF]">
            <ImageIcon className="h-6 w-6" />
            {broken ? "Image not found" : "No image"}
          </span>
        )}
        {busy ? (
          <span className="absolute inset-0 flex items-center justify-center bg-white/75">
            <Loader2 className="h-5 w-5 animate-spin text-[#A67C52]" />
          </span>
        ) : (
          <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
            {value ? "Replace" : "Upload"}
          </span>
        )}
      </button>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#A67C52] px-3 text-xs font-semibold text-white hover:bg-[#8B6542] disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {busy ? "Uploading…" : value ? "Replace" : "Upload"}
          </button>
          <PhotoLibraryButton
            kind={kind}
            prefer={prefer}
            value={value}
            onChoose={(src) => {
              onChange(src)
              setBroken(false)
              setError(null)
            }}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("")
                setBroken(false)
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 text-xs text-[#6B7280] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </div>

        <p className="text-[11px] leading-snug text-[#9CA3AF]">
          {dragging
            ? "Drop the file to upload it"
            : isImage
              ? "Drag a photo here, or click Upload. JPG, PNG, WebP or GIF — big photos are resized automatically."
              : "Drag an audio file here, or click Upload. MP3 or M4A, up to about 3 MB."}
        </p>

        {showLink || (value && !value.startsWith("data:")) ? (
          <input
            className={cn(inputClass, "h-8 py-1 font-mono text-[11px] text-[#6B7280]")}
            value={value}
            onChange={(e) => {
              onChange(e.target.value)
              setBroken(false)
            }}
            placeholder={isImage ? "/path/image.png or https://…" : "/music/song.mp3 or https://…"}
            aria-label={isImage ? "Image link" : "Audio link"}
          />
        ) : (
          <button type="button" onClick={() => setShowLink(true)} className="text-[11px] font-medium text-[#A67C52] hover:underline">
            Or paste a link
          </button>
        )}

        {kind === "audio" && value && <audio src={value} controls preload="none" className="h-8 w-full" />}
        {error && <p className="text-xs text-red-600">{error}</p>}
        {broken && isImage && value && (
          <p className="text-xs text-amber-600">This image can&apos;t be found — upload a new one, choose from the library, or check the link.</p>
        )}
      </div>

      {dragging && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-[#FFF8F0]/80 text-xs font-semibold text-[#A67C52]">
          <Upload className="mr-1.5 h-4 w-4" /> Drop to upload
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={isImage ? "image/*" : "audio/*"}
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
        renderUpload={(v, set) => <AssetField value={v} onChange={set} kind="audio" prefer="music" />}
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
    case "video":
      return <VideoField value={str} onChange={onChange} />
    case "image":
    case "audio":
      return <AssetField value={str} onChange={onChange} kind={kind} prefer={libraryTabFor(fieldKey)} />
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

/** Clearer labels than the field name, by content path (list indexes left out). */
const FIELD_LABELS: Record<string, string> = {
  "detailsSection.attire.cards.title": "Card title (e.g. Guests)",
  "detailsSection.attire.cards.image": "Attire photo",
  "detailsSection.attire.cards.imageAspect": "Photo shape",
  "detailsSection.attire.cards.paletteTitle": "Palette heading (e.g. Dress Code Palette)",
  "detailsSection.attire.cards.paletteSubtitle": "Script line under the heading (e.g. Long Gown and Barong Tagalog)",
  "detailsSection.attire.cards.paletteLabel": "Small heading above the note (e.g. Color Guide)",
  "detailsSection.attire.cards.paletteNote": "Note (e.g. Please refer to the exact colors below)",
  "detailsSection.attire.cards.palette": "Colour swatches",
  "detailsSection.attire.cards.palette.name": "Colour name (e.g. Purple Orchid)",
  "detailsSection.attire.cards.palette.hex": "Colour",
  "detailsSection.attire.cards.groups": "Who wears what (e.g. Ladies, Gentlemen)",
  "detailsSection.attire.cards.groups.label": "Group name (e.g. Ladies)",
  "detailsSection.attire.cards.groups.description": "What to wear",
  "detailsSection.attire.cards.groups.highlight": "Words to show bold and underlined",
  "detailsSection.attire.cards.groups.colors": "Small colour strip (optional)",
}

/** Labels shared by the video sections (Couple Video, Prewedding Film). */
for (const g of ["coupleVideo", "preweddingFilm"]) {
  FIELD_LABELS[`${g}.eyebrow`] = "Small line above the title (optional)"
  FIELD_LABELS[`${g}.title`] = "Title"
  FIELD_LABELS[`${g}.subtitle`] = "Script line under the title"
  FIELD_LABELS[`${g}.intro`] = "Text under the title"
  FIELD_LABELS[`${g}.video`] = "Video — YouTube link, upload, or choose one"
  FIELD_LABELS[`${g}.poster`] = "Cover picture before it plays (optional)"
  FIELD_LABELS[`${g}.caption`] = "Caption under the video"
}

/** "Add …" button text for lists whose field name reads oddly. */
const ADD_LABELS: Record<string, string> = {
  "detailsSection.attire.cards": "attire card",
  "detailsSection.attire.cards.palette": "colour",
  "detailsSection.attire.cards.groups": "group",
  "detailsSection.attire.cards.groups.colors": "colour",
}

/** What a new item looks like in lists that can start empty (otherwise "Add" would add a bare text box). */
const PALETTE_COLOR: Json = { name: "", hex: "#FFFFFF" }
const ATTIRE_GROUP: Json = { label: "", description: "", highlight: "", colors: [] }
const LIST_TEMPLATES: Record<string, Json> = {
  "detailsSection.attire.cards": {
    title: "",
    image: "",
    imageAspect: "500/400",
    paletteTitle: "Dress Code Palette",
    paletteSubtitle: "",
    paletteLabel: "Color Guide",
    paletteNote: "Please refer to the exact colors below for dress code.",
    palette: [PALETTE_COLOR],
    groups: [ATTIRE_GROUP],
  },
  "detailsSection.attire.cards.palette": PALETTE_COLOR,
  "detailsSection.attire.cards.groups": ATTIRE_GROUP,
}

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
  const known = LIST_TEMPLATES[plainPath(path)]
  // empty colour lists still add colour pickers
  const template = known ?? value[0] ?? (/colou?rs?$/i.test(fieldKey) ? "#FFFFFF" : "")
  const isObjects =
    (known !== undefined && typeof known === "object") ||
    (value.length > 0 && value.every((v) => v && typeof v === "object" && !Array.isArray(v)))
  const [open, setOpen] = useState<number | null>(null)

  const move = (i: number, d: number) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i))
  const add = () => {
    // known lists start from their template as is (keeps "Color Guide", one colour, one group…)
    onChange([...value, known !== undefined ? structuredClone(known) : blankLike(template)])
    if (isObjects) setOpen(value.length)
  }
  const singular = ADD_LABELS[plainPath(path)] ?? humanize(fieldKey).replace(/s$/, "")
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
  const label = FIELD_LABELS[plainPath(path)] ?? humanize(fieldKey)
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
