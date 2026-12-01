import { type NextRequest, NextResponse } from "next/server"
import { backend, isBackendConfigured } from "@/lib/backend"
import { isDashboardRequest } from "@/lib/dashboard-auth"
import {
  GUEST_PHOTO_TYPES,
  MAX_GUEST_PHOTO_BASE64,
  allowGuestUpload,
  invalidateGuestPhotoList,
  isPublicGuestPhoto,
  listGuestPhotos,
} from "@/lib/guest-photos"

const NOT_CONFIGURED = { error: "Photo sharing isn't set up yet." }

// GET: photos for the website (hidden ones left out). ?all=1 from the dashboard includes everything.
export async function GET(request: NextRequest) {
  if (!isBackendConfigured()) return NextResponse.json({ photos: [] })
  try {
    const all = request.nextUrl.searchParams.get("all") === "1"
    if (all && !isDashboardRequest(request)) {
      return NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
    }
    const photos = await listGuestPhotos()
    const result = all
      ? photos
      : photos.filter(isPublicGuestPhoto).map(({ id, guest, created }) => ({ id, guest, created }))
    return NextResponse.json({ photos: result }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Error listing guest photos:", error)
    return NextResponse.json({ photos: [], error: "Couldn't load photos" }, { status: 502 })
  }
}

// POST: a guest uploads one photo { guest, name, mimeType, data (base64) }
export async function POST(request: NextRequest) {
  if (!isBackendConfigured()) return NextResponse.json(NOT_CONFIGURED, { status: 503 })

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  if (!allowGuestUpload(ip)) {
    return NextResponse.json({ error: "Too many uploads. Please wait a few minutes." }, { status: 429 })
  }

  try {
    const body = await request.json()
    const mimeType = String(body?.mimeType ?? "")
    const data = String(body?.data ?? "")
    const guest = String(body?.guest ?? "").replace(/[\r\n\t]/g, " ").trim().slice(0, 60)
    const name = String(body?.name ?? "photo").replace(/[^\w .()-]/g, "").trim().slice(0, 80) || "photo"

    if (!guest) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 })
    }
    if (!GUEST_PHOTO_TYPES.includes(mimeType)) {
      return NextResponse.json({ error: "Only JPG, PNG or WebP photos can be uploaded." }, { status: 400 })
    }
    if (!data || data.length > MAX_GUEST_PHOTO_BASE64 || !/^[A-Za-z0-9+/]+=*$/.test(data)) {
      return NextResponse.json({ error: "This photo is too large or invalid." }, { status: 400 })
    }

    const result = await backend<{ id: string }>("photos", "guestUpload", { guest, name, mimeType, data })
    invalidateGuestPhotoList()
    return NextResponse.json({ status: "ok", id: result.id })
  } catch (error) {
    console.error("Error uploading guest photo:", error)
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 })
  }
}
