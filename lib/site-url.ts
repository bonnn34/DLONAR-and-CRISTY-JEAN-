/** Use this project's domain for metadata, sharing and search engines. */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  const deployment = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim()
  const value = configured || deployment || "http://localhost:3000"
  return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`).origin
}
