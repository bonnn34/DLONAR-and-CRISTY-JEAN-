"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ExternalLink, ImageIcon, Info, Loader2, Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { PhotoLibraryButton } from "@/components/site-content/photo-library"
import { blobToBase64 } from "@/lib/image-compress"

/**
 * Link preview (Open Graph) for when the invitation link is shared.
 * Uploads are made to fit the criteria automatically: 1200×630 JPG, under 300 KB.
 */

export interface LinkMeta {
  title: string
  description: string
  previewImage: string
  previewImageAlt: string
}

const OG_W = 1200
const OG_H = 630
const MAX_BYTES = 300 * 1024
const TITLE_MAX = 60
const DESC_MAX = 160

const inputClass =
  "block w-full min-w-0 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"

/** Centre-crop to 1200×630 and lower JPG quality until it's under 300 KB. */
async function toPreviewJpeg(file: File): Promise<{ data: string; bytes: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null)
  if (!bitmap) throw new Error("This image format isn't supported. Try a JPG or PNG.")
  const canvas = document.createElement("canvas")
  canvas.width = OG_W
  canvas.height = OG_H
  const ctx = canvas.getContext("2d")!
  const scale = Math.max(OG_W / bitmap.width, OG_H / bitmap.height)
  const w = bitmap.width * scale
  const h = bitmap.height * scale
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, OG_W, OG_H)
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(bitmap, (OG_W - w) / 2, (OG_H - h) / 2, w, h)

  for (const q of [0.9, 0.85, 0.8, 0.74, 0.68, 0.6, 0.52]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q))
    if (blob && blob.size <= MAX_BYTES) return { data: await blobToBase64(blob), bytes: blob.size }
  }
  throw new Error("Couldn't get this image under 300 KB. Try a simpler photo.")
}

function useImageInfo(src: string) {
  const [info, setInfo] = useState<{ w: number; h: number; bytes: number | null; type: string | null } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setInfo(null)
    setFailed(false)
    if (!src) return
    let cancelled = false
    const img = new Image()
    img.onload = async () => {
      let bytes: number | null = null
      let type: string | null = null
      try {
        const res = await fetch(src, { cache: "force-cache" })
        const blob = await res.blob()
        bytes = blob.size
        type = blob.type || null
      } catch {
        /* cross-site images may not allow reading their size */
      }
      if (!cancelled) setInfo({ w: img.naturalWidth, h: img.naturalHeight, bytes, type })
    }
    img.onerror = () => !cancelled && setFailed(true)
    img.src = src
    return () => {
      cancelled = true
    }
  }, [src])
  return { info, failed }
}

function Check2({ ok, label, detail }: { ok: boolean | null; label: string; detail?: string }) {
  return (
    <li className="flex items-start gap-2 text-xs">
      <span
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
          ok === null ? "bg-[#E5E7EB] text-[#6B7280]" : ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600",
        )}
      >
        {ok === null ? <Info className="h-2.5 w-2.5" /> : ok ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
      </span>
      <span className="text-[#374151]">
        {label}
        {detail && <span className="text-[#9CA3AF]"> — {detail}</span>}
      </span>
    </li>
  )
}

export function LinkPreviewEditor({
  value,
  onChange,
  autoTitle,
  autoDescription,
}: {
  value: LinkMeta
  onChange: (v: LinkMeta) => void
  autoTitle: string
  autoDescription: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [siteUrl, setSiteUrl] = useState((process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, ""))
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SITE_URL?.trim()) setSiteUrl(window.location.origin)
  }, [])
  const host = siteUrl.replace(/^https?:\/\//, "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { info, failed } = useImageInfo(value.previewImage)

  const set = (patch: Partial<LinkMeta>) => onChange({ ...value, ...patch })
  const title = value.title.trim() || autoTitle
  const description = value.description.trim() || autoDescription

  const upload = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const { data } = await toPreviewJpeg(file)
      const res = await fetch("/api/site-assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "link-preview.jpg", mimeType: "image/jpeg", data }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(result?.error || "Upload failed")
      set({ previewImage: result.url })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setBusy(false)
    }
  }

  // a photo from the media library is cropped to 1200×630 JPG and uploaded like a new file,
  // so Messenger / Facebook / Viber always get a format they support
  const pickLibraryPhoto = async (src: string) => {
    setError(null)
    try {
      const path = /^https?:\/\//i.test(src) ? src : src.split("/").map((p, i) => (i === 0 ? p : encodeURIComponent(p))).join("/")
      const blob = await fetch(path).then((r) => {
        if (!r.ok) throw new Error("Couldn't load that photo")
        return r.blob()
      })
      await upload(new File([blob], src.split("/").pop() || "photo", { type: blob.type || "image/jpeg" }))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't use that photo")
    }
  }

  const ratio = info ? info.w / info.h : 0
  const typeOk = info?.type ? /jpe?g|png/.test(info.type) : /\.(jpe?g|png)(\?|$)/i.test(value.previewImage) ? true : null

  return (
    <div className="space-y-4">
      {/* Live preview */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-[#4B5563]">How it looks when shared</span>
        <div className="max-w-sm overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F0F2F5] shadow-sm">
          <div className="relative aspect-[1200/630] bg-[#E5E7EB]">
            {value.previewImage && !failed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value.previewImage} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-[#9CA3AF]">
                <ImageIcon className="h-8 w-8" />
              </div>
            )}
          </div>
          <div className="px-3 py-2.5">
            <p className="truncate text-[11px] uppercase tracking-wide text-[#65676B]">{host}</p>
            <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-[#050505]">{title}</p>
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#65676B]">{description}</p>
          </div>
        </div>
      </div>

      {/* Image */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-[#4B5563]">Preview image</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#A67C52] px-3.5 text-sm font-semibold text-white hover:bg-[#8B6542] disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {busy ? "Preparing…" : value.previewImage ? "Replace image" : "Upload image"}
          </button>
          <PhotoLibraryButton value={value.previewImage} onChoose={(src) => void pickLibraryPhoto(src)} prefer="landscape" />
          <span className="text-xs text-[#6B7280]">Any photo works — it&apos;s cropped to 1200×630 and compressed for you.</span>
        </div>
        <input
          className={cn(inputClass, "mt-2 h-8 py-1 text-xs")}
          value={value.previewImage}
          onChange={(e) => set({ previewImage: e.target.value })}
          placeholder="/decoration/LinkPreview.png or https://…"
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            upload(e.target.files?.[0])
            e.target.value = ""
          }}
        />

        <ul className="mt-3 space-y-1.5 rounded-lg border border-[#F3F4F6] bg-[#F9FAFB] p-3">
          <Check2
            ok={info ? info.w >= OG_W && info.h >= OG_H : failed ? false : null}
            label="At least 1200 × 630 px"
            detail={info ? `${info.w} × ${info.h}` : failed ? "image can't be loaded" : undefined}
          />
          <Check2 ok={info ? Math.abs(ratio - 1.905) < 0.1 : null} label="Landscape 1.91 : 1 shape (no cropping in apps)" />
          <Check2 ok={typeOk} label="JPG or PNG format" detail={info?.type ?? undefined} />
          <Check2
            ok={info?.bytes != null ? info.bytes <= MAX_BYTES : null}
            label="Under 300 KB (needed by WhatsApp and Viber)"
            detail={info?.bytes != null ? `${Math.round(info.bytes / 1024)} KB` : "size can't be checked for this link"}
          />
          <Check2 ok={title.length <= TITLE_MAX} label={`Title up to ${TITLE_MAX} characters`} detail={`${title.length}`} />
          <Check2 ok={description.length <= DESC_MAX} label={`Description up to ${DESC_MAX} characters`} detail={`${description.length}`} />
        </ul>
      </div>

      {/* Text */}
      <label className="block">
        <span className="mb-1 flex justify-between text-xs font-semibold text-[#4B5563]">
          Title
          <span className={cn("font-normal", title.length > TITLE_MAX ? "text-red-600" : "text-[#9CA3AF]")}>
            {title.length}/{TITLE_MAX}
          </span>
        </span>
        <input className={inputClass} value={value.title} onChange={(e) => set({ title: e.target.value })} placeholder={autoTitle} />
        <span className="mt-1 block text-[11px] text-[#9CA3AF]">Leave empty to use “{autoTitle}”.</span>
      </label>

      <label className="block">
        <span className="mb-1 flex justify-between text-xs font-semibold text-[#4B5563]">
          Description
          <span className={cn("font-normal", description.length > DESC_MAX ? "text-red-600" : "text-[#9CA3AF]")}>
            {description.length}/{DESC_MAX}
          </span>
        </span>
        <textarea
          className={cn(inputClass, "resize-y leading-relaxed")}
          rows={3}
          value={value.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder={autoDescription}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-[#4B5563]">Image description (for screen readers)</span>
        <input className={inputClass} value={value.previewImageAlt} onChange={(e) => set({ previewImageAlt: e.target.value })} placeholder="e.g. Joy and Vester smiling at the beach" />
      </label>

      <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          Messenger and Facebook remember old previews. After saving, open the{" "}
          <a
            href={`https://developers.facebook.com/tools/debug/?q=${encodeURIComponent(siteUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-semibold underline"
          >
            Facebook Sharing Debugger <ExternalLink className="h-3 w-3" />
          </a>{" "}
          and press <b>Scrape Again</b> to refresh it. The site itself uses the new preview right after you save.
        </div>
      </div>
    </div>
  )
}
