import { type NextRequest, NextResponse } from "next/server"
import {
  DASHBOARD_COOKIE,
  checkDashboardPassword,
  dashboardSessionToken,
  isDashboardPasswordConfigured,
} from "@/lib/dashboard-auth"

// POST: log in with { password }; sets an httpOnly session cookie
export async function POST(request: NextRequest) {
  if (!isDashboardPasswordConfigured()) {
    return NextResponse.json(
      {
        error: process.env.VERCEL
          ? "Dashboard password isn't set. Add DASHBOARD_PASSWORD in Vercel > Project Settings > Environment Variables, then redeploy."
          : "Dashboard password isn't set. Add DASHBOARD_PASSWORD to .env.local and restart the development server.",
      },
      { status: 503 },
    )
  }
  const body = await request.json().catch(() => ({}))
  const password = typeof body?.password === "string" ? body.password : ""
  if (!checkDashboardPassword(password)) {
    return NextResponse.json({ error: "Incorrect password. Please try again." }, { status: 401 })
  }

  const res = NextResponse.json({ status: "ok" })
  res.cookies.set(DASHBOARD_COOKIE, dashboardSessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
  return res
}

// DELETE: log out
export async function DELETE() {
  const res = NextResponse.json({ status: "ok" })
  res.cookies.delete(DASHBOARD_COOKIE)
  return res
}
