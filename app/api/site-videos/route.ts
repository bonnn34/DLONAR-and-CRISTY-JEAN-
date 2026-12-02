import { type NextRequest, NextResponse } from "next/server"
import fs from "node:fs/promises"
import path from "node:path"
import { isDashboardRequest } from "@/lib/dashboard-auth"

/**
 * Dashboard video upload (Couple Video, Prewedding Film).
 * Videos are too big for the Google backend (≈3 MB per file), so they are saved in public/videos
 * and added to the media library. This only works where the site runs from its own folder
 * (on your computer with `pnpm dev`): commit and deploy the file afterwards. On hosting such as Vercel
 * the folder is read-only — paste a YouTube link instead.
 */

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/x-m4v": ".m4v",
}
const MAX_BYTES = 500 * 1024 * 1024
const PUBLIC = path.join(process.cwd(), "public")
const LIBRARY = path.join(PUBLIC, "images", "library.json")

const readOnlyHosting = () => !!process.env.VERCEL || process.env.NODE_ENV === "production"

export async function POST(request: NextRequest) {
  if (!isDashboardRequest(request)) {
    return NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
  }
  if (readOnlyHosting()) {
    return NextResponse.json(
      {
        error:
          "Videos can't be uploaded on the live site. Paste a YouTube link instead, or add the video on your computer (pnpm dev) and deploy it.",
      },
      { status: 400 },
    )
  }
  try {
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "No video received." }, { status: 400 })
    const ext = VIDEO_TYPES[file.type]
    if (!ext) return NextResponse.json({ error: "Only MP4, WebM, MOV or M4V videos can be uploaded." }, { status: 400 })
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "This video is larger than 500 MB." }, { status: 400 })

    // safe file name, never overwriting an existing video
    const base =
      path
        .basename(file.name, path.extname(file.name))
        .replace(/[^\w .()-]/g, "")
        .trim()
        .slice(0, 80) || "video"
    const dir = path.join(PUBLIC, "videos")
    await fs.mkdir(dir, { recursive: true })
    let name = `${base}${ext}`
    for (let n = 2; await fs.stat(path.join(dir, name)).then(() => true, () => false); n++) name = `${base} (${n})${ext}`
    await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()))

    const url = `/videos/${name}`
    // list it in the media library so "Choose video" shows it
    try {
      const lib = JSON.parse(await fs.readFile(LIBRARY, "utf8")) as Record<string, unknown>
      const videos = Array.isArray(lib.videos) ? (lib.videos as string[]) : []
      if (!videos.includes(url)) lib.videos = [...videos, url]
      await fs.writeFile(LIBRARY, JSON.stringify(lib, null, 1))
    } catch {
      // library missing or unreadable: the video still works by its path
    }
    return NextResponse.json({ status: "ok", url })
  } catch (error) {
    console.error("Error uploading video:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload failed" }, { status: 500 })
  }
}
