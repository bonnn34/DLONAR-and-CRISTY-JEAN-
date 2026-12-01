import { type NextRequest, NextResponse } from "next/server"
import { backend, isBackendConfigured } from "@/lib/backend"
import { isDashboardRequest } from "@/lib/dashboard-auth"

/**
 * Dashboard uploads for page content (photos, decorations, music, fonts).
 * Saved in the backend's shared "Gallery" Drive folder; returns a public image URL.
 */

// Must match UPLOAD_TYPES in google-apps-script/wedding-backend.js
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
]
/** Base64 length cap (~3.4 MB file) — keeps requests under the hosting body limit. */
const MAX_BASE64 = 4_500_000

export async function POST(request: NextRequest) {
  if (!isDashboardRequest(request)) {
    return NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
  }
  if (!isBackendConfigured()) {
    return NextResponse.json({ error: "Uploads aren't set up yet." }, { status: 503 })
  }
  try {
    const body = await request.json()
    const mimeType = String(body?.mimeType ?? "")
    const data = String(body?.data ?? "")
    const name = String(body?.name ?? "upload").replace(/[^\w .()-]/g, "").trim().slice(0, 120) || "upload"

    if (!ALLOWED_TYPES.includes(mimeType)) {
      return NextResponse.json({ error: "Only images (JPG, PNG, WebP, GIF) and MP3/M4A audio can be uploaded." }, { status: 400 })
    }
    if (!data || data.length > MAX_BASE64 || !/^[A-Za-z0-9+/]+=*$/.test(data)) {
      return NextResponse.json({ error: "This file is too large (max about 3 MB) or invalid." }, { status: 400 })
    }

    const result = await backend<{ id: string; url: string }>("photos", "upload", { name, mimeType, data })
    return NextResponse.json({ status: "ok", url: result.url })
  } catch (error) {
    console.error("Error uploading site asset:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload failed" }, { status: 500 })
  }
}
