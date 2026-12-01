import { type NextRequest, NextResponse } from "next/server"
import { PROPOSAL_ROLES } from "@/lib/proposal-roles"
import { scriptFetch } from "@/lib/backend"
import {
  getManagedProposalRoles,
  isProposalRolesStoreConfigured,
} from "@/lib/proposal-roles-store"

const NOT_CONFIGURED = {
  error:
    "Role editing isn't set up yet. Deploy google-apps-script/wedding-backend.js and set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET.",
}

const CATEGORIES = ["Entourage", "Principal Sponsor"]
const TYPES = ["entourage", "sponsor-ninong", "sponsor-ninang"]

async function postToScript(body: Record<string, unknown>) {
  const res = await scriptFetch("proposalRoles", { method: "POST", body })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data?.error) throw new Error(String(data?.error || `Role store responded with ${res.status}`))
  return data
}

// GET: all roles (built-in + edits + custom), including hidden ones for the dashboard
export async function GET() {
  const roles = await getManagedProposalRoles()
  return NextResponse.json({ configured: isProposalRolesStoreConfigured(), roles })
}

// PUT: add or update a role
export async function PUT(request: NextRequest) {
  if (!isProposalRolesStoreConfigured()) return NextResponse.json(NOT_CONFIGURED, { status: 503 })
  try {
    const body = await request.json()
    const id = String(body.id ?? "").trim()
    const title = String(body.title ?? "").trim()
    const category = String(body.category ?? "")
    const type = String(body.type ?? "")
    const isDefault = PROPOSAL_ROLES.some((r) => r.id === id)

    if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(id)) {
      return NextResponse.json({ error: "Invalid role id" }, { status: 400 })
    }
    if (!title && !isDefault) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }
    if (!CATEGORIES.includes(category) || !TYPES.includes(type)) {
      return NextResponse.json({ error: "Invalid category or type" }, { status: 400 })
    }

    await postToScript({
      action: "upsert",
      id,
      title: title.slice(0, 80),
      category,
      type,
      roleCategory: String(body.roleCategory ?? "").trim().slice(0, 80),
      description: String(body.description ?? "").trim().slice(0, 1000),
      hidden: body.hidden === true,
    })
    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Error saving proposal role:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save role" },
      { status: 500 },
    )
  }
}

// DELETE: delete a custom role, or reset a built-in role to its default
export async function DELETE(request: NextRequest) {
  if (!isProposalRolesStoreConfigured()) return NextResponse.json(NOT_CONFIGURED, { status: 503 })
  try {
    const body = await request.json()
    const id = String(body.id ?? "").trim()
    if (!id) return NextResponse.json({ error: "Role id is required" }, { status: 400 })
    await postToScript({ action: "delete", id })
    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Error deleting proposal role:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete role" },
      { status: 500 },
    )
  }
}
