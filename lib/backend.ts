/**
 * Server-only access to the Google Apps Script backend (google-apps-script/wedding-backend.js).
 *
 * Needs two server environment variables (.env.local locally, Vercel → Environment Variables in production):
 *   APPS_SCRIPT_URL    = the Web app URL of the deployed script
 *   APPS_SCRIPT_SECRET = the admin secret printed by setup()
 * Never expose these with a NEXT_PUBLIC_ prefix.
 */

export type BackendResource =
  | "guests"
  | "guestRequests"
  | "messages"
  | "entourage"
  | "sponsors"
  | "proposals"
  | "proposalRoles"
  | "weddingDetails"
  | "content"
  | "photos"

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL?.trim() ?? ""
const APPS_SCRIPT_SECRET = process.env.APPS_SCRIPT_SECRET?.trim() ?? ""

export function isBackendConfigured(): boolean {
  return APPS_SCRIPT_URL.length > 0 && APPS_SCRIPT_SECRET.length > 0
}

interface ScriptFetchInit {
  method?: "GET" | "POST"
  /** JSON body for POST (an object or an already-stringified JSON string) */
  body?: unknown
  /** Action used for GET requests (default "list") */
  readAction?: string
  cache?: RequestCache
  /** Ignored (kept so existing fetch() options can be passed unchanged) */
  headers?: HeadersInit
}

/**
 * Call the backend for one resource. Returns a normal Response; backend `{ error }` replies
 * come back with a non-2xx status so `if (!response.ok)` checks work.
 */
export async function scriptFetch(resource: BackendResource, init: ScriptFetchInit = {}): Promise<Response> {
  if (!isBackendConfigured()) {
    return Response.json(
      { error: "Backend not configured. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET." },
      { status: 503 },
    )
  }

  const method = init.method ?? (init.body === undefined ? "GET" : "POST")
  const payload =
    typeof init.body === "string"
      ? (JSON.parse(init.body) as Record<string, unknown>)
      : ((init.body ?? {}) as Record<string, unknown>)

  const body = {
    ...payload,
    ...(method === "GET" ? { action: init.readAction ?? "list" } : {}),
    resource,
    secret: APPS_SCRIPT_SECRET,
  }

  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    })
    const text = await res.text()
    let data: unknown
    try {
      data = JSON.parse(text)
    } catch {
      return Response.json({ error: "Backend returned an invalid response" }, { status: 502 })
    }
    const failed = !res.ok || (data !== null && typeof data === "object" && "error" in (data as object))
    return Response.json(data, { status: failed ? (res.ok ? 500 : res.status) : 200 })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Backend request failed" },
      { status: 502 },
    )
  }
}

/** Call the backend and get parsed JSON (throws on error). */
export async function backend<T = unknown>(
  resource: BackendResource,
  action: string,
  payload: Record<string, unknown> = {},
): Promise<T> {
  const res = await scriptFetch(resource, { method: "POST", body: { ...payload, action } })
  const data = (await res.json()) as T & { error?: string }
  if (!res.ok || (data && typeof data === "object" && "error" in data && data.error)) {
    throw new Error(String((data as { error?: string })?.error ?? `Backend error ${res.status}`))
  }
  return data
}
