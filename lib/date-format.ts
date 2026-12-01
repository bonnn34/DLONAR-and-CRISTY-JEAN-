/**
 * Converts between the page's display formats ("October 11, 2026", "4:00 PM")
 * and the values HTML date/time inputs use ("2026-10-11", "16:00").
 */

export const TIME_RE = /^(\d{1,2}):(\d{2})\s*([AP]M)?$/i

export function toIsoDate(text: string): string {
  const d = new Date(text)
  if (Number.isNaN(d.getTime())) return ""
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function fromIsoDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  if (!y || !m || !d) return ""
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
}

export function weekday(text: string): string {
  const d = new Date(text)
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { weekday: "long" })
}

export function toIsoTime(text: string): string {
  const m = text.trim().match(TIME_RE)
  if (!m) return ""
  let h = Number(m[1])
  if (m[3]) h = (h % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0)
  return `${String(h).padStart(2, "0")}:${m[2]}`
}

export function fromIsoTime(iso: string): string {
  const [h, min] = iso.split(":").map(Number)
  if (Number.isNaN(h) || Number.isNaN(min)) return ""
  return `${h % 12 || 12}:${String(min).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}

/** A display date like "October 11, 2026" (has letters and parses). */
export const isDisplayDate = (v: string) => /[a-z]/i.test(v) && !Number.isNaN(Date.parse(v))
