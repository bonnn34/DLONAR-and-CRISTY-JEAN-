/**
 * Placeholders usable in any Page Content text, e.g. "{groomNickname} & {brideNickname}".
 * They are filled from the Couple / Wedding / Ceremony / RSVP values when the site is shown,
 * so changing a name or date in one place updates it everywhere. Matching ignores case.
 */

type Cfg = Record<string, unknown>

const get = (obj: unknown, path: string): string => {
  let cur: unknown = obj
  for (const key of path.split(".")) {
    if (!cur || typeof cur !== "object") return ""
    cur = (cur as Cfg)[key]
  }
  return typeof cur === "string" ? cur : ""
}

export const PLACEHOLDERS: { token: string; label: string; value: (c: unknown) => string }[] = [
  { token: "brideNickname", label: "Bride's nickname", value: (c) => get(c, "couple.brideNickname") || get(c, "couple.bride") },
  { token: "groomNickname", label: "Groom's nickname", value: (c) => get(c, "couple.groomNickname") || get(c, "couple.groom") },
  { token: "bride", label: "Bride's full name", value: (c) => get(c, "couple.bride") },
  { token: "groom", label: "Groom's full name", value: (c) => get(c, "couple.groom") },
  {
    token: "coupleNames",
    label: "Groom & Bride nicknames",
    value: (c) => [get(c, "couple.groomNickname") || get(c, "couple.groom"), get(c, "couple.brideNickname") || get(c, "couple.bride")].filter(Boolean).join(" & "),
  },
  { token: "weddingDate", label: "Wedding date", value: (c) => get(c, "wedding.date") },
  { token: "weddingTime", label: "Wedding time", value: (c) => get(c, "wedding.time") },
  { token: "venue", label: "Wedding venue", value: (c) => get(c, "wedding.venue") },
  { token: "ceremonyTime", label: "Ceremony time", value: (c) => get(c, "ceremony.time") },
  { token: "guestsTime", label: "Guests' arrival time", value: (c) => get(c, "ceremony.guestsTime") },
  { token: "rsvpDeadline", label: "RSVP deadline", value: (c) => get(c, "details.rsvp.deadline") },
]

const TOKEN_RE = new RegExp(`\\{(${PLACEHOLDERS.map((p) => p.token).join("|")})\\}`, "gi")

/** Replace placeholders in one string with the given values (token → value, lower-case keys). */
export function fillText(text: string, values: Record<string, string>): string {
  if (!text.includes("{")) return text
  return text.replace(TOKEN_RE, (match, token: string) => values[token.toLowerCase()] ?? match)
}

/** Lower-case token → value, read from the config before anything is filled in. */
export function placeholderValues(config: unknown): Record<string, string> {
  // the values themselves may contain placeholders (e.g. a nickname left empty) — resolve one level
  const raw = Object.fromEntries(PLACEHOLDERS.map((p) => [p.token.toLowerCase(), p.value(config)]))
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, fillText(v, raw)]))
}

function fillDeep(value: unknown, values: Record<string, string>): unknown {
  if (typeof value === "string") return fillText(value, values)
  if (Array.isArray(value)) return value.map((v) => fillDeep(v, values))
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillDeep(v, values)]))
  }
  return value
}

/** Copy of the whole site config with every placeholder filled in. */
export function fillPlaceholders<T>(config: T): T {
  return fillDeep(config, placeholderValues(config)) as T
}
