/**
 * Wedding Timeline — edit in dashboard → Page Content → Wedding Timeline.
 * Each event shows a built-in line icon or your own uploaded icon (PNG with a transparent background;
 * it is drawn in white over the section). Texts may use placeholders like {venue} or {ceremonyTime}.
 */

export interface TimelineEvent {
  time: string
  title: string
  description: string
  location: string
  /** Built-in icon (see components/timeline-icons.tsx) */
  icon: string
  /** Uploaded icon — used instead of the built-in one when set */
  iconImage: string
  hidden?: boolean
}

export interface TimelineContent {
  title: string
  script: string
  intro: string
  events: TimelineEvent[]
  closing: { show: boolean; text: string; signoff: string }
}

export const BLANK_EVENT: TimelineEvent = { time: "", title: "New moment", description: "", location: "{venue}", icon: "heart", iconImage: "" }

const ev = (time: string, title: string, icon: string, iconImage: string): TimelineEvent => ({
  time,
  title,
  description: "",
  location: "{venue}",
  icon,
  iconImage,
})

export const DEFAULT_TIMELINE: TimelineContent = {
  title: "Wedding Timeline",
  script: "Our day, moment by moment",
  intro: "A simple overview of the key moments of our day, from arrival to farewell.",
  events: [
    ev("3:30 PM", "Assembly", "guests", "/weddingtimeline/arrivalimage.png"),
    ev("4:00 PM", "Processional", "rings", "/weddingtimeline/WeddingCeremony.png"),
    ev("5:00 PM", "Photos", "camera", "/weddingtimeline/PhotoSession.png"),
    ev("5:30 PM", "Cocktail Hour", "cocktail", "/weddingtimeline/CockTailHour.png"),
    ev("6:00 PM", "Reception", "toast", "/weddingtimeline/reception welcom.png"),
    ev("7:00 PM", "Dinner", "dinner", "/weddingtimeline/DinnerService.png"),
    ev("8:30 PM", "End of Program", "car", "/weddingtimeline/SendOff.png"),
  ],
  closing: {
    show: true,
    text: "Every moment of this day is sweeter because you are part of it. Thank you for celebrating with us.",
    signoff: "With love, {coupleNames}",
  },
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d)

export function normalizeTimeline(raw: unknown): TimelineContent {
  const r = isObject(raw) ? raw : {}
  const d = DEFAULT_TIMELINE
  const c = isObject(r.closing) ? r.closing : {}
  return {
    title: str(r.title, d.title),
    script: str(r.script, d.script),
    intro: str(r.intro, d.intro),
    events: Array.isArray(r.events)
      ? r.events.filter(isObject).map((e) => ({
          time: str(e.time),
          title: str(e.title),
          description: str(e.description),
          location: str(e.location),
          icon: str(e.icon, "heart"),
          iconImage: str(e.iconImage),
          hidden: e.hidden === true,
        }))
      : d.events,
    closing: {
      show: typeof c.show === "boolean" ? c.show : d.closing.show,
      text: str(c.text, d.closing.text),
      signoff: str(c.signoff, d.closing.signoff),
    },
  }
}
