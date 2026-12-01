"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronDown, Columns2, Heading, LayoutList, Plus, Type, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { EyeToggle, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { RowButtons, Text, labelClass, moveItem } from "@/components/site-content/accommodation-block-editor"
import { Choice, Toggle } from "@/components/site-content/intro-fields"
import { BLANK_BLOCK, catKey, normalizeEntourage, type BlockKind, type EntourageBlock, type EntourageContent } from "@/lib/entourage-content"

/** Entourage tab: header texts and the blocks (order, kind, titles, columns, which categories). */

const KIND_LABEL: Record<BlockKind, string> = { group: "Group", pair: "Side by side", sponsors: "Principal Sponsors", heading: "Heading only" }
const KIND_ICON = { group: Users, pair: Columns2, sponsors: Users, heading: Heading }

/** Chips for the categories of one side, plus quick-add from the categories found in the list */
function CategoryPicker({ label, value, onChange, found }: { label: string; value: string[]; onChange: (v: string[]) => void; found: string[] }) {
  const [draft, setDraft] = useState("")
  const keys = new Set(value.map(catKey))
  const add = (c: string) => {
    const t = c.trim()
    if (t && !keys.has(catKey(t))) onChange([...value, t])
    setDraft("")
  }
  const suggestions = found.filter((c) => !keys.has(catKey(c)))
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white p-1.5">
        {value.map((c) => (
          <span key={c} className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E6] px-2 py-0.5 text-xs font-semibold text-[#8B6542]">
            {c}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== c))} aria-label={`Remove ${c}`} className="hover:text-red-600">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add(draft)
            }
          }}
          placeholder="Type a category, Enter"
          className="min-w-[8rem] flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-[#9CA3AF]"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          <span className="text-[10.5px] text-[#9CA3AF]">In your list:</span>
          {suggestions.map((c) => (
            <button key={c} type="button" onClick={() => add(c)} className="rounded-full border border-dashed border-[#D6BFA4] px-2 text-[10.5px] text-[#8B6542] hover:bg-[#FFF8F0]">
              + {c}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function BlockCard({ b, index, count, open, onOpen, onChange, onMove, onRemove, found, counts }: {
  b: EntourageBlock
  index: number
  count: number
  open: boolean
  onOpen: () => void
  onChange: (b: EntourageBlock) => void
  onMove: (d: number) => void
  onRemove: () => void
  found: string[]
  counts: Map<string, number>
}) {
  const set = (p: Partial<EntourageBlock>) => onChange({ ...b, ...p })
  const Icon = KIND_ICON[b.kind]
  const n = (cats: string[]) => cats.reduce((sum, c) => sum + (counts.get(catKey(c)) ?? 0), 0)
  const summary =
    b.kind === "heading"
      ? "Heading"
      : b.kind === "sponsors"
        ? "From the Principal Sponsors list"
        : b.kind === "pair"
          ? `${b.leftTitle || "Left"} (${n(b.left)}) · ${b.rightTitle || "Right"} (${n(b.right)})`
          : `${n(b.left)} name${n(b.left) === 1 ? "" : "s"} · ${b.layout === "one" ? "one column" : b.layout === "two" ? "two columns" : "auto"}`
  const name = b.kind === "pair" ? `${b.leftTitle} & ${b.rightTitle}` : b.title

  return (
    <div className={cn("rounded-lg border bg-white", b.hidden ? "border-dashed border-[#D1D5DB] opacity-60" : "border-[#E5E7EB]")}>
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="w-5 shrink-0 text-center text-[11px] font-semibold text-[#9CA3AF]">{index + 1}</span>
          <Icon className="h-4 w-4 shrink-0 text-[#A67C52]" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#374151]">{name || KIND_LABEL[b.kind]}</span>
            <span className="block truncate text-[11px] text-[#9CA3AF]">{summary}</span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
        </button>
        <EyeToggle visible={!b.hidden} onToggle={() => set({ hidden: !b.hidden })} />
        <RowButtons index={index} count={count} onMove={onMove} onRemove={onRemove} />
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-[#F3F4F6] p-2.5">
          <Choice label="Kind" value={b.kind} options={(Object.keys(KIND_LABEL) as BlockKind[]).map((k) => [k, KIND_LABEL[k]] as const)} onChange={(kind) => set({ kind })} />

          {b.kind === "pair" ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-2">
                <Text label="Left title" value={b.leftTitle} onChange={(leftTitle) => set({ leftTitle })} />
                <CategoryPicker label="Left categories" value={b.left} onChange={(left) => set({ left })} found={found} />
              </div>
              <div className="space-y-2">
                <Text label="Right title" value={b.rightTitle} onChange={(rightTitle) => set({ rightTitle })} />
                <CategoryPicker label="Right categories" value={b.right} onChange={(right) => set({ right })} found={found} />
              </div>
            </div>
          ) : (
            <Text label="Title" value={b.title} onChange={(title) => set({ title })} />
          )}

          {b.kind === "group" && (
            <>
              <CategoryPicker label="Categories shown in this group" value={b.left} onChange={(left) => set({ left })} found={found} />
              <Choice
                label="Columns"
                value={b.layout}
                options={[["auto", "Auto"], ["one", "One centred column"], ["two", "Two columns"]] as const}
                onChange={(layout) => set({ layout })}
              />
              <p className="-mt-1 text-[10.5px] text-[#9CA3AF]">Auto = one column for 1–2 names, two columns for more.</p>
            </>
          )}

          {(b.kind === "group" || b.kind === "pair") && (
            <Toggle label="Show role titles under names" on={b.showRoles} onChange={(showRoles) => set({ showRoles })} />
          )}
          {b.kind === "heading" && <p className="text-[11px] text-[#9CA3AF]">A title over the blocks that follow it (e.g. “Secondary Sponsors”).</p>}
        </div>
      )}
    </div>
  )
}

export function EntourageEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeEntourage(value)
  const [open, setOpen] = useState<number | null>(null)
  const save = (p: Partial<EntourageContent>) => onChange({ ...c, ...p } as unknown as Json)
  const setBlocks = (blocks: EntourageBlock[]) => save({ blocks })

  // categories present in the entourage list, with how many people each has
  const [counts, setCounts] = useState<Map<string, number>>(new Map())
  const [names, setNames] = useState<Map<string, string>>(new Map())
  useEffect(() => {
    fetch("/api/entourage", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: unknown) => {
        const cnt = new Map<string, number>()
        const nm = new Map<string, string>()
        for (const row of Array.isArray(rows) ? rows : []) {
          const r = row as Record<string, string | undefined>
          const cat = (r.roleCategory ?? r.RoleCategory ?? "").trim()
          if (!cat) continue
          cnt.set(catKey(cat), (cnt.get(catKey(cat)) ?? 0) + 1)
          if (!nm.has(catKey(cat))) nm.set(catKey(cat), cat)
        }
        setCounts(cnt)
        setNames(nm)
      })
      .catch(() => {})
  }, [])
  const found = useMemo(() => [...names.values()], [names])
  const used = new Set(c.blocks.flatMap((b) => [...b.left, ...b.right].map(catKey)))
  const unplaced = found.filter((f) => !used.has(catKey(f)))

  const addBlock = (kind: BlockKind) => {
    const b: EntourageBlock =
      kind === "pair"
        ? { ...BLANK_BLOCK, kind, title: "", leftTitle: "Left", rightTitle: "Right", layout: "two" }
        : kind === "heading"
          ? { ...BLANK_BLOCK, kind, title: "New heading" }
          : kind === "sponsors"
            ? { ...BLANK_BLOCK, kind, title: "Principal Sponsors", showRoles: false }
            : { ...BLANK_BLOCK }
    setBlocks([...c.blocks, b])
    setOpen(c.blocks.length)
  }

  return (
    <div className="space-y-2">
      <p className="rounded-lg border border-[#EADCCB] bg-[#FFFCF8] px-3 py-2 text-[11px] leading-relaxed text-[#6B7280]">
        The <strong>names</strong> come from <strong>Entourage &amp; Sponsors</strong>. Here you decide the <strong>order</strong> of the blocks, their titles,
        <strong> one or two columns</strong>, and which <strong>categories</strong> each block shows (matched to each person’s RoleCategory).
      </p>

      <Panel icon={Type} title="Header" info="entourage">
        <div className="space-y-2.5">
          <Toggle label="“With Groom & Bride” line" on={c.showCoupleLabel} onChange={(showCoupleLabel) => save({ showCoupleLabel })} />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Text label="Title" value={c.title} onChange={(title) => save({ title })} />
            <Text label="Script line" value={c.script} onChange={(script) => save({ script })} />
            <div className="sm:col-span-2">
              <Text label="Intro" value={c.intro} onChange={(intro) => save({ intro })} long />
            </div>
          </div>
        </div>
      </Panel>

      <Panel icon={LayoutList} title={`Blocks (${c.blocks.filter((b) => !b.hidden).length} shown)`} info="entourage" hint="Top to bottom, as on the page" defaultOpen>
        {unplaced.length > 0 && (
          <p className="mb-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
            Not in any block yet: <strong>{unplaced.join(", ")}</strong>
            {c.showOthers ? " — shown at the end automatically." : " — hidden (turn on “Show other categories” below)."}
          </p>
        )}
        <div className="space-y-1.5">
          {c.blocks.map((b, i) => (
            <BlockCard
              key={i}
              b={b}
              index={i}
              count={c.blocks.length}
              open={open === i}
              onOpen={() => setOpen(open === i ? null : i)}
              onChange={(nb) => setBlocks(c.blocks.map((x, j) => (j === i ? nb : x)))}
              onMove={(d) => {
                setBlocks(moveItem(c.blocks, i, d))
                setOpen(i + d)
              }}
              onRemove={() => window.confirm("Delete this block? (The people stay in your entourage list.)") && setBlocks(c.blocks.filter((_, j) => j !== i))}
              found={found}
              counts={counts}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(["group", "pair", "heading", "sponsors"] as BlockKind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => addBlock(k)}
              className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
            >
              <Plus className="h-3.5 w-3.5" /> {KIND_LABEL[k]}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <Toggle label="Show other categories at the end" hint="Categories in your list that no block mentions" on={c.showOthers} onChange={(showOthers) => save({ showOthers })} />
        </div>
      </Panel>
    </div>
  )
}
