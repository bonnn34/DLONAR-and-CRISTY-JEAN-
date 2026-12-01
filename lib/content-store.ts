import { isBackendConfigured, scriptFetch } from "@/lib/backend"

/**
 * Dashboard-saved settings, kept as one JSON object in the backend's "Content" tab.
 * Each feature owns one top-level key (e.g. `sectionLayout`, `siteContent`).
 */

type ContentBlob = Record<string, unknown>

const READ_TTL_MS = 15_000
let cache: { at: number; blob: ContentBlob } | null = null

export async function readContentBlob(options: { fresh?: boolean } = {}): Promise<ContentBlob> {
  if (!isBackendConfigured()) return {}
  if (!options.fresh && cache && Date.now() - cache.at < READ_TTL_MS) return cache.blob
  const res = await scriptFetch("content", { method: "GET", readAction: "get" })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`Couldn't load saved settings: ${data?.error ?? `status ${res.status}`}`)
  const content = data?.content
  const blob: ContentBlob = content && typeof content === "object" && !Array.isArray(content) ? content : {}
  cache = { at: Date.now(), blob }
  return blob
}

/** Read-modify-write one key, keeping the others. `undefined` removes the key. */
export async function saveContentKey(key: string, value: unknown): Promise<void> {
  const blob = { ...(await readContentBlob({ fresh: true })) }
  if (value === undefined) delete blob[key]
  else blob[key] = value
  const res = await scriptFetch("content", { method: "POST", body: { action: "save", content: blob } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(String(data?.error || `Backend responded with ${res.status}`))
  cache = { at: Date.now(), blob }
}
