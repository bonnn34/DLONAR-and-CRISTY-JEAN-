import { type NextRequest, NextResponse } from "next/server"
import { revalidatePath, revalidateTag } from "next/cache"
import { SITE_CONTENT_TAG } from "@/lib/site-config"
import { isBackendConfigured } from "@/lib/backend"
import { isDashboardRequest } from "@/lib/dashboard-auth"
import { saveContentKey } from "@/lib/content-store"
import {
  GROUP_INFO,
  SITE_CONTENT_KEY,
  getEditableDefaults,
  getSiteOverrides,
  isEditableGroup,
  stripHidden,
} from "@/lib/site-overrides"

const MAX_GROUP_BYTES = 200_000
const unauthorized = () => NextResponse.json({ error: "Please log in to the dashboard again." }, { status: 401 })
const notConfigured = () =>
  NextResponse.json({ error: "Saving isn't set up yet. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET." }, { status: 503 })

// GET: defaults + saved edits, for the dashboard editor
export async function GET(request: NextRequest) {
  if (!isDashboardRequest(request)) return unauthorized()
  const overrides = await getSiteOverrides()
  return NextResponse.json(
    { configured: isBackendConfigured(), defaults: getEditableDefaults(), overrides, groups: GROUP_INFO },
    { headers: { "Cache-Control": "no-store" } },
  )
}

// PUT: save one group { group, value }
export async function PUT(request: NextRequest) {
  if (!isDashboardRequest(request)) return unauthorized()
  if (!isBackendConfigured()) return notConfigured()
  try {
    const body = await request.json()
    const group = String(body?.group ?? "")
    if (!isEditableGroup(group)) return NextResponse.json({ error: "Unknown section" }, { status: 400 })
    if (body.value === undefined) return NextResponse.json({ error: "Missing value" }, { status: 400 })

    const value = stripHidden(group, body.value)
    if (JSON.stringify(value).length > MAX_GROUP_BYTES) {
      return NextResponse.json({ error: "This section is too large to save." }, { status: 413 })
    }

    const overrides = { ...(await getSiteOverrides()), [group]: value }
    await saveContentKey(SITE_CONTENT_KEY, overrides)
    revalidateTag(SITE_CONTENT_TAG) // link preview / page metadata pick up the change
    revalidatePath("/gallery") // full gallery page shows the new Page Content → Gallery photos
    return NextResponse.json({ status: "ok", overrides })
  } catch (error) {
    console.error("Error saving page content:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Couldn't save" }, { status: 500 })
  }
}

// DELETE: reset one group to the defaults { group }
export async function DELETE(request: NextRequest) {
  if (!isDashboardRequest(request)) return unauthorized()
  if (!isBackendConfigured()) return notConfigured()
  try {
    const body = await request.json()
    const group = String(body?.group ?? "")
    const overrides = { ...(await getSiteOverrides()) }
    delete overrides[group]
    await saveContentKey(SITE_CONTENT_KEY, overrides)
    revalidateTag(SITE_CONTENT_TAG)
    return NextResponse.json({ status: "ok", overrides })
  } catch (error) {
    console.error("Error resetting page content:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Couldn't reset" }, { status: 500 })
  }
}
