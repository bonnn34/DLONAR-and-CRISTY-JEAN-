import { type NextRequest, NextResponse } from "next/server"
import { isBackendConfigured } from "@/lib/backend"
import { getSiteAsset, SITE_ASSET_ID } from "@/lib/site-asset-store"

// Public Drive files used by the invitation. Upstream requests never carry Google credentials.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isBackendConfigured() || !SITE_ASSET_ID.test(id)) return new NextResponse("Not found", { status: 404 })
  try {
    const asset = await getSiteAsset(id)
    if (!asset) return new NextResponse("Not found", { status: 404 })
    return new NextResponse(new Uint8Array(asset.bytes), {
      headers: {
        "Content-Type": asset.mimeType,
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Error loading Gallery asset:", error)
    return new NextResponse("Couldn't load this file. Please try again.", { status: 502, headers: { "Cache-Control": "no-store" } })
  }
}
