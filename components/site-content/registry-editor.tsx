"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown, Gift, Heart, Plus, QrCode, Settings2, Trash2, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { AssetField, EyeToggle, ObjectFields, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { BLANK_METHOD, normalizeRegistry, type PaymentMethod, type RegistryContent } from "@/lib/registry-content"

const inputClass =
  "block w-full min-w-0 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const labelClass = "mb-0.5 block text-[11px] font-semibold text-[#4B5563]"
const iconBtn = "flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#6B4423] disabled:opacity-30"

function Text({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input className={inputClass} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function Switch({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-white px-2.5 py-2 ring-1 ring-[#F3E8DC]">
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-[#374151]">{label}</span>
        <span className="block text-[11px] text-[#9CA3AF]">{hint}</span>
      </span>
      <EyeToggle visible={on} onToggle={() => onChange(!on)} />
    </div>
  )
}

function MethodCard({
  m,
  index,
  count,
  open,
  onOpen,
  onChange,
  onMove,
  onRemove,
}: {
  m: PaymentMethod
  index: number
  count: number
  open: boolean
  onOpen: () => void
  onChange: (m: PaymentMethod) => void
  onMove: (d: number) => void
  onRemove: () => void
}) {
  const set = (patch: Partial<PaymentMethod>) => onChange({ ...m, ...patch })
  return (
    <div className={cn("rounded-lg border bg-white", m.hidden ? "border-dashed border-[#D1D5DB] opacity-60" : "border-[#E5E7EB]")}>
      <div className="flex items-center gap-2 px-2 py-1.5">
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#F3F4F6] bg-[#F9FAFB]">
            {m.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.image} alt="" className="h-full w-full object-contain" />
            ) : (
              <QrCode className="h-4 w-4 text-[#9CA3AF]" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#374151]">{m.label || `Option ${index + 1}`}</span>
            <span className="block truncate text-[11px] text-[#9CA3AF]">
              {m.hidden ? "Hidden" : [m.accountName, m.accountNumber].filter(Boolean).join(" · ") || "No account details"}
            </span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
        </button>
        <EyeToggle visible={!m.hidden} onToggle={() => set({ hidden: !m.hidden })} />
        <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
        <button type="button" className={iconBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
        <button type="button" className={cn(iconBtn, "hover:text-red-600")} onClick={onRemove} aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-[#F3F4F6] p-2.5">
          <div>
            <span className={labelClass}>QR code</span>
            <AssetField value={m.image} onChange={(v) => set({ image: v })} kind="image" prefer="decorations" />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Text label="Name on the tab" value={m.label} onChange={(v) => set({ label: v })} placeholder="e.g. GCash" />
            <Text label="Account name" value={m.accountName} onChange={(v) => set({ accountName: v })} placeholder="e.g. Rosette Joy" />
            <Text label="Account number" value={m.accountNumber} onChange={(v) => set({ accountNumber: v })} placeholder="e.g. 0917 123 4567" />
            <Text label="Payment link (optional)" value={m.link} onChange={(v) => set({ link: v })} placeholder="https://…" />
            {m.link && <Text label="Link button text" value={m.linkLabel} onChange={(v) => set({ linkLabel: v })} placeholder="Open" />}
          </div>
        </div>
      )}
    </div>
  )
}

export function RegistryEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const r = normalizeRegistry(value)
  const [open, setOpen] = useState<number | null>(null)
  const save = (patch: Partial<RegistryContent>) => onChange({ ...r, ...patch } as unknown as Json)
  const setMethods = (methods: PaymentMethod[]) => save({ methods })

  return (
    <div className="space-y-2">
      <Panel icon={Type} title="Header" info="registry.title" defaultOpen>
        <ObjectFields
          path="registry"
          value={{ title: r.title, script: r.script, intro: r.intro }}
          onChange={(v) => save(v as unknown as Partial<RegistryContent>)}
          depth={1}
        />
      </Panel>

      <Panel icon={Gift} title={`Payment options (${r.methods.filter((m) => !m.hidden).length} shown)`} info="registry.methods" hint="QR codes and account details">
        <div className="space-y-1.5">
          {r.methods.map((m, i) => (
            <MethodCard
              key={i}
              m={m}
              index={i}
              count={r.methods.length}
              open={open === i}
              onOpen={() => setOpen(open === i ? null : i)}
              onChange={(nm) => setMethods(r.methods.map((x, j) => (j === i ? nm : x)))}
              onMove={(d) => {
                const next = [...r.methods]
                ;[next[i], next[i + d]] = [next[i + d], next[i]]
                setMethods(next)
                setOpen(i + d)
              }}
              onRemove={() => window.confirm(`Delete “${m.label || "this option"}”?`) && setMethods(r.methods.filter((_, j) => j !== i))}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setMethods([...r.methods, { ...BLANK_METHOD }])
            setOpen(r.methods.length)
          }}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
        >
          <Plus className="h-3.5 w-3.5" /> Add payment option
        </button>
      </Panel>

      <Panel icon={Settings2} title="Buttons & labels" info="registry.accountLabel">
        <div className="space-y-2">
          <Text label="Label above the account details" value={r.accountLabel} onChange={(v) => save({ accountLabel: v })} placeholder="Account Details" />
          <Switch label="Copy number button" hint="Lets guests copy the account number in one tap" on={r.showCopyButton} onChange={(v) => save({ showCopyButton: v })} />
          <Switch label="Save QR button" hint="Lets guests download the QR image" on={r.showSaveQr} onChange={(v) => save({ showSaveQr: v })} />
        </div>
      </Panel>

      <Panel
        icon={Heart}
        title="Closing message"
        info="registry.closing"
        visible={r.closing.show}
        onToggleVisible={() => save({ closing: { ...r.closing, show: !r.closing.show } })}
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Text label="Thank-you line" value={r.closing.thanks} onChange={(v) => save({ closing: { ...r.closing, thanks: v } })} />
          </div>
          <Text label="Sign-off" value={r.closing.signoff} onChange={(v) => save({ closing: { ...r.closing, signoff: v } })} placeholder="With love," />
          <Text label="Names" value={r.closing.names} onChange={(v) => save({ closing: { ...r.closing, names: v } })} placeholder="Leave empty to use the couple's nicknames" />
        </div>
      </Panel>
    </div>
  )
}
