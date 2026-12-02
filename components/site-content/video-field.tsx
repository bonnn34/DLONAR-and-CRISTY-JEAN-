"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Film, Loader2, Trash2, Upload, X, Youtube } from "lucide-react"
import { cn } from "@/lib/utils"
import { videoSrc, youTubeId, youTubeThumb } from "@/lib/video-content"

/**
 * Video field for the video sections: paste a YouTube link, upload a video file,
 * or choose a video already on the site (public/images/library.json → "videos").
 */

const inputClass =
  "block w-full min-w-0 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const softBtn =
  "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#EADCCB] bg-[#FFF8F0] px-2.5 text-xs font-semibold text-[#8B6542] hover:bg-[#F8EBDD] disabled:opacity-50"

const fileName = (src: string) => decodeURIComponent(src.split("/").pop() ?? src)

function loadVideos(): Promise<string[]> {
  return fetch("/images/library.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : {}))
    .then((lib: { videos?: unknown }) => (Array.isArray(lib.videos) ? lib.videos.filter((v): v is string => typeof v === "string") : []))
    .catch(() => [])
}

/** Upload with progress (fetch can't report upload progress). */
function uploadVideo(file: File, onProgress: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/site-videos")
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      let data: { url?: string; error?: string } = {}
      try {
        data = JSON.parse(xhr.responseText)
      } catch {
        // not JSON
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data.url)
      else reject(new Error(data.error || "Upload failed"))
    }
    xhr.onerror = () => reject(new Error("Upload failed — check your connection."))
    const form = new FormData()
    form.append("file", file)
    xhr.send(form)
  })
}

export function VideoField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [broken, setBroken] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [picking, setPicking] = useState(false)
  const [videos, setVideos] = useState<string[] | null>(null)

  const ytId = value ? youTubeId(value) : null
  const busy = progress !== null

  useEffect(() => {
    if (picking && videos === null) loadVideos().then(setVideos)
  }, [picking, videos])

  const set = (v: string) => {
    onChange(v)
    setBroken(false)
    setError(null)
  }

  const pick = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("video/")) {
      setError("That file isn't a video — use MP4, WebM or MOV.")
      return
    }
    setError(null)
    setProgress(0)
    try {
      const url = await uploadVideo(file, setProgress)
      set(url)
      setVideos(null) // reload the list next time
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setProgress(null)
    }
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
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        if (!busy) pick(e.dataTransfer.files?.[0])
      }}
      className={cn(
        "relative space-y-2 rounded-lg border border-dashed p-2 transition-colors",
        dragging ? "border-[#A67C52] bg-[#FFF8F0]" : "border-[#E5E7EB] bg-white",
      )}
    >
      {/* preview */}
      <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-md bg-[#F3F4F6]">
        {ytId ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={youTubeThumb(ytId)} alt="" className="h-full w-full object-cover" />
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              <Youtube className="h-3 w-3" /> YouTube
            </span>
          </>
        ) : value && !broken ? (
          <video key={value} src={videoSrc(value)} controls preload="metadata" playsInline onError={() => setBroken(true)} className="h-full w-full bg-black" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-xs text-[#9CA3AF]">
            <Film className="h-6 w-6" />
            {broken ? "Video not found — check the link or choose another" : "No video yet"}
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 text-xs font-semibold text-[#8B6542]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Uploading… {progress}%
            <span className="h-1.5 w-2/3 overflow-hidden rounded-full bg-[#EADCCB]">
              <span className="block h-full bg-[#A67C52] transition-[width]" style={{ width: `${progress}%` }} />
            </span>
          </div>
        )}
      </div>

      {/* actions */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#A67C52] px-3 text-xs font-semibold text-white hover:bg-[#8B6542] disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {busy ? "Uploading…" : "Upload video"}
        </button>
        <button type="button" onClick={() => setPicking((p) => !p)} disabled={busy} className={softBtn}>
          <Film className="h-3.5 w-3.5" /> Choose video
        </button>
        {value && (
          <button
            type="button"
            onClick={() => set("")}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 text-xs text-[#6B7280] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        )}
      </div>

      {/* videos already on the site */}
      {picking && (
        <div className="rounded-md border border-[#EADCCB] bg-[#FFFCF8] p-1.5">
          <div className="mb-1 flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold text-[#8B6542]">Videos on the site</span>
            <button type="button" onClick={() => setPicking(false)} className="rounded p-0.5 text-[#9CA3AF] hover:text-[#6B4423]" aria-label="Close">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {videos === null ? (
            <p className="flex items-center gap-1.5 px-1 py-2 text-xs text-[#9CA3AF]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…
            </p>
          ) : videos.length === 0 ? (
            <p className="px-1 py-2 text-xs text-[#9CA3AF]">No videos yet — upload one or paste a YouTube link.</p>
          ) : (
            <ul className="max-h-48 space-y-0.5 overflow-y-auto">
              {videos.map((v) => (
                <li key={v}>
                  <button
                    type="button"
                    onClick={() => {
                      set(v)
                      setPicking(false)
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs hover:bg-[#F8EBDD]",
                      v === value ? "font-semibold text-[#6B4423]" : "text-[#374151]",
                    )}
                  >
                    <Film className="h-3.5 w-3.5 shrink-0 text-[#A67C52]" />
                    <span className="min-w-0 flex-1 truncate">{fileName(v)}</span>
                    {v === value && <Check className="h-3.5 w-3.5 shrink-0 text-[#A67C52]" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* link */}
      <div>
        <span className="mb-0.5 block text-[11px] font-semibold text-[#4B5563]">Or paste a YouTube link (or a video link)</span>
        <input
          className={cn(inputClass, "h-8 py-1 font-mono text-[11px]")}
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder="https://youtu.be/… or /videos/film.mp4"
          aria-label="YouTube link or video path"
        />
      </div>

      <p className="text-[11px] leading-snug text-[#9CA3AF]">
        {dragging
          ? "Drop the video to upload it"
          : "A YouTube link loads fastest for guests. Uploading saves the video into the site's files — this works when the site runs on your computer; deploy afterwards so guests see it."}
      </p>
      {error && <p className="text-xs text-red-600">{error}</p>}

      {dragging && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-[#FFF8F0]/80 text-xs font-semibold text-[#A67C52]">
          <Upload className="mr-1.5 h-4 w-4" /> Drop to upload
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ""
        }}
      />
    </div>
  )
}
