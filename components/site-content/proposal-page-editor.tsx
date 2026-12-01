"use client"

import { CheckCircle2, Flower2, Heart, HelpCircle, Mail, Palette, ScrollText, Send, Sparkles } from "lucide-react"
import { ObjectFields, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { normalizeProposalPage, type ProposalPageContent } from "@/lib/proposal-page-content"

/** Proposal Page tab: every screen of the "Will you be our…?" page, its decorations and background. */

type Part = keyof ProposalPageContent

const PANELS: { part: Part; icon: typeof Mail; title: string; hint?: string; hasShow?: boolean }[] = [
  { part: "intro", icon: Mail, title: "1 · Invitation (top)", hint: "Title, opening text, date & venue" },
  { part: "letter", icon: ScrollText, title: "2 · Personal message", hint: "Quote box and message", hasShow: true },
  { part: "question", icon: HelpCircle, title: "3 · The question", hint: "Illustration and Yes / Decline buttons" },
  { part: "accepted", icon: Heart, title: "4 · After “Yes” — name form", hint: "Asks for the name to print" },
  { part: "acceptedDone", icon: CheckCircle2, title: "5 · After “Yes” — thank you" },
  { part: "declined", icon: Send, title: "6 · After “Decline” — confirm" },
  { part: "declinedDone", icon: Sparkles, title: "7 · After “Decline” — sent" },
  { part: "decorations", icon: Flower2, title: "Corner decorations", hint: "Upload or remove the flowers", hasShow: true },
  { part: "background", icon: Palette, title: "Background & loading screen" },
]

export function ProposalPageEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeProposalPage(value)
  const setPart = (part: Part, v: Record<string, unknown>) => onChange({ ...c, [part]: { ...c[part], ...v } } as unknown as Json)

  return (
    <div className="space-y-2">
      <p className="rounded-lg border border-[#EADCCB] bg-[#FFFCF8] px-3 py-2 text-[11px] text-[#6B7280]">
        Panels follow what a guest sees, in order. Use <code className="rounded bg-[#FFF3E6] px-1 text-[#8B6542]">{"{role}"}</code> for the role
        (e.g. Bridesmaid) and <code className="rounded bg-[#FFF3E6] px-1 text-[#8B6542]">{"{coupleNames}"}</code> for your names. Roles and their
        descriptions are edited in the <strong>Proposals</strong> tab.
      </p>
      {PANELS.map(({ part, icon, title, hint, hasShow }, i) => {
        const value = c[part] as unknown as Record<string, Json>
        const { show, ...rest } = value as Record<string, Json> & { show?: boolean }
        return (
          <Panel
            key={part}
            icon={icon}
            title={title}
            hint={hint}
            info={`proposalPage.${part}`}
            defaultOpen={i === 0}
            visible={hasShow ? show !== false : undefined}
            onToggleVisible={hasShow ? () => setPart(part, { show: show === false }) : undefined}
          >
            <ObjectFields
              path={`proposalPage.${part}`}
              value={hasShow ? rest : value}
              onChange={(v) => setPart(part, v)}
              depth={1}
            />
          </Panel>
        )
      })}
    </div>
  )
}
