/** Parse a YouTube link (watch, youtu.be, shorts, music, embed) into its video id and start time. */
export function parseYouTube(url: string | undefined | null): { id: string; start: number } | null {
  if (!url) return null
  let u: URL
  try {
    u = new URL(url.trim())
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www|m|music)\./, "")
  let id = ""
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0]
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v") ?? ""
    else {
      const m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/)
      id = m?.[1] ?? ""
    }
  }
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null
  return { id, start: parseStart(u.searchParams.get("t") ?? u.searchParams.get("start")) }
}

/** "90", "90s", "1m30s", "1h2m3s" → seconds */
function parseStart(t: string | null): number {
  if (!t) return 0
  if (/^\d+$/.test(t)) return Number(t)
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  if (!m) return 0
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0)
}

export const isYouTubeLink = (url: string | undefined | null) => parseYouTube(url) !== null

export function formatSeconds(s: number) {
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, "0")}`
}
