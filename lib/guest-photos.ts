import { backend } from "@/lib/backend"

/**
 * Guest "Snap & Share" photos, stored privately in the backend's "Guest Photos" Drive folder.
 * Status: "" = new (shown), "shown" = approved, "hidden" = removed from the website by the couple.
 */

export type GuestPhotoStatus = "" | "shown" | "hidden"

export interface GuestPhoto {
  id: string
  guest: string
  created: string
  status: GuestPhotoStatus
}

export const GUEST_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]
/** Base64 length cap (~3 MB of image) — keeps requests under the hosting body limit. */
export const MAX_GUEST_PHOTO_BASE64 = 4_000_000
export const GUEST_PHOTO_ID = /^[A-Za-z0-9_-]{20,80}$/

const LIST_TTL_MS = 30_000
let listCache: { at: number; photos: GuestPhoto[] } | null = null

export function invalidateGuestPhotoList() {
  listCache = null
}

export async function listGuestPhotos(): Promise<GuestPhoto[]> {
  if (listCache && Date.now() - listCache.at < LIST_TTL_MS) return listCache.photos
  const data = await backend<{ photos?: Array<Record<string, unknown>> }>("photos", "guestList")
  const photos: GuestPhoto[] = (data.photos ?? []).map((p) => ({
    id: String(p.id ?? ""),
    guest: String(p.guest ?? "Guest"),
    created: String(p.created ?? ""),
    status: p.status === "shown" || p.status === "hidden" ? p.status : "",
  }))
  listCache = { at: Date.now(), photos }
  return photos
}

export const isPublicGuestPhoto = (p: GuestPhoto) => p.status !== "hidden"

/* Best-effort per-IP upload limit (per server instance). */
const UPLOAD_WINDOW_MS = 10 * 60_000
const UPLOADS_PER_WINDOW = 40
const uploadHits = new Map<string, number[]>()

export function allowGuestUpload(ip: string): boolean {
  const now = Date.now()
  const hits = (uploadHits.get(ip) ?? []).filter((t) => now - t < UPLOAD_WINDOW_MS)
  if (hits.length >= UPLOADS_PER_WINDOW) {
    uploadHits.set(ip, hits)
    return false
  }
  hits.push(now)
  uploadHits.set(ip, hits)
  return true
}

/* In-memory cache of image bytes, so repeat requests skip the slow Apps Script call. */
const IMAGE_CACHE_MAX_BYTES = 80 * 1024 * 1024
const imageCache = new Map<string, { type: string; bytes: Buffer }>()
let imageCacheBytes = 0

export function getCachedGuestImage(id: string) {
  const hit = imageCache.get(id)
  if (hit) {
    // refresh recency (Map keeps insertion order)
    imageCache.delete(id)
    imageCache.set(id, hit)
  }
  return hit
}

export function cacheGuestImage(id: string, type: string, bytes: Buffer) {
  if (bytes.length > IMAGE_CACHE_MAX_BYTES / 4 || imageCache.has(id)) return
  imageCache.set(id, { type, bytes })
  imageCacheBytes += bytes.length
  for (const [key, value] of imageCache) {
    if (imageCacheBytes <= IMAGE_CACHE_MAX_BYTES) break
    imageCache.delete(key)
    imageCacheBytes -= value.bytes.length
  }
}

export function forgetGuestImage(id: string) {
  const hit = imageCache.get(id)
  if (!hit) return
  imageCache.delete(id)
  imageCacheBytes -= hit.bytes.length
}
