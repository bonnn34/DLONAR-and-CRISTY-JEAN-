"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle, Loader2, Music, Youtube } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatSeconds, parseYouTube } from "@/lib/youtube"

type Check =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "ok"; title?: string; author?: string; thumbnail?: string; start: number; unverified?: boolean }
  | { state: "error"; message: string }

const REASONS: Record<string, string> = {
  invalid: "That isn't a YouTube video link.",
  "embedding-disabled": "The owner of this video doesn't allow it to play on other websites. Try another upload of the song (lyric videos and “audio” uploads usually work).",
  "not-found": "This video is private, removed, or doesn't exist.",
}

function YouTubeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [check, setCheck] = useState<Check>({ state: "idle" })

  useEffect(() => {
    if (!value.trim()) return setCheck({ state: "idle" })
    if (!parseYouTube(value)) return setCheck({ state: "error", message: REASONS.invalid })
    setCheck({ state: "checking" })
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/youtube-check?url=${encodeURIComponent(value)}`)
        const data = await res.json()
        if (data.ok) setCheck({ state: "ok", ...data })
        else setCheck({ state: "error", message: REASONS[data.reason] ?? "Couldn't check this link." })
      } catch {
        setCheck({ state: "ok", start: parseYouTube(value)?.start ?? 0, unverified: true })
      }
    }, 500)
    return () => clearTimeout(t)
  }, [value])

  return (
    <div className="space-y-2">
      <input
        className="block w-full min-w-0 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
        placeholder="https://www.youtube.com/watch?v=… or https://youtu.be/…"
      />

      {check.state === "checking" && (
        <p className="flex items-center gap-1.5 text-xs text-[#6B7280]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking the video…
        </p>
      )}
      {check.state === "error" && (
        <p className="flex items-start gap-1.5 rounded-lg bg-red-50 p-2 text-xs text-red-700">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {check.message}
        </p>
      )}
      {check.state === "ok" && (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-2">
          {check.thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={check.thumbnail} alt="" className="h-12 w-20 shrink-0 rounded object-cover" />
          )}
          <div className="min-w-0 text-xs">
            <p className="flex items-center gap-1 font-semibold text-green-800">
              <CheckCircle className="h-3.5 w-3.5 shrink-0" /> {check.unverified ? "Looks like a YouTube link" : "Ready to play"}
            </p>
            {check.title && <p className="truncate text-[#374151]">{check.title}</p>}
            <p className="text-[#6B7280]">
              {check.author ? `${check.author} · ` : ""}starts at {formatSeconds(check.start)}
            </p>
          </div>
        </div>
      )}
      <p className="text-[11px] leading-snug text-[#9CA3AF]">
        Only the sound plays (the video stays hidden) and it loops. To start mid-song, use YouTube&apos;s Share → “Start at” and paste that link.
      </p>
    </div>
  )
}

/** Background music: upload an MP3 or paste a YouTube link. */
export function MusicSourceField({
  value,
  onChange,
  renderUpload,
}: {
  value: string
  onChange: (v: string) => void
  renderUpload: (value: string, onChange: (v: string) => void) => React.ReactNode
}) {
  const isYouTube = !!parseYouTube(value)
  const [mode, setMode] = useState<"file" | "youtube">(isYouTube ? "youtube" : "file")
  // keep the other option's value so switching back and forth doesn't lose it
  const [kept, setKept] = useState<{ file: string; youtube: string }>({
    file: isYouTube ? "" : value,
    youtube: isYouTube ? value : "",
  })

  const switchTo = (next: "file" | "youtube") => {
    if (next === mode) return
    setKept((k) => ({ ...k, [mode]: value }))
    setMode(next)
    onChange(kept[next])
  }

  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-0.5" role="tablist">
        {(
          [
            ["file", "Upload MP3", Music],
            ["youtube", "YouTube link", Youtube],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => switchTo(id)}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
              mode === id ? "bg-white text-[#6B4423] shadow-sm" : "text-[#6B7280] hover:text-[#6B4423]",
            )}
          >
            <Icon className={cn("h-3.5 w-3.5", id === "youtube" && mode === id && "text-red-600")} /> {label}
          </button>
        ))}
      </div>

      {mode === "file" ? (
        <div className="space-y-1.5">
          {renderUpload(value, onChange)}
          <p className="text-[11px] leading-snug text-[#9CA3AF]">
            MP3 up to about 3 MB. For a full-length song, export it at 96–128 kbps (or use a YouTube link instead).
          </p>
        </div>
      ) : (
        <YouTubeInput value={value} onChange={onChange} />
      )}
    </div>
  )
}
