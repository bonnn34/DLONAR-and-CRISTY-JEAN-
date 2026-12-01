"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  Copy,
  ExternalLink,
  Send,
  Check,
  Search,
  Sparkles,
  Heart,
  Link2,
  Crown,
  Users,
  Plus,
  Edit2,
  EyeOff,
  RotateCcw,
  Trash2,
  AlertCircle,
} from "lucide-react"
import { useSiteConfig } from "@/hooks/use-site-config"
import {
  PROPOSAL_ROLES,
  countFilledNamesByProposalRoles,
  getRoleSingular,
} from "@/lib/proposal-roles"
import type { ProposalRole, ProposalRoleCategory, ProposalRoleType } from "@/lib/proposal-types"
import type { ManagedProposalRole } from "@/lib/proposal-roles-store"
import {
  ConfirmDeleteModal,
  DashboardModal,
  fieldInputClass,
  fieldLabelClass,
  modalCancelClass,
  modalPrimaryClass,
} from "@/components/dashboard-modal"
import { InviteShareMenu } from "@/components/invite-share-menu"

const CATEGORY_TABS = ["all", "Entourage", "Principal Sponsor"] as const

const TONES = [
  { id: "heartfelt", label: "Heartfelt" },
  { id: "short", label: "Short" },
  { id: "playful", label: "Playful" },
  { id: "formal", label: "Formal" },
] as const
type Tone = (typeof TONES)[number]["id"]

function buildInviteMessage(opts: {
  name: string
  roleSingular: string
  bride: string
  groom: string
  date: string
  url: string
  tone: Tone
  note: string
}) {
  const { name, roleSingular, bride, groom, date, url, tone, note } = opts
  const hi = name ? `Hi ${name}!` : "Hi!"
  const noteLine = note.trim() ? `\n\n${note.trim()}` : ""
  const sign = `\n\n— ${bride} & ${groom}`
  const article = /^[aeiou]/i.test(roleSingular) ? "an" : "a"

  switch (tone) {
    case "short":
      return `${hi} We're getting married on ${date} 💍 and we'd love for you to be our ${roleSingular}.${noteLine}\n\nOpen your proposal here:\n👉 ${url}${sign}`
    case "playful":
      return `${hi} Big news — we're tying the knot on ${date}! 🎉💍\n\nWe need ${article} ${roleSingular}, and honestly, nobody else made the shortlist. 😄${noteLine}\n\nThere's a little question waiting for you here:\n👉 ${url}${sign}`
    case "formal":
      return `Dear ${name || "friend"},\n\nWith joy in our hearts, we are delighted to share that we will be married on ${date}.\n\nIt would be our greatest honor if you would stand with us as our ${roleSingular}.${noteLine}\n\nKindly view our formal proposal and share your response here:\n${url}\n\nWith love and gratitude,\n${bride} & ${groom}`
    default:
      return `${hi} We're getting married on ${date}! 💍\n\nYou've shown us so much love, laughter and support, and we would be truly honored if you would stand by our side as our ${roleSingular}.${noteLine}\n\nRead our proposal and let us know your answer here:\n👉 ${url}${sign}`
  }
}

interface EntourageRow {
  Name?: string
  RoleCategory?: string
  RoleTitle?: string
  Email?: string
}

interface PrincipalSponsorRow {
  MalePrincipalSponsor?: string
  FemalePrincipalSponsor?: string
}

export function ProposalDashboard() {
  const siteConfig = useSiteConfig()
  const [entourageRows, setEntourageRows] = useState<EntourageRow[]>([])
  const [sponsorRows, setSponsorRows] = useState<PrincipalSponsorRow[]>([])
  const [isCountsLoading, setIsCountsLoading] = useState(true)
  const [copiedRoleId, setCopiedRoleId] = useState<string | null>(null)
  const [categoryTab, setCategoryTab] = useState<(typeof CATEGORY_TABS)[number]>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedInviteRole, setSelectedInviteRole] = useState<
    ProposalRole | null
  >(null)
  const [inviteeName, setInviteeName] = useState("")
  const [copiedInviteText, setCopiedInviteText] = useState(false)
  const [tone, setTone] = useState<Tone>("heartfelt")
  const [personalNote, setPersonalNote] = useState("")
  const [inviteMessage, setInviteMessage] = useState("")
  const [messageEdited, setMessageEdited] = useState(false)
  const [showNoteField, setShowNoteField] = useState(false)

  const getProposalLink = (roleId: string) => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/will-you-be-proposal/${roleId}`
    }
    return `/will-you-be-proposal/${roleId}`
  }

  const handleCopyLink = (roleId: string) => {
    const link = getProposalLink(roleId)
    navigator.clipboard.writeText(link).then(() => {
      setCopiedRoleId(roleId)
      setTimeout(() => setCopiedRoleId(null), 2500)
    })
  }

  const openInviteModal = (role: ProposalRole) => {
    setSelectedInviteRole(role)
    setInviteeName("")
    setPersonalNote("")
    setShowNoteField(false)
    setMessageEdited(false)
    setCopiedInviteText(false)
  }

  const closeInviteModal = () => {
    setSelectedInviteRole(null)
    setInviteeName("")
    setPersonalNote("")
    setMessageEdited(false)
    setCopiedInviteText(false)
  }

  const templateMessage = selectedInviteRole
    ? buildInviteMessage({
        name: inviteeName.trim(),
        roleSingular: getRoleSingular(selectedInviteRole.title),
        bride: siteConfig.couple.brideNickname || siteConfig.couple.bride,
        groom: siteConfig.couple.groomNickname || siteConfig.couple.groom,
        date: siteConfig.wedding.date,
        url: getProposalLink(selectedInviteRole.id),
        tone,
        note: personalNote,
      })
    : ""

  // Keep the message in sync with the inputs until the couple edits it by hand
  useEffect(() => {
    if (!messageEdited) setInviteMessage(templateMessage)
  }, [templateMessage, messageEdited])

  const getInviteMessage = () => inviteMessage
  const proposalUrl = selectedInviteRole ? getProposalLink(selectedInviteRole.id) : ""
  const linkMissing = !!selectedInviteRole && !inviteMessage.includes(proposalUrl)

  const handleCopyInviteText = () => {
    navigator.clipboard.writeText(getInviteMessage()).then(() => {
      setCopiedInviteText(true)
      setTimeout(() => setCopiedInviteText(false), 2500)
    })
  }

  /* ---------- Roles (built-in + saved edits/custom roles) ---------- */
  const [roles, setRoles] = useState<ManagedProposalRole[]>(() =>
    PROPOSAL_ROLES.map((r) => ({ ...r, source: "default" as const, hidden: false })),
  )
  const [rolesConfigured, setRolesConfigured] = useState(true)
  const [roleEditor, setRoleEditor] = useState<{ mode: "new" | "edit"; original?: ManagedProposalRole } | null>(null)
  const [roleForm, setRoleForm] = useState({
    title: "",
    category: "Entourage" as ProposalRoleCategory,
    type: "entourage" as ProposalRoleType,
    roleCategory: "",
    description: "",
  })
  const [roleSaving, setRoleSaving] = useState(false)
  const [roleError, setRoleError] = useState<string | null>(null)
  const [pendingRoleRemoval, setPendingRoleRemoval] = useState<ManagedProposalRole | null>(null)
  const [roleNotice, setRoleNotice] = useState<string | null>(null)
  const [showHiddenRoles, setShowHiddenRoles] = useState(false)

  const fetchRoles = async () => {
    try {
      const res = await fetch("/api/proposal-roles", { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data.roles)) setRoles(data.roles)
      setRolesConfigured(!!data.configured)
    } catch (error) {
      console.error("Error loading proposal roles:", error)
    }
  }

  const flashRoleNotice = (msg: string) => {
    setRoleNotice(msg)
    setTimeout(() => setRoleNotice(null), 3000)
  }

  const openNewRole = () => {
    setRoleForm({ title: "", category: "Entourage", type: "entourage", roleCategory: "", description: "" })
    setRoleError(null)
    setRoleEditor({ mode: "new" })
  }
  const openEditRole = (role: ManagedProposalRole) => {
    setRoleForm({
      title: role.title,
      category: role.category,
      type: role.type,
      roleCategory: role.roleCategory,
      description: role.description,
    })
    setRoleError(null)
    setRoleEditor({ mode: "edit", original: role })
  }
  const closeRoleEditor = () => {
    if (roleSaving) return
    setRoleEditor(null)
    setRoleError(null)
  }

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "role"

  const saveRole = async (overrides: Partial<{ hidden: boolean }> = {}, target?: ManagedProposalRole) => {
    const editing = target ?? roleEditor?.original
    const form = target
      ? { title: target.title, category: target.category, type: target.type, roleCategory: target.roleCategory, description: target.description }
      : roleForm
    let id = editing?.id
    if (!id) {
      const base = slugify(form.title)
      id = base
      let n = 2
      while (roles.some((r) => r.id === id)) id = `${base}-${n++}`
    }
    setRoleSaving(true)
    setRoleError(null)
    try {
      const res = await fetch("/api/proposal-roles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title: form.title.trim(),
          category: form.category,
          type: form.category === "Entourage" ? "entourage" : form.type === "entourage" ? "sponsor-ninong" : form.type,
          roleCategory: (form.roleCategory || form.title).trim(),
          description: form.description.trim(),
          hidden: overrides.hidden ?? editing?.hidden ?? false,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Couldn't save the role")
      await fetchRoles()
      return true
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Couldn't save the role"
      if (target) flashRoleNotice(msg)
      else setRoleError(msg)
      return false
    } finally {
      setRoleSaving(false)
    }
  }

  const deleteRoleRow = async (role: ManagedProposalRole) => {
    setRoleSaving(true)
    try {
      const res = await fetch("/api/proposal-roles", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: role.id }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Couldn't update the role")
      await fetchRoles()
      return true
    } catch (error) {
      flashRoleNotice(error instanceof Error ? error.message : "Couldn't update the role")
      return false
    } finally {
      setRoleSaving(false)
    }
  }

  const handleRoleSubmit = async () => {
    if (!roleForm.title.trim()) {
      setRoleError("Please give the role a name.")
      return
    }
    const ok = await saveRole()
    if (ok) {
      flashRoleNotice(roleEditor?.mode === "new" ? `“${roleForm.title.trim()}” added` : "Role updated")
      setRoleEditor(null)
    }
  }

  const fetchSheetCounts = async () => {
    setIsCountsLoading(true)
    try {
      const [entourageRes, sponsorsRes] = await Promise.all([
        fetch("/api/entourage", { cache: "no-store" }),
        fetch("/api/principal-sponsor", { cache: "no-store" }),
      ])

      if (entourageRes.ok) {
        const data = await entourageRes.json()
        setEntourageRows(Array.isArray(data) ? data : [])
      }

      if (sponsorsRes.ok) {
        const data = await sponsorsRes.json()
        setSponsorRows(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error("Error fetching entourage/sponsor counts:", error)
    } finally {
      setIsCountsLoading(false)
    }
  }

  useEffect(() => {
    fetchSheetCounts()
    fetchRoles()

    const handleEntourageUpdate = () => {
      setTimeout(fetchSheetCounts, 1000)
    }

    window.addEventListener("entourageUpdated", handleEntourageUpdate)
    return () => window.removeEventListener("entourageUpdated", handleEntourageUpdate)
  }, [])

  const visibleRoles = useMemo(() => roles.filter((r) => !r.hidden), [roles])
  const hiddenRoles = useMemo(() => roles.filter((r) => r.hidden), [roles])
  const entourageSlots = visibleRoles.filter((r) => r.category === "Entourage").length
  const sponsorSlots = visibleRoles.filter((r) => r.category === "Principal Sponsor").length

  const filteredRoles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return visibleRoles.filter((role) => {
      const matchesCategory = categoryTab === "all" || role.category === categoryTab
      const matchesSearch =
        !query ||
        role.title.toLowerCase().includes(query) ||
        role.category.toLowerCase().includes(query) ||
        role.roleCategory.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [categoryTab, searchQuery, visibleRoles])

  const { filledEntourage: filledEntourageCount, filledSponsors: filledSponsorCount } =
    countFilledNamesByProposalRoles(entourageRows, sponsorRows, visibleRoles)

  const counts = {
    all: visibleRoles.length,
    Entourage: entourageSlots,
    "Principal Sponsor": sponsorSlots,
  } as const

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[#111827] sm:text-2xl">Proposals</h2>
          <p className="mt-0.5 text-[11px] leading-snug text-[#6B7280] sm:text-sm">
            Send each person their own &ldquo;will you be my…&rdquo; link. When they say yes, their name is added
            to your Entourage tab automatically.
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#6B4423] hover:bg-[#FFF8F0] sm:h-9 sm:px-3 sm:text-sm"
            title="Preview site"
            aria-label="Preview site"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </Link>
          <button
            onClick={openNewRole}
            className="flex h-8 items-center gap-1 rounded-lg bg-gradient-to-r from-[#8B6F47] to-[#6B5335] px-2.5 text-xs font-semibold text-white shadow-sm sm:h-9 sm:px-3 sm:text-sm"
          >
            <Plus className="h-3.5 w-3.5" /> New role
          </button>
        </div>
      </div>

      {!rolesConfigured && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-snug text-amber-800 sm:text-xs">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            Adding and editing roles needs the one-time backend setup (<code className="font-mono">wedding-backend.js</code>).
            Until then, the default roles below still work.
          </p>
        </div>
      )}

      {roleNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#374151] shadow-sm" role="status">
          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span className="min-w-0 flex-1">{roleNotice}</span>
        </div>
      )}

      {/* Stats strip */}
      <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[11px] text-[#6B7280] sm:text-sm">
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5 text-[#A67C52]" />
          <strong className="text-sm text-[#8B6F47] sm:text-base">{isCountsLoading ? "…" : filledEntourageCount}</strong>
          <span className="hidden min-[380px]:inline">entourage</span>
          <span className="min-[380px]:hidden">ent.</span>
          <span className="text-[#9CA3AF]">/ {entourageSlots}</span>
        </span>
        <span className="h-4 w-px bg-[#E5E7EB]" aria-hidden />
        <span className="inline-flex items-center gap-1">
          <Crown className="h-3.5 w-3.5 text-[#A67C52]" />
          <strong className="text-sm text-[#8B6F47] sm:text-base">{isCountsLoading ? "…" : filledSponsorCount}</strong>
          sponsors
          <span className="text-[#9CA3AF]">/ {sponsorSlots}</span>
        </span>
        <span className="h-4 w-px bg-[#E5E7EB]" aria-hidden />
        <span className="inline-flex items-center gap-1">
          <Link2 className="h-3.5 w-3.5 text-[#A67C52]" />
          <strong className="text-sm text-[#8B6F47] sm:text-base">{visibleRoles.length}</strong> links
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1 sm:inline-grid sm:w-auto" role="tablist">
          {CATEGORY_TABS.map((tab) => {
            const active = categoryTab === tab
            return (
              <button
                key={tab}
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryTab(tab)}
                className={`flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md px-2 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
                  active ? "bg-[#FFF8F0] text-[#6B4423] shadow-sm ring-1 ring-[#F3E5CF]" : "text-[#6B7280]"
                }`}
              >
                {tab === "all" ? "All" : tab === "Principal Sponsor" ? "Sponsors" : tab}
                <span className={`rounded-full px-1.5 text-[10px] ${active ? "bg-[#A67C52] text-white" : "bg-[#F3F4F6]"}`}>
                  {counts[tab]}
                </span>
              </button>
            )
          })}
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            placeholder="Search role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-[#A67C52]"
          />
        </div>
      </div>

      {/* Role list */}
      {filteredRoles.length === 0 ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-10 text-center">
          <Search className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
          <p className="text-sm font-semibold text-[#111827]">No roles match</p>
          <p className="mt-1 text-xs text-[#6B7280]">Try a different filter or search.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:gap-3 lg:grid-cols-2">
          {filteredRoles.map((role) => {
            const isCopied = copiedRoleId === role.id
            return (
              <li key={role.id} className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 shadow-sm sm:p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-[#111827]">{role.title}</h4>
                    <p className="truncate text-[11px] text-[#9CA3AF]">{role.roleCategory}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {role.source !== "default" && (
                      <span className="rounded-full bg-[#EEF2FF] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#4F46E5]">
                        {role.source === "custom" ? "New" : "Edited"}
                      </span>
                    )}
                    <span className="rounded-full border border-[#F3E5CF] bg-[#FFF8F0] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#8B6F47]">
                      {role.category === "Principal Sponsor" ? "Sponsor" : role.category}
                    </span>
                  </div>
                </div>
                {role.description && (
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6B7280] sm:text-xs">{role.description}</p>
                )}

                <div className="mt-2 flex items-center gap-1.5 border-t border-[#F3F4F6] pt-2">
                  <button
                    onClick={() => openInviteModal(role)}
                    className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-gradient-to-r from-[#8B6F47] to-[#6B5335] text-xs font-semibold text-white shadow-sm active:scale-[0.98]"
                  >
                    <Send className="h-3.5 w-3.5" /> Invite
                  </button>
                  <button
                    onClick={() => handleCopyLink(role.id)}
                    className={`flex h-8 items-center justify-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                      isCopied ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-[#E5E7EB] bg-white text-[#6B4423]"
                    }`}
                    aria-label={`Copy ${role.title} link`}
                  >
                    {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {isCopied ? "Copied" : "Link"}
                  </button>
                  <Link
                    href={`/will-you-be-proposal/${role.id}`}
                    target="_blank"
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#6B4423]"
                    aria-label={`Open ${role.title} proposal page`}
                    title="Open proposal page"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    onClick={() => openEditRole(role)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#6B4423]"
                    aria-label={`Edit ${role.title} role`}
                    title="Edit role"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Invite helper */}
      <DashboardModal
        open={!!selectedInviteRole}
        onClose={closeInviteModal}
        title={selectedInviteRole ? `Invite: ${selectedInviteRole.title}` : "Invite"}
        description="Personalise it, then copy or send it."
        icon={<Sparkles />}
        footerClassName="relative"
        footer={
          <>
            {selectedInviteRole && (
              <InviteShareMenu
                message={inviteMessage}
                url={proposalUrl}
                subject={`Will you be our ${getRoleSingular(selectedInviteRole.title)}?`}
              />
            )}
            <button
              type="button"
              onClick={handleCopyInviteText}
              className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#8B6F47] to-[#6B5335] px-4 text-xs font-semibold text-white shadow-sm hover:from-[#6B5335] hover:to-[#8B6F47] sm:text-sm"
            >
              {copiedInviteText ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Copy className="h-3.5 w-3.5 shrink-0" />}
              {copiedInviteText ? "Copied!" : "Copy"}
            </button>
          </>
        }
      >
        <div className="space-y-2">
          <div>
            <label htmlFor="invitee-name" className={fieldLabelClass}>
              Their name <span className="font-normal text-[#9CA3AF]">(optional)</span>
            </label>
            <input
              id="invitee-name"
              type="text"
              placeholder="e.g. Tita Maria"
              value={inviteeName}
              onChange={(e) => setInviteeName(e.target.value)}
              className={fieldInputClass.replace("h-10", "h-9")}
              autoComplete="off"
            />
          </div>

          <div>
            <span className={fieldLabelClass}>Tone</span>
            <div className="flex gap-1" role="radiogroup" aria-label="Message tone">
              {TONES.map((t) => {
                const active = tone === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setTone(t.id)
                      setMessageEdited(false)
                    }}
                    className={`h-7 flex-1 whitespace-nowrap rounded-full border px-2 text-[11px] font-semibold transition-colors ${
                      active ? "border-[#A67C52] bg-[#A67C52] text-white" : "border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#A67C52]/50"
                    }`}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>

          {showNoteField || personalNote ? (
            <div>
              <label htmlFor="invitee-note" className={fieldLabelClass}>
                Personal note
              </label>
              <input
                id="invitee-note"
                type="text"
                placeholder="e.g. You've been there for us since college 💛"
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                className={fieldInputClass.replace("h-10", "h-9")}
                autoComplete="off"
                autoFocus={!personalNote}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowNoteField(true)}
              className="-mt-1 text-[11px] font-semibold text-[#A67C52] hover:underline"
            >
              + Add a personal note
            </button>
          )}

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="invite-message" className={`${fieldLabelClass} mb-0`}>
                Message{" "}
                <span className="font-normal text-[#9CA3AF]">
                  · {messageEdited ? "edited" : "tap to edit"} · {inviteMessage.length} chars
                </span>
              </label>
              {messageEdited && (
                <button
                  type="button"
                  onClick={() => setMessageEdited(false)}
                  className="shrink-0 text-[11px] font-semibold text-[#A67C52] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <textarea
              id="invite-message"
              value={inviteMessage}
              onChange={(e) => {
                setInviteMessage(e.target.value)
                setMessageEdited(true)
              }}
              rows={5}
              className={`${fieldInputClass.replace("h-10", "min-h-[6.5rem]")} max-h-[34dvh] resize-y py-2 text-xs leading-relaxed`}
            />
          </div>

          {linkMissing && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 flex-1">The proposal link isn&apos;t in your message.</span>
              <button
                type="button"
                onClick={() => {
                  setInviteMessage((m) => `${m.trimEnd()}\n\n👉 ${proposalUrl}`)
                  setMessageEdited(true)
                }}
                className="shrink-0 font-semibold underline underline-offset-2"
              >
                Add link
              </button>
            </div>
          )}
        </div>
      </DashboardModal>

      {/* Hidden built-in roles */}
      {hiddenRoles.length > 0 && (
        <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-white px-3 py-2">
          <button
            type="button"
            onClick={() => setShowHiddenRoles((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-semibold text-[#6B7280]"
          >
            <span className="inline-flex items-center gap-1.5">
              <EyeOff className="h-3.5 w-3.5" /> Hidden roles ({hiddenRoles.length})
            </span>
            <span className="text-[11px] text-[#A67C52]">{showHiddenRoles ? "Hide" : "Show"}</span>
          </button>
          {showHiddenRoles && (
            <ul className="mt-2 divide-y divide-[#F3F4F6]">
              {hiddenRoles.map((role) => (
                <li key={role.id} className="flex items-center justify-between gap-2 py-1.5">
                  <span className="min-w-0 truncate text-sm text-[#6B7280] line-through decoration-[#D1D5DB]">{role.title}</span>
                  <button
                    type="button"
                    disabled={roleSaving}
                    onClick={async () => {
                      if (role.source === "custom") {
                        if (await saveRole({ hidden: false }, role)) flashRoleNotice(`“${role.title}” is back`)
                      } else if (await deleteRoleRow(role)) {
                        flashRoleNotice(`“${role.title}” restored`)
                      }
                    }}
                    className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-[#E5E7EB] px-2 text-[11px] font-medium text-[#6B4423] disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" /> Restore
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Role editor */}
      <DashboardModal
        open={!!roleEditor}
        onClose={closeRoleEditor}
        title={roleEditor?.mode === "new" ? "New proposal role" : `Edit ${roleEditor?.original?.title ?? "role"}`}
        description={
          roleEditor?.mode === "new"
            ? "Create a role you can send a proposal link for."
            : roleEditor?.original?.source === "default"
              ? "Built-in role — your changes are saved on top of the default."
              : roleEditor?.original?.source === "edited"
                ? "Edited built-in role."
                : "Your custom role."
        }
        icon={roleEditor?.mode === "new" ? <Plus /> : <Edit2 />}
        busy={roleSaving}
        busyLabel="Saving role..."
        footerClassName={roleEditor?.mode === "edit" ? "grid-cols-[2.5rem_1fr_1fr] sm:[&>*:first-child]:mr-auto" : undefined}
        footer={
          <>
            {roleEditor?.mode === "edit" && roleEditor.original && (
              <button
                type="button"
                onClick={() => setPendingRoleRemoval(roleEditor.original!)}
                disabled={roleSaving}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                aria-label={roleEditor.original.source === "custom" ? "Delete role" : "Hide role"}
                title={roleEditor.original.source === "custom" ? "Delete role" : "Hide role"}
              >
                {roleEditor.original.source === "custom" ? <Trash2 className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            )}
            <button type="button" onClick={closeRoleEditor} className={modalCancelClass} disabled={roleSaving}>
              Cancel
            </button>
            <button type="submit" form="role-form" className={modalPrimaryClass} disabled={roleSaving || !rolesConfigured}>
              {roleEditor?.mode === "new" ? "Add role" : "Save changes"}
            </button>
          </>
        }
      >
        <form
          id="role-form"
          className="space-y-2.5"
          onSubmit={(e) => {
            e.preventDefault()
            handleRoleSubmit()
          }}
        >
          {!rolesConfigured && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Saving is disabled until role editing is set up (see the note on the Proposals tab).
            </p>
          )}
          {roleError && (
            <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {roleError}
            </p>
          )}

          <div>
            <label htmlFor="role-title" className={fieldLabelClass}>
              Role name <span className="text-red-500">*</span>
            </label>
            <input
              id="role-title"
              type="text"
              required
              value={roleForm.title}
              onChange={(e) => setRoleForm({ ...roleForm, title: e.target.value })}
              className={fieldInputClass}
              placeholder="e.g. Flower Girl"
              autoComplete="off"
            />
          </div>

          <div>
            <span className={fieldLabelClass}>Group</span>
            <div className="grid grid-cols-2 gap-1" role="radiogroup" aria-label="Role group">
              {(["Entourage", "Principal Sponsor"] as const).map((c) => {
                const active = roleForm.category === c
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setRoleForm({
                        ...roleForm,
                        category: c,
                        type: c === "Entourage" ? "entourage" : roleForm.type === "entourage" ? "sponsor-ninong" : roleForm.type,
                      })
                    }
                    className={`h-8 rounded-md border text-xs font-semibold ${
                      active ? "border-[#A67C52] bg-[#A67C52] text-white" : "border-[#E5E7EB] bg-white text-[#6B7280]"
                    }`}
                  >
                    {c === "Principal Sponsor" ? "Principal sponsor" : "Entourage"}
                  </button>
                )
              })}
            </div>
          </div>

          {roleForm.category === "Principal Sponsor" && (
            <div>
              <span className={fieldLabelClass}>Sponsor side</span>
              <div className="grid grid-cols-2 gap-1" role="radiogroup" aria-label="Sponsor side">
                {([
                  { v: "sponsor-ninong", l: "Ninong (male)" },
                  { v: "sponsor-ninang", l: "Ninang (female)" },
                ] as const).map((o) => {
                  const active = roleForm.type === o.v
                  return (
                    <button
                      key={o.v}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setRoleForm({ ...roleForm, type: o.v })}
                      className={`h-8 rounded-md border text-xs font-semibold ${
                        active ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] bg-white text-[#6B7280]"
                      }`}
                    >
                      {o.l}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {roleForm.category === "Entourage" && (
            <div>
              <label htmlFor="role-category" className={fieldLabelClass}>
                Shows in Entourage tab as <span className="font-normal text-[#9CA3AF]">(optional)</span>
              </label>
              <input
                id="role-category"
                type="text"
                value={roleForm.roleCategory}
                onChange={(e) => setRoleForm({ ...roleForm, roleCategory: e.target.value })}
                className={fieldInputClass}
                placeholder={roleForm.title || "e.g. Flower Girls"}
                autoComplete="off"
              />
              <p className="mt-1 text-[10px] text-[#9CA3AF]">
                When someone accepts, they&apos;re added under this role. Leave blank to use the role name.
              </p>
            </div>
          )}

          <div>
            <label htmlFor="role-description" className={fieldLabelClass}>
              What it means <span className="font-normal text-[#9CA3AF]">(shown on their proposal)</span>
            </label>
            <textarea
              id="role-description"
              value={roleForm.description}
              onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
              rows={3}
              maxLength={1000}
              className={`${fieldInputClass.replace("h-10", "min-h-[5rem]")} resize-y py-2 text-xs leading-relaxed`}
              placeholder="e.g. To scatter petals down the aisle and bring a smile to everyone's face."
            />
          </div>

          {roleEditor?.mode === "edit" && roleEditor.original?.source === "edited" && (
            <button
              type="button"
              disabled={roleSaving}
              onClick={async () => {
                if (roleEditor.original && (await deleteRoleRow(roleEditor.original))) {
                  flashRoleNotice(`“${roleEditor.original.title}” reset to default`)
                  setRoleEditor(null)
                }
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A67C52] hover:underline disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" /> Reset to the default wording
            </button>
          )}
        </form>
      </DashboardModal>

      {/* Hide / delete role */}
      <ConfirmDeleteModal
        open={!!pendingRoleRemoval}
        onCancel={() => setPendingRoleRemoval(null)}
        busy={roleSaving}
        onConfirm={async () => {
          const role = pendingRoleRemoval
          if (!role) return
          const ok = role.source === "custom" ? await deleteRoleRow(role) : await saveRole({ hidden: true }, role)
          if (ok) {
            flashRoleNotice(role.source === "custom" ? `“${role.title}” deleted` : `“${role.title}” hidden`)
            setPendingRoleRemoval(null)
            setRoleEditor(null)
          }
        }}
        title={pendingRoleRemoval?.source === "custom" ? "Delete this role?" : "Hide this role?"}
        confirmLabel={pendingRoleRemoval?.source === "custom" ? "Delete role" : "Hide role"}
        footnote={pendingRoleRemoval?.source === "custom" ? undefined : null}
        itemName={pendingRoleRemoval?.title ?? ""}
        detail={pendingRoleRemoval?.category === "Principal Sponsor" ? "Principal sponsor" : "Entourage"}
        warning={
          pendingRoleRemoval?.source === "custom"
            ? "Links already sent for this role will stop working."
            : "It will be hidden from this list and its link will stop working. You can restore it anytime."
        }
      />

      {/* Tip */}
      <p className="flex items-start gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-[11px] leading-relaxed text-[#6B7280] sm:text-xs">
        <Heart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A67C52]" />
        When someone accepts, their name fills the next open spot for that role and shows up in your Entourage tab.
      </p>
    </div>
  )
}
