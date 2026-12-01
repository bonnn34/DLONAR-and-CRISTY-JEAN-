"use client"

import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react"
import { Camera, Check, ImagePlus, Loader2, RotateCcw, Upload, X } from "lucide-react"
import {
  CardText,
  CardTitle,
  ContentCard,
  GUEST_PHOTOS_EVENT,
  PrimaryButton,
  cinzel,
  ct,
  palette,
} from "@/components/sections/snap-share-ui"
import { UploadSuccessModal } from "@/components/sections/upload-success-modal"
import { compressImage } from "@/lib/image-compress"

const MAX_FILES = 10
const MAX_DIMENSION = 2048
const MAX_BASE64 = 3_900_000
const NAME_KEY = "snapShareGuestName"

type ItemStatus = "ready" | "uploading" | "done" | "error"
interface UploadItem {
  key: string
  file: File
  preview: string
  status: ItemStatus
  error?: string
}

/** Resize to ≤2048px JPEG so phone photos upload quickly. */
const preparePhoto = (file: File) => compressImage(file, { maxDimension: MAX_DIMENSION, maxBase64: MAX_BASE64, forceJpeg: true })

/** `aside` renders beside the form on tablets/computers only (e.g. the "scan to upload" QR — no use on a phone). */
export function GuestPhotoUploader({
  aside,
  title = "Share Your Photos",
  text = "Your photos appear in our Guest Gallery below.",
}: { aside?: ReactNode; title?: string; text?: string } = {}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [guestName, setGuestName] = useState("")
  const [nameError, setNameError] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<UploadItem[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ count: number; previews: string[] } | null>(null)

  useEffect(() => {
    setGuestName(localStorage.getItem(NAME_KEY) ?? "")
  }, [])

  // Free preview URLs when the card unmounts
  const itemsRef = useRef(items)
  itemsRef.current = items
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.preview)), [])

  const addFiles = (files: FileList | File[]) => {
    const images = Array.from(files).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name))
    const room = MAX_FILES - items.filter((i) => i.status !== "done").length
    if (images.length > room) setNotice(`You can upload up to ${MAX_FILES} photos at a time.`)
    else setNotice(null)
    const added = images.slice(0, Math.max(0, room)).map((file) => ({
      key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      file,
      preview: URL.createObjectURL(file),
      status: "ready" as const,
    }))
    setItems((prev) => [...prev.filter((i) => i.status !== "done"), ...added])
  }

  const removeItem = (key: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.key === key)
      if (item) URL.revokeObjectURL(item.preview)
      return prev.filter((i) => i.key !== key)
    })
  }

  const update = (key: string, patch: Partial<UploadItem>) =>
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, ...patch } : i)))

  const pending = items.filter((i) => i.status === "ready" || i.status === "error")

  const uploadAll = async () => {
    if (!pending.length || isUploading) return
    const name = guestName.trim()
    if (!name) {
      setNameError(true)
      nameRef.current?.focus()
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    localStorage.setItem(NAME_KEY, name)
    setIsUploading(true)
    setNotice(null)
    const uploadedPreviews: string[] = []

    for (const item of pending) {
      update(item.key, { status: "uploading", error: undefined })
      try {
        const { data, mimeType } = await preparePhoto(item.file)
        const res = await fetch("/api/guest-photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guest: name, name: item.file.name, mimeType, data }),
        })
        const result = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(result?.error || "Upload failed. Please try again.")
        update(item.key, { status: "done" })
        uploadedPreviews.push(item.preview)
      } catch (error) {
        update(item.key, { status: "error", error: error instanceof Error ? error.message : "Upload failed" })
      }
    }

    setIsUploading(false)
    if (uploadedPreviews.length > 0) {
      window.dispatchEvent(new Event(GUEST_PHOTOS_EVENT))
      setSuccess({ count: uploadedPreviews.length, previews: uploadedPreviews })
    }
  }

  // Closing the thank-you modal clears the uploaded photos so the card is ready for more
  const closeSuccess = () => {
    setSuccess(null)
    setItems((prev) => {
      prev.filter((i) => i.status === "done").forEach((i) => URL.revokeObjectURL(i.preview))
      return prev.filter((i) => i.status !== "done")
    })
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files)
  }

  return (
    <ContentCard>
      <CardTitle>
        <span className="inline-flex items-center gap-2">
          <Camera className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: palette.accent }} /> {title}
        </span>
      </CardTitle>
      {text && <CardText className="-mt-1">{text}</CardText>}

      <div className={`grid grid-cols-1 gap-4 md:gap-6 ${aside ? "md:grid-cols-[minmax(0,1fr)_auto]" : ""}`}>
      <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
      <label className="block w-full">
        <span className={`${cinzel.className} ${ct.label} mb-1.5 block uppercase tracking-[0.14em]`} style={{ color: palette.label }}>
          Your name <span aria-hidden className="text-red-600">*</span>
        </span>
        <input
          ref={nameRef}
          type="text"
          required
          aria-required="true"
          aria-invalid={nameError}
          aria-describedby={nameError ? "guest-name-error" : undefined}
          value={guestName}
          maxLength={60}
          onChange={(e) => {
            setGuestName(e.target.value)
            if (e.target.value.trim()) setNameError(false)
          }}
          placeholder="e.g. Tita Maria"
          className={`w-full rounded-lg border bg-white px-3 py-2 ${ct.body} outline-none transition focus:ring-2 ${
            nameError
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-motif-deep/20 focus:border-motif-accent focus:ring-motif-accent/20"
          }`}
          style={{ color: palette.body }}
        />
        {nameError && (
          <span id="guest-name-error" role="alert" className={`mt-1 block ${ct.label} text-red-600`}>
            Please enter your name so we know who shared these photos.
          </span>
        )}
      </label>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        disabled={isUploading}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-all duration-200 sm:py-9 md:py-6 ${
          isDragging
            ? "border-motif-accent bg-motif-accent/10"
            : "border-motif-deep/25 bg-white/70 hover:border-motif-accent/60 hover:bg-white"
        }`}
      >
        <ImagePlus className="h-6 w-6" style={{ color: palette.accent }} />
        <span className={`${cinzel.className} ${ct.btn} font-semibold uppercase tracking-[0.14em]`} style={{ color: palette.heading }}>
          Tap to choose photos
        </span>
        <span className={`font-goudy-italic ${ct.label}`} style={{ color: palette.body }}>
          or drag them here · up to {MAX_FILES} at a time
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files)
          e.target.value = ""
        }}
      />

      {items.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((item) => (
            <li key={item.key} className="relative aspect-square overflow-hidden rounded-lg border border-motif-deep/15 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.preview} alt="" className="h-full w-full object-cover" />
              {item.status === "uploading" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                </div>
              )}
              {item.status === "done" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                    <Check className="h-5 w-5" style={{ color: palette.accent }} />
                  </span>
                </div>
              )}
              {item.status === "error" && (
                <div className="absolute inset-x-0 bottom-0 bg-red-600/90 px-1 py-0.5 text-center text-[10px] leading-tight text-white" title={item.error}>
                  {item.error}
                </div>
              )}
              {(item.status === "ready" || item.status === "error") && !isUploading && (
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
                  aria-label="Remove photo"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {notice && (
        <p className={`font-goudy-italic ${ct.body} rounded-lg bg-motif-accent/10 px-3 py-2 text-center`} style={{ color: palette.accent }}>
          {notice}
        </p>
      )}

      <div className="flex flex-col items-stretch gap-2">
        <PrimaryButton onClick={uploadAll} disabled={!pending.length || isUploading} className="w-full">
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : pending.some((i) => i.status === "error") ? (
            <RotateCcw className="h-4 w-4" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {isUploading
            ? "Uploading…"
            : pending.length
              ? `Upload ${pending.length} photo${pending.length > 1 ? "s" : ""}`
              : "Upload photos"}
        </PrimaryButton>
      </div>
      </div>
      {aside && (
        <aside className="hidden border-motif-deep/10 md:block md:border-l md:pl-6">{aside}</aside>
      )}
      </div>
      <UploadSuccessModal
        open={!!success}
        count={success?.count ?? 0}
        guestName={guestName}
        previews={success?.previews ?? []}
        onClose={closeSuccess}
      />
    </ContentCard>
  )
}
