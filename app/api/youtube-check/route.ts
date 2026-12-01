import { type NextRequest, NextResponse } from "next/server"
import { isDashboardRequest } from "@/lib/dashboard-auth"
import { parseYouTube } from "@/lib/youtube"

/**
 * Checks a YouTube link for the dashboard: does it exist, and may it be played on other sites?
 * YouTube's oEmbed answers 401 when the owner disabled embedding, 404 for private/removed videos.
 */
export async function GET(request: NextRequest) {
  if (!isDashboardRequest(request)) {
    return NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
  }
  const url = request.nextUrl.searchParams.get("url") ?? ""
  const parsed = parseYouTube(url)
  if (!parsed) return NextResponse.json({ ok: false, reason: "invalid" })

  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${parsed.id}`)}`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) },
    )
    if (res.status === 401 || res.status === 403) return NextResponse.json({ ok: false, reason: "embedding-disabled", ...parsed })
    if (!res.ok) return NextResponse.json({ ok: false, reason: "not-found", ...parsed })
    const data = await res.json()
    return NextResponse.json({
      ok: true,
      ...parsed,
      title: String(data.title ?? ""),
      author: String(data.author_name ?? ""),
      thumbnail: `https://i.ytimg.com/vi/${parsed.id}/hqdefault.jpg`,
    })
  } catch {
    // Couldn't reach YouTube — don't block saving
    return NextResponse.json({ ok: true, unverified: true, ...parsed })
  }
}
