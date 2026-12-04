import library from "@/public/images/library.json"

const localPhotos = new Set<string>([...library.mobile, ...library.desktop])

/** Serve Gallery uploads through the website instead of Google's browser-facing image host. */
export function siteAssetUrl(value: string): string {
  const match = /^https:\/\/lh3\.googleusercontent\.com\/d\/([A-Za-z0-9_-]{20,80})(?:[=?].*)?$/.exec(value)
  if (match) return `/api/site-assets/${match[1]}`
  // Existing saves can still use the old "couples" filename after a folder is replaced.
  if (/^\/(?:mobile|desktop)-background\/couples \(\d+\)\.webp$/.test(value)) {
    const current = value.replace("/couples (", "/couple (")
    if (localPhotos.has(current)) return current
  }
  return value
}

/** Keep saved upload links and renamed photo paths working without rewriting wedding settings. */
export function normalizeSiteAssetUrls<T>(value: T): T {
  if (typeof value === "string") return siteAssetUrl(value) as T
  if (Array.isArray(value)) return value.map((item) => normalizeSiteAssetUrls(item)) as T
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeSiteAssetUrls(item)])) as T
  }
  return value
}
