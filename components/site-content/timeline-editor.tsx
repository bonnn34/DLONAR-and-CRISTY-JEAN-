"use client"

import { useState } from "react"
import { ChevronDown, Heart, ListOrdered, Plus, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { AssetField, EyeToggle, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { RowButtons, Text, labelClass, moveItem } from "@/components/site-content/accommodation-block-editor"
import { TIMELINE_ICONS, TimelineIcon } from "@/components/timeline-icons"
import { BLANK_EVENT, normalizeTimeline, type TimelineContent, type TimelineEvent } from "@/lib/timeline-content"

/** Wedding Timeline tab: header, moments (time, name, place, icon), closing words. */

function EventIcon({ e, className = "h-5 w-5" }: { e: TimelineEvent; className?: string }) {
  if (e.iconImage) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={e.iconImage} alt="" className={cn("object-contain", className)} style={{ filter: "brightness(0)" }} />
  }
  return <TimelineIcon name={e.icon} className={className} />
}

function EventCard({ e, index, count, open, onOpen, onChange, onMove, onRemove }: {
  e: TimelineEvent
  index: number
  count: number
  open: boolean
  onOpen: () => void
  onChange: (e: TimelineEvent) => void
  onMove: (d: number) => void
  onRemove: () => void
}) {
  const set = (p: Partial<TimelineEvent>) => onChange({ ...e, ...p })
  return (
    <div className={cn("rounded-lg border bg-white", e.hidden ? "border-dashed border-[#D1D5DB] opacity-60" : "border-[#E5E7EB]")}>
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF3E6] text-[#8B6542]">
            <EventIcon e={e} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#374151]">{e.title || "Untitled moment"}</span>
            <span className="block truncate text-[11px] text-[#9CA3AF]">{[e.time, e.location].filter(Boolean).join(" · ") || "No time yet"}</span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
        </button>
        <EyeToggle visible={!e.hidden} onToggle={() => set({ hidden: !e.hidden })} />
        <RowButtons index={index} count={count} onMove={onMove} onRemove={onRemove} />
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-[#F3F4F6] p-2.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Text label="Time" value={e.time} onChange={(time) => set({ time })} placeholder="e.g. 4:00 PM" />
            <Text label="Name" value={e.title} onChange={(title) => set({ title })} placeholder="e.g. Processional" />
            <div className="sm:col-span-2">
              <Text label="Place" value={e.location} onChange={(location) => set({ location })} placeholder="{venue} or a place name" />
            </div>
            <div className="sm:col-span-2">
              <Text label="Short description (optional)" value={e.description} onChange={(description) => set({ description })} long />
            </div>
          </div>

          <div>
            <span className={labelClass}>Icon</span>
            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-7">
              {Object.entries(TIMELINE_ICONS).map(([key, { label, Icon }]) => {
                const active = !e.iconImage && e.icon === key
                return (
                  <button
                    key={key}
                    type="button"
                    title={label}
                    onClick={() => set({ icon: key, iconImage: "" })}
                    className={cn(
                      "flex flex-col items-center gap-0.5 rounded-md border px-1 py-1.5 text-[#6B4423]",
                      active ? "border-[#A67C52] bg-[#FFF8F0] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] hover:border-[#D6BFA4]",
                    )}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="w-full truncate text-center text-[9.5px] text-[#6B7280]">{label}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <span className={labelClass}>Or upload your own icon (PNG with a transparent background — shown in white)</span>
            <AssetField value={e.iconImage} onChange={(iconImage) => set({ iconImage })} kind="image" prefer="decorations" />
            {e.iconImage && (
              <button type="button" onClick={() => set({ iconImage: "" })} className="mt-1 text-[11px] font-semibold text-[#A67C52] hover:underline">
                Use the built-in icon instead
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function TimelineEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeTimeline(value)
  const [open, setOpen] = useState<number | null>(null)
  const save = (p: Partial<TimelineContent>) => onChange({ ...c, ...p } as unknown as Json)
  const setEvents = (events: TimelineEvent[]) => save({ events })

  return (
    <div className="space-y-2">
      <Panel icon={Type} title="Header" info="timeline" defaultOpen>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Text label="Title" value={c.title} onChange={(title) => save({ title })} />
          <Text label="Script line" value={c.script} onChange={(script) => save({ script })} />
          <div className="sm:col-span-2">
            <Text label="Intro" value={c.intro} onChange={(intro) => save({ intro })} long />
          </div>
        </div>
      </Panel>

      <Panel icon={ListOrdered} title={`Moments (${c.events.filter((e) => !e.hidden).length} shown)`} info="timeline" hint="In order, top to bottom" defaultOpen>
        <div className="space-y-1.5">
          {c.events.map((e, i) => (
            <EventCard
              key={i}
              e={e}
              index={i}
              count={c.events.length}
              open={open === i}
              onOpen={() => setOpen(open === i ? null : i)}
              onChange={(ne) => setEvents(c.events.map((x, j) => (j === i ? ne : x)))}
              onMove={(d) => {
                setEvents(moveItem(c.events, i, d))
                setOpen(i + d)
              }}
              onRemove={() => window.confirm(`Delete “${e.title || "this moment"}”?`) && setEvents(c.events.filter((_, j) => j !== i))}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setEvents([...c.events, { ...BLANK_EVENT }])
            setOpen(c.events.length)
          }}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
        >
          <Plus className="h-3.5 w-3.5" /> Add moment
        </button>
      </Panel>

      <Panel
        icon={Heart}
        title="Closing words"
        info="timeline.closing"
        hint="Shown under the timeline"
        visible={c.closing.show}
        onToggleVisible={() => save({ closing: { ...c.closing, show: !c.closing.show } })}
      >
        <div className="space-y-2.5">
          <Text label="Message" value={c.closing.text} onChange={(text) => save({ closing: { ...c.closing, text } })} long />
          <Text label="Sign-off (script)" value={c.closing.signoff} onChange={(signoff) => save({ closing: { ...c.closing, signoff } })} placeholder="With love, {coupleNames}" />
        </div>
      </Panel>
    </div>
  )
}
