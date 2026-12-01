"use client"

import { CalendarClock, ClipboardList, Heart, Minus, PartyPopper, PenLine, Plus, Search, Type, UserPlus } from "lucide-react"
import { cn } from "@/lib/utils"
import { InfoTip } from "@/components/site-content/info-tip"
import { ObjectFields, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { normalizeRsvp, type RsvpContent, type RsvpMode } from "@/lib/rsvp-content"

/** RSVP tab: how guests RSVP (search vs. type their name), deadline and every text in the section. */

export const RSVP_TAB_GROUPS = ["rsvp", "details"] as const

const isObject = (v: unknown): v is Record<string, Json> => !!v && typeof v === "object" && !Array.isArray(v)

const MODES: { id: RsvpMode; label: string; hint: string; icon: typeof Search }[] = [
  { id: "search", label: "Search my name", hint: "Guests find their name on your guest list. Only invited guests can RSVP.", icon: Search },
  { id: "open", label: "Type my name", hint: "Anyone with the link types their name and RSVPs. They're added to your guest list.", icon: PenLine },
]

export function RsvpEditor({ values, onChange }: { values: Record<string, Json>; onChange: (group: string, value: Json) => void }) {
  const t = normalizeRsvp(values.rsvp)
  const details = isObject(values.details) ? values.details : {}
  const rsvpDetails = isObject(details.rsvp) ? details.rsvp : {}

  const save = (patch: Partial<RsvpContent>) => onChange("rsvp", { ...t, ...patch } as unknown as Json)
  const part = <K extends keyof RsvpContent>(key: K) => (v: Record<string, Json>) => save({ [key]: v } as Partial<RsvpContent>)

  // flags controlled by the panel eyes aren't repeated inside the panels
  const omit = (o: object, keys: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k))) as Record<string, Json>
  const header = omit(t.header, ["showDeadline", "showIntro", t.mode === "open" ? "introSearch" : "introOpen"])
  const extrasOn = t.form.showSong || t.form.showEmail || t.form.showPhone

  return (
    <div className="space-y-2">
      {/* Mode */}
      <section className="rounded-lg border border-[#EADCCB] bg-[#FFFCF8] p-3">
        <h4 className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[#6B4423]">
          <ClipboardList className="h-4 w-4 text-[#A67C52]" /> How guests RSVP <InfoTip path="rsvp.mode" />
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => {
            const active = t.mode === m.id
            const Icon = m.icon
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => save({ mode: m.id })}
                aria-pressed={active}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border bg-white p-2.5 text-left transition-all hover:shadow-md",
                  active ? "border-[#A67C52] ring-2 ring-[#A67C52]/25" : "border-[#E5E7EB]",
                )}
              >
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", active ? "bg-[#A67C52] text-white" : "bg-[#F3F4F6] text-[#6B7280]")}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#374151]">{m.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-[#6B7280]">{m.hint}</span>
                </span>
              </button>
            )
          })}
        </div>

        {t.mode === "open" ? (
          <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg bg-white px-3 py-2 ring-1 ring-[#F3E8DC]">
            <span className="flex-1 text-xs text-[#4B5563]">
              <span className="font-semibold">Most people per RSVP</span>
              <span className="block text-[11px] text-[#9CA3AF]">The guest plus anyone they bring</span>
            </span>
            <span className="inline-flex items-center rounded-lg border border-[#E5E7EB]">
              <button type="button" onClick={() => save({ openMaxGuests: Math.max(1, t.openMaxGuests - 1) })} className="p-2 text-[#6B7280] hover:text-[#6B4423]" aria-label="Fewer">
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#374151]">{t.openMaxGuests}</span>
              <button type="button" onClick={() => save({ openMaxGuests: Math.min(20, t.openMaxGuests + 1) })} className="p-2 text-[#6B7280] hover:text-[#6B4423]" aria-label="More">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </span>
          </div>
        ) : null}
        <p className="mt-2 text-[11px] leading-snug text-[#9CA3AF]">
          {t.mode === "open"
            ? "If someone types a name that's already on your guest list, they get that guest's invitation instead of a duplicate."
            : "Add guests in the dashboard's Guest List tab so they can find their name."}
        </p>
      </section>

      <Panel
        icon={CalendarClock}
        title="Deadline & coordinator"
        info="details.rsvp.deadline"
        defaultOpen
        visible={t.header.showDeadline}
        onToggleVisible={() => save({ header: { ...t.header, showDeadline: !t.header.showDeadline } })}
      >
        <ObjectFields path="details.rsvp" value={rsvpDetails} onChange={(v) => onChange("details", { ...details, rsvp: v })} depth={1} />
      </Panel>

      <Panel
        icon={Type}
        title="Section header"
        info="rsvp.header"
        hint="Eye: intro paragraphs"
        visible={t.header.showIntro}
        onToggleVisible={() => save({ header: { ...t.header, showIntro: !t.header.showIntro } })}
      >
        <ObjectFields path="rsvp.header" value={header} onChange={(v) => save({ header: { ...t.header, ...(v as unknown as RsvpContent["header"]) } })} depth={1} />
      </Panel>

      {t.mode === "search" ? (
        <Panel icon={Search} title="Search box" info="rsvp.search">
          <ObjectFields
            path="rsvp.search"
            value={Object.fromEntries(Object.entries(t.search).filter(([k]) => k !== "allowRequests")) as Record<string, Json>}
            onChange={(v) => save({ search: { ...t.search, ...(v as unknown as RsvpContent["search"]) } })}
            depth={1}
          />
        </Panel>
      ) : (
        <Panel icon={PenLine} title="Name box" info="rsvp.open">
          <ObjectFields path="rsvp.open" value={t.open as unknown as Record<string, Json>} onChange={part("open")} depth={1} />
        </Panel>
      )}

      <Panel
        icon={Heart}
        title="RSVP form"
        info="rsvp.form"
        hint="Eye: optional extras"
        visible={extrasOn}
        onToggleVisible={() => save({ form: { ...t.form, showSong: !extrasOn, showEmail: !extrasOn, showPhone: !extrasOn } })}
      >
        <ObjectFields path="rsvp.form" value={t.form as unknown as Record<string, Json>} onChange={part("form")} depth={1} />
      </Panel>

      <Panel
        icon={PartyPopper}
        title="Thank-you messages"
        info="rsvp.thankYou"
        hint="Eye: “Write a message” button"
        visible={t.thankYou.showMessageButton}
        onToggleVisible={() => save({ thankYou: { ...t.thankYou, showMessageButton: !t.thankYou.showMessageButton } })}
      >
        <ObjectFields
          path="rsvp.thankYou"
          value={omit(t.thankYou, ["showMessageButton"])}
          onChange={(v) => save({ thankYou: { ...t.thankYou, ...(v as unknown as RsvpContent["thankYou"]) } })}
          depth={1}
        />
      </Panel>

      {t.mode === "search" && (
        <Panel
          icon={UserPlus}
          title="Request to join"
          info="rsvp.request"
          hint="Eye: offer it when a name isn't found"
          visible={t.search.allowRequests}
          onToggleVisible={() => save({ search: { ...t.search, allowRequests: !t.search.allowRequests } })}
        >
          <ObjectFields path="rsvp.request" value={t.request as unknown as Record<string, Json>} onChange={part("request")} depth={1} />
        </Panel>
      )}
    </div>
  )
}
