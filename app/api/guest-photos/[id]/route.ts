import { type NextRequest, NextResponse } from "next/server"
import { backend, isBackendConfigured } from "@/lib/backend"
import { isDashboardRequest } from "@/lib/dashboard-auth"
import {
  GUEST_PHOTO_ID,
  GUEST_PHOTO_TYPES,
  cacheGuestImage,
  forgetGuestImage,
  getCachedGuestImage,
  invalidateGuestPhotoList,
  isPublicGuestPhoto,
  listGuestPhotos,
} from "@/lib/guest-photos"

type Params = { params: Promise<{ id: string }> }

// GET: the image itself (hidden photos only for the dashboard)
export async function GET(request: NextRequest, { params }: Params) {
  const { id } = await params
  if (!isBackendConfigured() || !GUEST_PHOTO_ID.test(id)) {
    return new NextResponse("Not found", { status: 404 })
  }
  const dashboard = isDashboardRequest(request)
  try {
    const photo = (await listGuestPhotos()).find((p) => p.id === id)
    if (!photo || (!dashboard && !isPublicGuestPhoto(photo))) {
      return new NextResponse("Not found", { status: 404 })
    }
    let image = getCachedGuestImage(id)
    if (!image) {
      const file = await backend<{ mimeType: string; data: string }>("photos", "guestData", { id })
      const type = GUEST_PHOTO_TYPES.includes(file.mimeType) ? file.mimeType : "application/octet-stream"
      image = { type, bytes: Buffer.from(file.data, "base64") }
      cacheGuestImage(id, image.type, image.bytes)
    }
    return new NextResponse(new Uint8Array(image.bytes), {
      headers: {
        "Content-Type": image.type,
        // A photo's content never changes for its id, so browsers/CDN can keep it
        "Cache-Control": dashboard ? "private, max-age=3600" : "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Error loading guest photo:", error)
    return new NextResponse("Not found", { status: 404 })
  }
}

// PATCH: dashboard shows/hides/deletes a photo { status: "shown" | "hidden" | "delete" }
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!isDashboardRequest(request)) {
    return NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
  }
  const { id } = await params
  if (!GUEST_PHOTO_ID.test(id)) return NextResponse.json({ error: "Invalid photo id" }, { status: 400 })
  try {
    const body = await request.json()
    const status = String(body?.status ?? "")
    if (!["shown", "hidden", "delete"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }
    await backend("photos", "guestSet", { id, status })
    invalidateGuestPhotoList()
    if (status === "delete") forgetGuestImage(id)
    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Error updating guest photo:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Couldn't update the photo" },
      { status: 500 },
    )
  }
}
