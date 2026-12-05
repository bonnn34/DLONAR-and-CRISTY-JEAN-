"use client"

import { useEffect, useMemo, useState } from "react"
import { AlertCircle, CheckCircle, ExternalLink, Loader2, RotateCcw, Save } from "lucide-react"
import { cn } from "@/lib/utils"
import { ObjectFields, ValueField, humanize, type Json } from "@/components/site-content/fields"
import { LinkPreviewEditor, type LinkMeta } from "@/components/site-content/link-preview-editor"
import { InfoTip } from "@/components/site-content/info-tip"
import { ThemeEditor } from "@/components/site-content/theme-editor"
import { WeddingEditor } from "@/components/site-content/wedding-editor"
import { DETAILS_TAB_GROUPS, DetailsEditor } from "@/components/site-content/details-editor"
import { LoveStoryEditor } from "@/components/site-content/love-story-editor"
import { RSVP_TAB_GROUPS, RsvpEditor } from "@/components/site-content/rsvp-editor"
import { RegistryEditor } from "@/components/site-content/registry-editor"
import { PlaylistEditor } from "@/components/site-content/playlist-editor"
import { PlaceholderBar } from "@/components/site-content/placeholder-bar"
import { SnapShareEditor } from "@/components/site-content/snap-share-editor"
import { AccommodationEditor } from "@/components/site-content/accommodation-editor"
import { ProposalPageEditor } from "@/components/site-content/proposal-page-editor"
import { EnvelopeEditor, HeroEditor, LoadingScreenEditor, OpeningCardEditor } from "@/components/site-content/intro-editors"
import { MobileSectionPicker } from "@/components/site-content/section-picker"
import { SectionBackgroundsEditor } from "@/components/site-content/section-backgrounds-editor"
import { TimelineEditor } from "@/components/site-content/timeline-editor"
import { EntourageEditor } from "@/components/site-content/entourage-editor"
import { DecorationsEditor } from "@/components/site-content/decorations-editor"

type Groups = Record<string, { label: string; hint?: string }>

/** Tabs that edit several content groups together (tab id → groups). Their groups get no tab of their own. */
const COMBINED_TABS: Record<string, { label: string; hint: string; groups: readonly string[] }> = {
  detailsTab: { label: "Details", hint: "Ceremony, reception, attire, reminders", groups: DETAILS_TAB_GROUPS },
  rsvpTab: { label: "RSVP", hint: "Search or type-your-name, deadline, all texts", groups: RSVP_TAB_GROUPS },
}
const groupsOfTab = (tab: string) => COMBINED_TABS[tab]?.groups ?? [tab]

const isObject = (v: unknown): v is Record<string, Json> => !!v && typeof v === "object" && !Array.isArray(v)

/** Same rule as the server: objects merge, arrays/values replace. */
function merge(base: Json, override: Json | undefined): Json {
  if (override === undefined) return base
  if (isObject(base) && isObject(override)) {
    const out: Record<string, Json> = { ...base }
    for (const [k, v] of Object.entries(override)) out[k] = merge(base[k], v)
    return out
  }
  return override
}

export function SiteContentEditor() {
  const [defaults, setDefaults] = useState<Record<string, Json>>({})
  const [overrides, setOverrides] = useState<Record<string, Json>>({})
  const [groups, setGroups] = useState<Groups>({})
  const [configured, setConfigured] = useState(true)
  const [active, setActive] = useState<string>("")
  /** Unsaved edits of the active tab, per content group */
  const [draft, setDraft] = useState<Record<string, Json> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: "ok" | "error"; text: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    ;(async () => {
      try {
        const res = await fetch("/api/site-content", { cache: "no-store", signal: controller.signal })
        const data = await res.json()
        if (controller.signal.aborted) return
        if (!res.ok) throw new Error(data?.error || "Couldn't load content")
        setDefaults(data.defaults ?? {})
        setOverrides(data.overrides ?? {})
        setGroups(data.groups ?? {})
        setConfigured(data.configured !== false)
        setActive("couple" in (data.defaults ?? {}) ? "couple" : Object.keys(data.defaults ?? {})[0] ?? "")
      } catch (e) {
        if (!controller.signal.aborted) setNotice({ type: "error", text: e instanceof Error ? e.message : "Couldn't load content" })
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    })()
    return () => controller.abort()
  }, [])

  const groupKeys = useMemo(() => {
    // listed groups first (in GROUP_INFO order), then anything new from content/site.ts
    const known = Object.keys(groups).filter((k) => k in defaults)
    const all = [...known, ...Object.keys(defaults).filter((k) => !known.includes(k))]
    // combined tabs take the place of their first group
    const tabs: string[] = []
    for (const key of all) {
      const combined = Object.entries(COMBINED_TABS).find(([, t]) => t.groups.includes(key))
      if (!combined) tabs.push(key)
      else if (!tabs.includes(combined[0])) tabs.push(combined[0])
    }
    return tabs
  }, [groups, defaults])

  const activeGroups = groupsOfTab(active).filter((g) => g in defaults)
  const saved: Record<string, Json> = Object.fromEntries(activeGroups.map((g) => [g, merge(defaults[g], overrides[g])]))
  const current = draft ?? saved
  const changedGroups = draft ? activeGroups.filter((g) => JSON.stringify(draft[g]) !== JSON.stringify(saved[g])) : []
  const dirty = changedGroups.length > 0
  const setGroup = (group: string, value: Json) => setDraft({ ...current, [group]: value })
  const isEdited = (tab: string) => groupsOfTab(tab).some((g) => g in overrides)

  const choose = (key: string) => {
    if (key === active) return
    if (dirty && !window.confirm("You have unsaved changes. Discard them?")) return
    setDraft(null)
    setNotice(null)
    setActive(key)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const save = async () => {
    if (!dirty || draft === null) return
    setIsSaving(true)
    setNotice(null)
    try {
      // one request per changed group (the store saves them one at a time)
      for (const group of changedGroups) {
        const res = await fetch("/api/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ group, value: draft[group] }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data?.error || "Couldn't save")
        setOverrides(data.overrides ?? {})
      }
      setDraft(null)
      setNotice({ type: "ok", text: "Saved. Refresh the invitation page to see it." })
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Couldn't save" })
    } finally {
      setIsSaving(false)
    }
  }

  const reset = async () => {
    if (!window.confirm(`Reset “${label(active)}” to the original content? Your edits to this part will be removed.`)) return
    setIsSaving(true)
    setNotice(null)
    try {
      for (const group of activeGroups.filter((g) => g in overrides)) {
        const res = await fetch("/api/site-content", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ group }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data?.error || "Couldn't reset")
        setOverrides(data.overrides ?? {})
      }
      setDraft(null)
      setNotice({ type: "ok", text: "Reset to the original content." })
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Couldn't reset" })
    } finally {
      setIsSaving(false)
    }
  }

  const label = (key: string) => COMBINED_TABS[key]?.label ?? groups[key]?.label ?? humanize(key)
  const hint = (key: string) => COMBINED_TABS[key]?.hint ?? groups[key]?.hint

  return (
    // .content-editor: compact, phone-friendly fields and rows (app/globals.css)
    <div className="content-editor pb-24">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#111827] sm:text-2xl">Page Content</h2>
          <p className="mt-1 text-sm text-[#6B7280]">Edit the words, photos, decorations and links shown on the invitation.</p>
        </div>
        <a
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#6B4423] hover:bg-[#FFF8F0]"
        >
          <ExternalLink className="h-4 w-4" /> View site
        </a>
      </div>

      {!configured && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertCircle className="h-5 w-5 shrink-0" /> Saving isn&apos;t set up yet. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET.
        </div>
      )}

      {!isLoading && (
        <PlaceholderBar
          config={{ ...Object.fromEntries(Object.keys(defaults).map((g) => [g, merge(defaults[g], overrides[g])])), ...current }}
        />
      )}

      {isLoading ? (
        <p className="py-16 text-center text-sm text-[#9CA3AF]">
          <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin" /> Loading content…
        </p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
          {/* Section picker: a button + 2-column sheet on phones, list on desktop */}
          <MobileSectionPicker
            items={groupKeys.map((key) => ({ key, label: label(key), hint: hint(key), edited: isEdited(key) }))}
            active={active}
            onChoose={choose}
          />
          <nav className="hidden lg:sticky lg:top-4 lg:flex lg:flex-col lg:gap-0.5 lg:self-start">
            {groupKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => choose(key)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors lg:w-full",
                  active === key ? "bg-[#A67C52] text-white shadow-sm" : "border border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#FFF8F0] lg:border-transparent lg:bg-transparent",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block whitespace-nowrap font-medium lg:truncate">{label(key)}</span>
                  {hint(key) && (
                    <span className={cn("hidden truncate text-[11px] lg:block", active === key ? "text-white/80" : "text-[#9CA3AF]")}>
                      {hint(key)}
                    </span>
                  )}
                </span>
                {isEdited(key) && (
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", active === key ? "bg-white" : "bg-[#A67C52]")} title="Edited" />
                )}
              </button>
            ))}
          </nav>

          <div className="min-w-0 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#111827]">
                  {label(active)}
                  {!COMBINED_TABS[active] && <InfoTip path={active} />}
                </h3>
                {hint(active) && <p className="text-xs text-[#6B7280]">{hint(active)}</p>}
              </div>
              {isEdited(active) && (
                <button
                  type="button"
                  onClick={reset}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#6B4423] disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset to original
                </button>
              )}
            </div>

            {active === "rsvpTab" ? (
              <RsvpEditor values={current} onChange={setGroup} />
            ) : active === "detailsTab" ? (
              <DetailsEditor values={current} onChange={setGroup} />
            ) : active === "decorations" ? (
              <DecorationsEditor value={current.decorations} onChange={(v) => setGroup("decorations", v)} />
            ) : active === "registry" ? (
              <RegistryEditor value={current.registry} onChange={(v) => setGroup("registry", v)} />
            ) : active === "entourage" ? (
              <EntourageEditor value={current.entourage} onChange={(v) => setGroup("entourage", v)} />
            ) : active === "timeline" ? (
              <TimelineEditor value={current.timeline} onChange={(v) => setGroup("timeline", v)} />
            ) : active === "sectionBackgrounds" ? (
              <SectionBackgroundsEditor
                value={current.sectionBackgrounds}
                onChange={(v) => setGroup("sectionBackgrounds", v)}
                monogram={(() => {
                  const couple = merge(defaults.couple, overrides.couple)
                  return isObject(couple) && typeof couple.monogram === "string" ? couple.monogram : ""
                })()}
              />
            ) : active === "openingCard" ? (
              <OpeningCardEditor value={current.openingCard} onChange={(v) => setGroup("openingCard", v)} />
            ) : active === "loadingScreen" ? (
              <LoadingScreenEditor value={current.loadingScreen} theme={merge(defaults.theme, overrides.theme)} onChange={(v) => setGroup("loadingScreen", v)} />
            ) : active === "envelope" ? (
              <EnvelopeEditor
                value={current.envelope}
                onChange={(v) => setGroup("envelope", v)}
                monogram={(() => {
                  const couple = merge(defaults.couple, overrides.couple)
                  return isObject(couple) && typeof couple.monogram === "string" ? couple.monogram : ""
                })()}
              />
            ) : active === "hero" ? (
              <HeroEditor value={current.hero} onChange={(v) => setGroup("hero", v)} />
            ) : active === "proposalPage" ? (
              <ProposalPageEditor value={current.proposalPage} onChange={(v) => setGroup("proposalPage", v)} />
            ) : active === "accommodation" ? (
              <AccommodationEditor value={current.accommodation} onChange={(v) => setGroup("accommodation", v)} />
            ) : active === "snapShare" ? (
              <SnapShareEditor value={current.snapShare} onChange={(v) => setGroup("snapShare", v)} />
            ) : active === "playlist" ? (
              <PlaylistEditor value={current.playlist} onChange={(v) => setGroup("playlist", v)} />
            ) : active === "loveStory" ? (
              <LoveStoryEditor value={current.loveStory} onChange={(v) => setGroup("loveStory", v)} />
            ) : active === "theme" ? (
              <ThemeEditor value={current.theme} onChange={(t) => setGroup("theme", t as unknown as Json)} />
            ) : active === "wedding" && isObject(current.wedding) ? (
              <WeddingEditor value={current.wedding} onChange={(v) => setGroup("wedding", v)} />
            ) : active === "couple" && isObject(current.couple) ? (
              <CoupleFields
                value={current.couple}
                onChange={(v) => setGroup("couple", v)}
                wedding={merge(defaults.wedding, overrides.wedding)}
                ceremony={merge(defaults.ceremony, overrides.ceremony)}
              />
            ) : current[active] !== undefined &&
              (isObject(current[active]) ? (
                <ObjectFields path={active} value={current[active] as Record<string, Json>} onChange={(v) => setGroup(active, v)} depth={1} />
              ) : (
                <ValueField fieldKey={active} value={current[active]} onChange={(v) => setGroup(active, v)} />
              ))}
          </div>
        </div>
      )}

      {/* Save bar */}
      {(dirty || notice) && (
        <div className="fixed inset-x-0 bottom-[68px] z-30 px-3 lg:bottom-4 lg:left-64">
          <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white/95 p-2.5 shadow-lg backdrop-blur">
            {notice && !dirty ? (
              <p className={cn("flex flex-1 items-center gap-2 px-1 text-sm", notice.type === "ok" ? "text-green-700" : "text-red-600")}>
                {notice.type === "ok" ? <CheckCircle className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                {notice.text}
              </p>
            ) : (
              <p className="flex-1 px-1 text-sm text-[#6B7280]">
                {notice?.type === "error" ? <span className="text-red-600">{notice.text}</span> : "Unsaved changes"}
              </p>
            )}
            {dirty ? (
              <>
                <button type="button" onClick={() => setDraft(null)} disabled={isSaving} className="h-9 whitespace-nowrap rounded-lg border border-[#E5E7EB] px-3 text-sm text-[#6B7280] hover:bg-gray-50">
                  Discard
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={isSaving || !configured}
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#A67C52] px-4 text-sm font-semibold text-white hover:bg-[#8B6542] disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setNotice(null)} className="h-9 rounded-lg px-3 text-sm text-[#6B7280] hover:bg-gray-50">
                OK
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const EMPTY_META: LinkMeta = { title: "", description: "", previewImage: "", previewImageAlt: "" }

/** Couple fields plus the Link Preview panel (meta tags shown when the link is shared). */
function CoupleFields({
  value,
  onChange,
  wedding,
  ceremony,
}: {
  value: Record<string, Json>
  onChange: (v: Json) => void
  wedding: Json
  ceremony: Json
}) {
  const { meta, ...rest } = value
  const linkMeta: LinkMeta = { ...EMPTY_META, ...(isObject(meta) ? (meta as unknown as Partial<LinkMeta>) : {}) }
  const str = (v: Json | undefined) => (typeof v === "string" ? v : "")
  const groom = str(value.groomNickname)
  const bride = str(value.brideNickname)
  const date = isObject(wedding) ? str(wedding.date) : ""
  const venue = isObject(ceremony) ? str(ceremony.venue) : ""

  return (
    <div className="space-y-4">
      <ObjectFields path="couple" value={rest} onChange={(v) => onChange({ ...v, meta: linkMeta as unknown as Json })} depth={1} />
      <details open className="group rounded-xl border border-[#EADCCB] bg-[#FFFCF8]">
        <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#6B4423]">
          <span className="flex items-center gap-1.5">
            Link Preview &amp; Meta Tags
            <InfoTip path="couple.meta" />
            <span className="ml-1 hidden font-normal text-[#9CA3AF] sm:inline">shown when the link is shared</span>
          </span>
        </summary>
        <div className="border-t border-[#F3E8DC] p-3">
          <LinkPreviewEditor
            value={linkMeta}
            onChange={(m) => onChange({ ...rest, meta: m as unknown as Json })}
            autoTitle={`${groom} & ${bride} - Wedding Invitation`}
            autoDescription={`Celebrate the wedding of ${groom} and ${bride} on ${date} at ${venue}. RSVP, explore their story, and find everything you need to join the celebration.`}
          />
        </div>
      </details>
    </div>
  )
}
