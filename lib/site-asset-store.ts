import { backend } from "@/lib/backend"

// Server-only listing of this wedding's Gallery and caching of publicly shared Drive files.
export const SITE_ASSET_ID = /^[A-Za-z0-9_-]{20,80}$/
export const SITE_ASSET_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a"]

type SiteAsset = { id: string; name: string; url: string; mimeType: string }
type AssetBytes = { mimeType: string; bytes: Buffer; at: number }
const MAX_FILE_BYTES = 8 * 1024 * 1024
const MAX_CACHE_BYTES = 64 * 1024 * 1024
const bytesCache = new Map<string, AssetBytes>()
const downloads = new Map<string, Promise<AssetBytes | null>>()
let cacheBytes = 0
let listCache: { at: number; assets: SiteAsset[] } | null = null
let pendingList: Promise<SiteAsset[]> | null = null

export function invalidateSiteAssets() {
  listCache = null
  pendingList = null
}

export async function listSiteAssets(fresh = false): Promise<SiteAsset[]> {
  if (!fresh && listCache && Date.now() - listCache.at < 15_000) return listCache.assets
  if (pendingList) return pendingList
  const pending = backend<{ photos: SiteAsset[] }>("photos", "list").then((data) => {
    const assets = data.photos.filter((asset) => SITE_ASSET_ID.test(asset.id) && SITE_ASSET_TYPES.includes(asset.mimeType))
    if (pendingList === pending) listCache = { at: Date.now(), assets }
    return assets
  }).finally(() => {
    if (pendingList === pending) pendingList = null
  })
  pendingList = pending
  return pending
}

export function cacheSiteAsset(id: string, mimeType: string, bytes: Buffer): AssetBytes {
  const asset = { mimeType, bytes, at: Date.now() }
  if (bytes.length > MAX_FILE_BYTES) throw new Error("Asset is too large")
  const previous = bytesCache.get(id)
  if (previous) cacheBytes -= previous.bytes.length
  bytesCache.delete(id)
  bytesCache.set(id, asset)
  cacheBytes += bytes.length
  for (const [key, value] of bytesCache) {
    if (cacheBytes <= MAX_CACHE_BYTES) break
    bytesCache.delete(key)
    cacheBytes -= value.bytes.length
  }
  return asset
}

export async function getSiteAsset(id: string): Promise<AssetBytes | null> {
  if (!SITE_ASSET_ID.test(id)) return null
  const cached = bytesCache.get(id)
  if (cached && Date.now() - cached.at < 60 * 60_000) {
    bytesCache.delete(id)
    bytesCache.set(id, cached)
    return cached
  }
  const active = downloads.get(id)
  if (active) return active
  const download = (async () => {
    // No Google credentials are sent: private files stay private. The host and ID format are fixed.
    // Avoid a full, slow Apps Script gallery listing for every image request.
    const response = await fetch(`https://lh3.googleusercontent.com/d/${id}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    })
    if (response.status === 403 || response.status === 404) return null
    const mimeType = response.headers.get("content-type")?.split(";")[0].trim() ?? ""
    if (!response.ok || !SITE_ASSET_TYPES.includes(mimeType)) throw new Error("Image host did not return a supported asset")
    if (Number(response.headers.get("content-length")) > MAX_FILE_BYTES) throw new Error("Asset is too large")
    const reader = response.body?.getReader()
    if (!reader) throw new Error("Asset has no content")
    const chunks: Buffer[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_FILE_BYTES) {
        await reader.cancel()
        throw new Error("Asset is too large")
      }
      chunks.push(Buffer.from(value))
    }
    return cacheSiteAsset(id, mimeType, Buffer.concat(chunks, size))
  })().finally(() => downloads.delete(id))
  downloads.set(id, download)
  return download
}
