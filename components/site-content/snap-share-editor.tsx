"use client"

import { Camera, Hash, Heart, Lightbulb, ListOrdered, Share2, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { EyeToggle, ObjectFields, ValueField, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { normalizeSnapShare, type SnapShareContent } from "@/lib/snap-share-content"

/** Snap & Share tab: every text, list and switch of the section. */

const PLATFORMS = [
  ["facebook", "Facebook"],
  ["twitter", "X / Twitter"],
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
] as const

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

const asJson = (v: unknown) => v as Record<string, Json>

export function SnapShareEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeSnapShare(value, { preserveEmpty: true })
  const save = (patch: Partial<SnapShareContent>) => onChange({ ...c, ...patch } as unknown as Json)
  const { show: _hs, ...hashtagCard } = c.hashtagCard
  const { show: _ss, ...steps } = c.steps
  const { show: _ts, ...tips } = c.tips
  const { show: _cs, ...closing } = c.closing
  const { show: _is, facebook: _f, twitter: _t, instagram: _i, tiktok: _k, ...inviteTexts } = c.invite
  const { showQr: _q, ...uploadTexts } = c.upload

  return (
    <div className="space-y-2">
      <Panel icon={Type} title="Header" info="snapShare.header" hint="Tip: {coupleNames} fills in the names" defaultOpen>
        <ObjectFields path="snapShare.header" value={asJson(c.header)} onChange={(v) => save({ header: v as unknown as SnapShareContent["header"] })} depth={1} />
      </Panel>

      <Panel icon={Camera} title="Upload card" info="snapShare.upload">
        <div className="space-y-2.5">
          <ObjectFields
            path="snapShare.upload"
            value={asJson(uploadTexts)}
            onChange={(v) => save({ upload: { ...c.upload, ...(v as unknown as Partial<SnapShareContent["upload"]>) } })}
            depth={1}
          />
          <Switch
            label="“Scan to upload” QR"
            hint="Shown beside the form on computers and tablets (hidden on phones)"
            on={c.upload.showQr}
            onChange={(showQr) => save({ upload: { ...c.upload, showQr } })}
          />
        </div>
      </Panel>

      <Panel
        icon={Hash}
        title={`Hashtags (${c.hashtag.length})`}
        info="snapShare.hashtag"
        visible={c.hashtagCard.show}
        onToggleVisible={() => save({ hashtagCard: { ...c.hashtagCard, show: !c.hashtagCard.show } })}
      >
        <div className="space-y-2.5">
          <ValueField fieldKey="hashtag" path="snapShare.hashtag" value={c.hashtag} onChange={(v) => save({ hashtag: (v as string[]) ?? [] })} depth={1} />
          <ObjectFields
            path="snapShare.hashtagCard"
            value={asJson(hashtagCard)}
            onChange={(v) => save({ hashtagCard: { ...c.hashtagCard, ...(v as unknown as Partial<SnapShareContent["hashtagCard"]>) } })}
            depth={1}
          />
        </div>
      </Panel>

      <Panel
        icon={ListOrdered}
        title="How it works"
        info="snapShare.steps"
        visible={c.steps.show}
        onToggleVisible={() => save({ steps: { ...c.steps, show: !c.steps.show } })}
      >
        <ObjectFields
          path="snapShare.steps"
          value={asJson(steps)}
          onChange={(v) => save({ steps: { ...c.steps, ...(v as unknown as Partial<SnapShareContent["steps"]>) } })}
          depth={1}
        />
      </Panel>

      <Panel
        icon={Lightbulb}
        title="Photo tips"
        info="snapShare.tips"
        visible={c.tips.show}
        onToggleVisible={() => save({ tips: { ...c.tips, show: !c.tips.show } })}
      >
        <ObjectFields
          path="snapShare.tips"
          value={asJson(tips)}
          onChange={(v) => save({ tips: { ...c.tips, ...(v as unknown as Partial<SnapShareContent["tips"]>) } })}
          depth={1}
        />
      </Panel>

      <Panel
        icon={Share2}
        title="Invite others"
        info="snapShare.invite"
        visible={c.invite.show}
        onToggleVisible={() => save({ invite: { ...c.invite, show: !c.invite.show } })}
      >
        <div className="space-y-2.5">
          <ObjectFields
            path="snapShare.invite"
            value={asJson(inviteTexts)}
            onChange={(v) => save({ invite: { ...c.invite, ...(v as unknown as Partial<SnapShareContent["invite"]>) } })}
            depth={1}
          />
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">Share buttons</span>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORMS.map(([key, label]) => {
                const on = c.invite[key]
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => save({ invite: { ...c.invite, [key]: !on } })}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                      on ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-dashed border-[#D1D5DB] text-[#9CA3AF] line-through",
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <p className="mt-1 text-[11px] text-[#9CA3AF]">Phones also get a “Share” button that opens the phone&apos;s own share menu.</p>
          </div>
        </div>
      </Panel>

      <Panel
        icon={Heart}
        title="Closing message"
        info="snapShare.closing"
        visible={c.closing.show}
        onToggleVisible={() => save({ closing: { ...c.closing, show: !c.closing.show } })}
      >
        <ObjectFields
          path="snapShare.closing"
          value={asJson(closing)}
          onChange={(v) => save({ closing: { ...c.closing, ...(v as unknown as Partial<SnapShareContent["closing"]>) } })}
          depth={1}
        />
      </Panel>
    </div>
  )
}
