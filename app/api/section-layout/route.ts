import { type NextRequest, NextResponse } from "next/server"
import { isBackendConfigured } from "@/lib/backend"
import { readContentBlob, saveContentKey } from "@/lib/content-store"
import { DEFAULT_SECTION_LAYOUT, normalizeSectionLayout } from "@/lib/section-layout"
import { isDashboardRequest } from "@/lib/dashboard-auth"

// Stored in the backend's "Content" tab under `sectionLayout` (see lib/content-store.ts).

export async function GET() {
  if (!isBackendConfigured()) {
    return NextResponse.json({ configured: false, layout: DEFAULT_SECTION_LAYOUT })
  }
  try {
    const content = await readContentBlob()
    return NextResponse.json(
      { configured: true, layout: normalizeSectionLayout(content.sectionLayout) },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch (error) {
    console.error("Error loading section layout:", error)
    return NextResponse.json({
      configured: true,
      layout: DEFAULT_SECTION_LAYOUT,
      warning: error instanceof Error ? error.message : "Couldn't load saved settings",
    })
  }
}

export async function PUT(request: NextRequest) {
  if (!isDashboardRequest(request)) {
    return NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
  }
  if (!isBackendConfigured()) {
    return NextResponse.json(
      { error: "Saving isn't set up yet. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET." },
      { status: 503 },
    )
  }
  try {
    const body = await request.json()
    if (!Array.isArray(body?.layout)) {
      return NextResponse.json({ error: "layout must be an array" }, { status: 400 })
    }
    const layout = normalizeSectionLayout(body.layout)

    await saveContentKey("sectionLayout", layout)

    return NextResponse.json({ status: "ok", layout })
  } catch (error) {
    console.error("Error saving section layout:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save section layout" },
      { status: 500 },
    )
  }
}
