"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Eye, EyeOff, RefreshCw, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { GuestPhoto } from "@/lib/guest-photos"

type Filter = "all" | "visible" | "hidden"

export function GuestPhotosManager() {
  const [photos, setPhotos] = useState<GuestPhoto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>("all")

  const load = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/guest-photos?all=1", { cache: "no-store" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Couldn't load photos")
      setPhotos(Array.isArray(data.photos) ? data.photos : [])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load photos")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const setStatus = async (photo: GuestPhoto, status: "shown" | "hidden" | "delete") => {
    if (status === "delete" && !window.confirm(`Delete this photo from ${photo.guest}? It goes to the Drive trash.`)) return
    setBusyId(photo.id)
    setError(null)
    try {
      const res = await fetch(`/api/guest-photos/${encodeURIComponent(photo.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Couldn't update the photo")
      setPhotos((prev) =>
        status === "delete" ? prev.filter((p) => p.id !== photo.id) : prev.map((p) => (p.id === photo.id ? { ...p, status } : p)),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't update the photo")
    } finally {
      setBusyId(null)
    }
  }

  const hiddenCount = photos.filter((p) => p.status === "hidden").length
  const list = photos.filter((p) => (filter === "all" ? true : filter === "hidden" ? p.status === "hidden" : p.status !== "hidden"))

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <h2 className="text-lg font-bold text-[#111827] sm:text-2xl">Guest Photos</h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Photos guests uploaded in Snap &amp; Share. New photos show on the website right away. Hide any you
            don&apos;t want shown.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={isLoading}
          className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#6B7280] hover:text-[#6B4423] disabled:opacity-40"
        >
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="mb-4 flex gap-2">
        {([
          ["all", `All (${photos.length})`],
          ["visible", `On website (${photos.length - hiddenCount})`],
          ["hidden", `Hidden (${hiddenCount})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium sm:text-sm",
              filter === id ? "bg-[#A67C52] text-white" : "border border-[#E5E7EB] bg-white text-[#6B7280]",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" /> {error}
        </div>
      )}

      {isLoading && photos.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#9CA3AF]">Loading photos…</p>
      ) : list.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#9CA3AF]">No photos here yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((photo) => {
            const hidden = photo.status === "hidden"
            const busy = busyId === photo.id
            return (
              <li key={photo.id} className={cn("overflow-hidden rounded-xl border bg-white shadow-sm", hidden ? "border-[#E5E7EB]" : "border-[#EADCCB]")}>
                <a href={`/api/guest-photos/${encodeURIComponent(photo.id)}`} target="_blank" rel="noopener noreferrer" className="relative block aspect-square bg-[#F3F4F6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/guest-photos/${encodeURIComponent(photo.id)}`}
                    alt={`From ${photo.guest}`}
                    loading="lazy"
                    className={cn("h-full w-full object-cover", hidden && "opacity-40 grayscale")}
                  />
                  {hidden && (
                    <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white">Hidden</span>
                  )}
                </a>
                <div className="p-2.5">
                  <p className="truncate text-sm font-medium text-[#374151]">{photo.guest}</p>
                  <p className="text-xs text-[#9CA3AF]">{photo.created ? new Date(photo.created).toLocaleString() : ""}</p>
                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setStatus(photo, hidden ? "shown" : "hidden")}
                      className="flex flex-1 items-center justify-center gap-1 rounded-md border border-[#E5E7EB] px-2 py-1.5 text-xs font-medium text-[#6B4423] hover:bg-[#FFF8F0] disabled:opacity-40"
                    >
                      {hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {hidden ? "Show" : "Hide"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setStatus(photo, "delete")}
                      className="flex items-center justify-center rounded-md border border-[#E5E7EB] px-2 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
