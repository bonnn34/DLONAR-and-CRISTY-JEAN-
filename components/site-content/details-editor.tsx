"use client"

import { BellRing, ChevronDown, Church, Flower2, LayoutTemplate, PartyPopper, Shirt, Sparkles, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { InfoTip } from "@/components/site-content/info-tip"
import { EyeToggle, ObjectFields, type Json } from "@/components/site-content/fields"
import { DEFAULT_DETAILS_SECTION, DETAILS_LAYOUTS, type DetailsLayout } from "@/lib/details-content"

/**
 * Details tab: one place for the Details section — layout, ceremony, reception,
 * attire guide, dress-code summary and gentle reminders. Edits several content groups at once.
 */

export const DETAILS_TAB_GROUPS = ["detailsSection", "ceremony", "reception", "dressCode"] as const

type Values = Record<string, Json>
const isObject = (v: unknown): v is Record<string, Json> => !!v && typeof v === "object" && !Array.isArray(v)

export function Panel({
  icon: Icon,
  title,
  info,
  hint,
  defaultOpen = false,
  visible,
  onToggleVisible,
  children,
}: {
  icon: typeof Church
  title: string
  info: string
  hint?: string
  defaultOpen?: boolean
  /** When set, an eye in the header shows/hides this part on the page */
  visible?: boolean
  onToggleVisible?: () => void
  children: React.ReactNode
}) {
  const hidden = visible === false
  return (
    // same `name` = accordion: opening one panel closes the others in this tab
    <details
      name="content-panel"
      open={defaultOpen}
      className={cn("group rounded-lg border bg-[#FFFCF8] open:shadow-sm", hidden ? "border-dashed border-[#D1D5DB]" : "border-[#EADCCB]")}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2">
        <Icon className="h-3.5 w-3.5 shrink-0 text-[#A67C52]" />
        <span className={cn("flex min-w-0 flex-1 items-center gap-1.5 text-[13px] font-semibold text-[#6B4423]", hidden && "opacity-60")}>
          <span className="truncate">{title}</span>
          <InfoTip path={info} />
          {hidden && <span className="shrink-0 rounded-full bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#6B7280]">Hidden</span>}
          {hint && <span className="hidden truncate text-[11px] font-normal text-[#9CA3AF] md:inline">{hint}</span>}
        </span>
        {onToggleVisible && <EyeToggle visible={!hidden} onToggle={onToggleVisible} />}
        <ChevronDown className="h-4 w-4 shrink-0 text-[#A67C52] transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-[#F3E8DC] p-3">{children}</div>
    </details>
  )
}

/** Tiny drawing of each layout option. */
function LayoutSketch({ id }: { id: DetailsLayout }) {
  const card = (label: string, tone: string) => (
    <span className={cn("flex h-7 flex-1 items-center justify-center rounded text-[8px] font-bold uppercase tracking-wide text-white", tone)}>{label}</span>
  )
  return (
    <span className="flex w-full flex-col gap-1">
      {id === "combined" && card("Ceremony + Reception", "bg-[#A67C52]")}
      {id === "both" && (
        <>
          {card("Ceremony", "bg-[#A67C52]")}
          {card("Reception", "bg-[#C9A983]")}
        </>
      )}
      {id === "ceremony" && card("Ceremony", "bg-[#A67C52]")}
      {id === "reception" && card("Reception", "bg-[#C9A983]")}
    </span>
  )
}

export function DetailsEditor({ values, onChange }: { values: Values; onChange: (group: string, value: Json) => void }) {
  const section = isObject(values.detailsSection) ? values.detailsSection : {}
  const ceremony = isObject(values.ceremony) ? values.ceremony : {}
  const reception = isObject(values.reception) ? values.reception : {}
  const dressCode = isObject(values.dressCode) ? values.dressCode : {}
  const layout = (typeof section.layout === "string" ? section.layout : "combined") as DetailsLayout

  const setSection = (patch: Record<string, Json>) => onChange("detailsSection", { ...section, ...patch })
  const headerFields: Record<string, Json> = {
    eyebrow: section.eyebrow ?? "",
    intro: section.intro ?? "",
    ...(layout === "combined" ? { combinedLabel: section.combinedLabel ?? "" } : {}),
  }
  const dressSummary: Record<string, Json> = { theme: dressCode.theme ?? "", note: dressCode.note ?? "" }
  const savedAttire = isObject(section.attire) ? section.attire : {}
  // cards saved before a field existed still get it in the form (e.g. "Palette label")
  const cardFields = DEFAULT_DETAILS_SECTION.attire.cards[0] as unknown as Record<string, Json>
  const attire: Record<string, Json> = Array.isArray(savedAttire.cards)
    ? {
        ...savedAttire,
        cards: savedAttire.cards.map((c) =>
          isObject(c)
            ? {
                ...cardFields,
                palette: [],
                groups: [],
                ...c,
                paletteLabel: c.paletteLabel ?? "Color Guide",
                // a colour added as plain text becomes { name, hex } so it shows a colour picker
                ...(Array.isArray(c.palette)
                  ? {
                      palette: c.palette.map((p) =>
                        isObject(p) ? p : { name: "", hex: typeof p === "string" && /^#[0-9a-f]{3,8}$/i.test(p) ? p : "#FFFFFF" },
                      ),
                    }
                  : {}),
              }
            : c,
        ),
      }
    : savedAttire
  const reminders = isObject(section.reminders) ? section.reminders : {}
  // "show" is controlled by the eye in the panel header, so it isn't repeated in the form
  const withoutShow = (o: Record<string, Json>) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== "show"))

  return (
    <div className="space-y-2">
      {/* Layout */}
      <section className="rounded-xl border border-[#EADCCB] bg-[#FFFCF8] p-3 sm:p-4">
        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#6B4423]">
          <LayoutTemplate className="h-4 w-4 text-[#A67C52]" /> What to show
          <InfoTip path="detailsSection.layout" />
        </h4>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {DETAILS_LAYOUTS.map((l) => {
            const active = layout === l.id
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setSection({ layout: l.id })}
                aria-pressed={active}
                className={cn(
                  "flex flex-col gap-2 rounded-lg border bg-white p-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                  active ? "border-[#A67C52] ring-2 ring-[#A67C52]/25" : "border-[#E5E7EB]",
                )}
              >
                <LayoutSketch id={l.id} />
                <span>
                  <span className="block text-sm font-semibold text-[#374151]">{l.label}</span>
                  <span className="block text-[11px] leading-snug text-[#9CA3AF]">{l.hint}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <Panel icon={Type} title="Section header" info="detailsSection.intro">
        <ObjectFields path="detailsSection" value={headerFields} onChange={(v) => setSection(v)} depth={1} />
      </Panel>

      {layout !== "reception" && (
        <Panel
          icon={Church}
          title={layout === "combined" ? "Ceremony & Reception" : "Ceremony"}
          info="ceremony"
          hint={layout === "combined" ? "The combined card uses these details" : undefined}
          defaultOpen
        >
          <ObjectFields path="ceremony" value={ceremony} onChange={(v) => onChange("ceremony", v)} depth={1} />
        </Panel>
      )}

      {(layout === "both" || layout === "reception") ? (
        <Panel icon={PartyPopper} title="Reception" info="reception">
          <ObjectFields path="reception" value={reception} onChange={(v) => onChange("reception", v)} depth={1} />
        </Panel>
      ) : (
        <Panel icon={PartyPopper} title="Reception" info="reception" hint="Not shown as a card in this layout — still used by the Timeline and Footer">
          <ObjectFields path="reception" value={reception} onChange={(v) => onChange("reception", v)} depth={1} />
        </Panel>
      )}

      <Panel
        icon={Shirt}
        title="Attire guide"
        info="detailsSection.attire"
        hint="Cards with image, colour palette and notes — add as many as you need"
        visible={attire.show !== false}
        onToggleVisible={() => setSection({ attire: { ...attire, show: attire.show === false } })}
      >
        <ObjectFields
          path="detailsSection.attire"
          value={withoutShow(attire)}
          onChange={(v) => setSection({ attire: { ...v, show: attire.show !== false } })}
          depth={1}
        />
      </Panel>

      <Panel icon={Sparkles} title="Dress code summary" info="dressCode" hint="Short version used in the FAQ">
        <ObjectFields path="dressCode" value={dressSummary} onChange={(v) => onChange("dressCode", { ...dressCode, ...v })} depth={1} />
      </Panel>

      <Panel
        icon={BellRing}
        title="Gentle reminders"
        info="detailsSection.reminders"
        hint="Tip: {guestsTime}, {ceremonyTime}, {brideNickname}… are filled in automatically"
        visible={reminders.show !== false}
        onToggleVisible={() => setSection({ reminders: { ...reminders, show: reminders.show === false } })}
      >
        <ObjectFields
          path="detailsSection.reminders"
          value={withoutShow(reminders)}
          onChange={(v) => setSection({ reminders: { ...v, show: reminders.show !== false } })}
          depth={1}
        />
      </Panel>

      <Panel icon={Flower2} title="Corner decorations" info="detailsSection.decorations">
        <ObjectFields
          path="detailsSection.decorations"
          value={isObject(section.decorations) ? section.decorations : {}}
          onChange={(v) => setSection({ decorations: v })}
          depth={1}
        />
      </Panel>
    </div>
  )
}
