"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Check, Images, Loader2, Music, Pause, Play, X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Media library: pick a photo, decoration or song that is already on the site (public/…)
 * instead of uploading a new one. Each field opens on the fitting tab — music fields only show
 * songs, phone images open on Portrait, link previews on Landscape, corners/icons on Decorations.
 * The list comes from public/images/library.json, written by `pnpm images:webp`.
 */

export type LibraryTab = "portrait" | "landscape" | "details" | "decorations" | "defaults" | "music"

type Library = Record<"mobile" | "desktop" | "details" | "decorations" | "defaults" | "music", string[]> & {
  sizes?: Record<string, [number, number]>
}

const TABS: { key: LibraryTab; list: keyof Omit<Library, "sizes">; label: string; hint: string }[] = [
  { key: "portrait", list: "mobile", label: "Portrait", hint: "Tall photos — best for phones, love story, envelope and gallery" },
  { key: "landscape", list: "desktop", label: "Landscape", hint: "Wide photos — best for desktop backgrounds, banners and link previews" },
  { key: "details", list: "details", label: "Venues", hint: "Ceremony, reception and other extra photos" },
  { key: "decorations", list: "decorations", label: "Decorations", hint: "Corner flowers, name artwork, icons, ribbons, monogram, QR codes" },
  { key: "defaults", list: "defaults", label: "In use", hint: "Photos the invitation uses by default" },
  { key: "music", list: "music", label: "Music", hint: "Songs in public/background_music" },
]

const EMPTY: Library = { mobile: [], desktop: [], details: [], decorations: [], defaults: [], music: [] }
let cache: Promise<Library> | null = null
const loadLibrary = (): Promise<Library> =>
  (cache ??= fetch("/images/library.json", { cache: "no-store" })
    .then((r): Promise<Library> | Library => (r.ok ? r.json() : EMPTY))
    .then((lib) => ({ ...EMPTY, ...lib }))
    .catch(() => {
      cache = null
      return EMPTY
    }))

/** URL-safe src (file names contain spaces, brackets and "&"). */
const encode = (src: string) => src.split("/").map((p, i) => (i === 0 ? p : encodeURIComponent(p))).join("/")
const same = (a: string, b: string) => a === b || encode(a) === b
const fileName = (src: string) => decodeURIComponent(src.split("/").pop() ?? src).replace(/\.[^.]+$/, "")

/** Best tab for a field, from its name (e.g. "mobileImages" → portrait, "topLeft" → decorations). */
export function libraryTabFor(fieldKey: string | undefined): LibraryTab | undefined {
  const k = (fieldKey ?? "").toLowerCase()
  if (!k) return undefined
  if (/music|audio|song/.test(k)) return "music"
  if (/mobile|phone|portrait/.test(k)) return "portrait"
  if (/decoration|corner|^(top|bottom)(left|right)$|icon|seal|logo|monogram|^qr|ribbon|bow|knot|band|deco|names|savethedate|pattern|texture|card/.test(k)) return "decorations"
  if (/meta|preview|desktop|landscape|cover|banner|background|marquee|slideshow/.test(k)) return "landscape"
  if (/ceremony|reception|venue|hotel|place|attire|dress|ninang|ninong|bridesmaid|groomsmen|guest/.test(k)) return "details"
  return undefined
}

export function PhotoLibraryButton({
  value,
  onChoose,
  kind = "image",
  prefer,
  label,
}: {
  value: string
  onChoose: (src: string) => void
  kind?: "image" | "audio"
  /** Tab to open on (otherwise: the tab holding the current value, else Portrait) */
  prefer?: LibraryTab
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const Icon = kind === "audio" ? Music : Images
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EADCCB] bg-[#FFF8F0] px-2.5 text-xs font-semibold text-[#8B6542] hover:bg-[#F8EBDD]"
      >
        <Icon className="h-3.5 w-3.5" /> {label ?? (kind === "audio" ? "Choose music" : "Choose photo")}
      </button>
      {open && (
        <MediaLibrary
          kind={kind}
          prefer={prefer}
          value={value}
          onClose={() => setOpen(false)}
          onChoose={(src) => {
            onChoose(src)
            setOpen(false)
          }}
        />
      )}
    </>
  )
}

function MediaLibrary({
  kind,
  prefer,
  value,
  onClose,
  onChoose,
}: {
  kind: "image" | "audio"
  prefer?: LibraryTab
  value: string
  onClose: () => void
  onChoose: (src: string) => void
}) {
  const tabs = kind === "audio" ? TABS.filter((t) => t.key === "music") : TABS.filter((t) => t.key !== "music")
  const [library, setLibrary] = useState<Library | null>(null)
  const [tab, setTab] = useState<LibraryTab>(kind === "audio" ? "music" : prefer ?? "portrait")

  useEffect(() => {
    void loadLibrary().then((lib) => {
      setLibrary(lib)
      if (kind === "audio") return
      // open on the tab holding the current file; otherwise the field's preferred tab
      const holding = tabs.find((t) => lib[t.list].some((s) => same(s, value)))
      if (holding) setTab(holding.key)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, kind])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  const current = tabs.find((t) => t.key === tab) ?? tabs[0]
  const items = library?.[current.list] ?? []

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Media library">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/45" onClick={onClose} />
      <div className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="flex shrink-0 items-start gap-2 px-4 pb-2 pt-4">
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-[#111827]">{kind === "audio" ? "Choose music" : "Choose from the library"}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280]">
              {kind === "audio"
                ? "Press play to listen, then tap Use. To add your own song, close this and press Upload."
                : "Tap an item to use it here. Anything can be reused in many places — or close this and press Upload to add your own."}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B7280] hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {tabs.length > 1 && (
          <div className="flex shrink-0 gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "h-9 shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors",
                  tab === t.key ? "bg-[#A67C52] text-white" : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]",
                )}
              >
                {t.label}
                {library && <span className="ml-1 opacity-70">{library[t.list].length}</span>}
              </button>
            ))}
          </div>
        )}
        <p className="shrink-0 px-4 pb-2 pt-2 text-[11px] text-[#6B7280]">{current.hint}</p>

        <div className="min-h-[200px] overflow-y-auto overscroll-contain px-4 pb-4">
          {!library ? (
            <div className="flex h-40 items-center justify-center text-[#9CA3AF]">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#9CA3AF]">Nothing here yet. Add files to the folder, then run “pnpm images:webp”.</p>
          ) : current.key === "music" ? (
            <MusicList items={items} value={value} onChoose={onChoose} />
          ) : (
            <ImageGrid items={items} value={value} onChoose={onChoose} tab={current.key} sizes={library.sizes} />
          )}
        </div>
      </div>
    </div>
  )
}

function ImageGrid({
  items,
  value,
  onChoose,
  tab,
  sizes,
}: {
  items: string[]
  value: string
  onChoose: (src: string) => void
  tab: LibraryTab
  sizes?: Record<string, [number, number]>
}) {
  const deco = tab === "decorations"
  return (
    <div className={cn("grid gap-2", tab === "landscape" || tab === "details" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3 sm:grid-cols-4")}>
      {items.map((src) => {
        const selected = same(src, value)
        const [w, h] = sizes?.[src] ?? [0, 0]
        return (
          <button
            key={src}
            type="button"
            onClick={() => onChoose(src)}
            title={fileName(src)}
            className={cn(
              "group relative overflow-hidden rounded-lg border-2 transition-transform active:scale-95",
              tab === "landscape" || tab === "details" ? "aspect-[4/3]" : deco ? "aspect-square" : "aspect-[3/4]",
              // decorations are often transparent PNGs: show them on a checkerboard
              deco ? "bg-[repeating-conic-gradient(#f3f4f6_0%_25%,#fff_0%_50%)] bg-[length:14px_14px]" : "bg-[#F3F4F6]",
              selected ? "border-[#A67C52]" : "border-transparent hover:border-[#EADCCB]",
            )}
          >
            <Image src={encode(src)} alt="" fill sizes="(max-width: 640px) 33vw, 160px" className={deco ? "object-contain p-2" : "object-cover"} />
            {deco && (
              <span className="absolute inset-x-0 bottom-0 truncate bg-white/85 px-1 py-0.5 text-[9px] font-medium text-[#4B5563]">
                {fileName(src)}
                {w ? ` · ${w}×${h}` : ""}
              </span>
            )}
            {selected && (
              <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#A67C52] text-white shadow">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Songs with a play/pause preview (one at a time) and a Use button. */
function MusicList({ items, value, onChoose }: { items: string[]; value: string; onChoose: (src: string) => void }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)

  useEffect(() => () => audioRef.current?.pause(), [])

  const toggle = (src: string) => {
    if (playing === src) {
      audioRef.current?.pause()
      setPlaying(null)
      return
    }
    audioRef.current?.pause()
    const audio = new Audio(encode(src))
    audio.onended = () => setPlaying(null)
    void audio.play().catch(() => setPlaying(null))
    audioRef.current = audio
    setPlaying(src)
  }

  return (
    <ul className="space-y-1.5">
      {items.map((src) => {
        const selected = same(src, value)
        const isPlaying = playing === src
        return (
          <li
            key={src}
            className={cn("flex items-center gap-3 rounded-xl border px-3 py-2.5", selected ? "border-[#A67C52] bg-[#FFF8F0]" : "border-[#EEF0F3] bg-white")}
          >
            <button
              type="button"
              onClick={() => toggle(src)}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#A67C52] text-white hover:bg-[#8B6542]"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[#1F2937]">{fileName(src)}</span>
              {isPlaying && <span className="block text-[11px] text-[#8B6542]">Playing…</span>}
            </span>
            {selected ? (
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#8B6542]">
                <Check className="h-3.5 w-3.5" /> In use
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  audioRef.current?.pause()
                  onChoose(src)
                }}
                className="h-8 shrink-0 rounded-lg border border-[#EADCCB] bg-white px-3 text-xs font-semibold text-[#8B6542] hover:bg-[#FFF8F0]"
              >
                Use
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
