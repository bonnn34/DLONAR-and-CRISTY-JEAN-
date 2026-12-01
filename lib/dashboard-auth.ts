import { createHash, timingSafeEqual } from "crypto"
import type { NextRequest } from "next/server"

/**
 * Server-only dashboard password check.
 * Set DASHBOARD_PASSWORD in .env.local (and in Vercel → Environment Variables).
 * Never expose it with a NEXT_PUBLIC_ prefix.
 */

export const DASHBOARD_COOKIE = "dashboard_session"

function getPassword(): string {
  return process.env.DASHBOARD_PASSWORD?.trim() ?? ""
}

export function isDashboardPasswordConfigured(): boolean {
  return getPassword().length > 0
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest()
}

export function checkDashboardPassword(input: string): boolean {
  const password = getPassword()
  if (!password) return false
  return timingSafeEqual(sha256(input), sha256(password))
}

/** Cookie value: changes whenever the password (or backend secret) changes, logging everyone out. */
export function dashboardSessionToken(): string {
  return sha256(`dashboard:${getPassword()}:${process.env.APPS_SCRIPT_SECRET ?? ""}`).toString("hex")
}

export function isDashboardRequest(request: NextRequest): boolean {
  if (!isDashboardPasswordConfigured()) return false
  const cookie = request.cookies.get(DASHBOARD_COOKIE)?.value ?? ""
  const expected = dashboardSessionToken()
  return cookie.length === expected.length && timingSafeEqual(Buffer.from(cookie), Buffer.from(expected))
}
