"use client"

import { useState } from "react"
import {
  CheckCircle,
  XCircle,
  Edit2,
  Trash2,
  Search,
  AlertCircle,
  X,
  UserPlus,
  Phone,
  Mail,
  Users,
  Copy,
  Check,
  MessageSquare,
  Clock,
  ArrowRight,
} from "lucide-react"
import { useSiteConfig } from "@/hooks/use-site-config"
import {
  ConfirmDeleteModal,
  DashboardModal,
  fieldInputClass,
  fieldLabelClass,
  modalCancelClass,
  modalPrimaryClass,
} from "@/components/dashboard-modal"

interface GuestRequest {
  Name: string
  Email: string
  Phone: string
  RSVP: string
  Guest: string
  Message: string
}

interface GuestRequestsProps {
  requests: GuestRequest[]
  onRefresh: () => void
  onApproveRequest: (request: GuestRequest, options: { confirmRsvp: boolean; pax: number }) => Promise<boolean>
  isLoading: boolean
}

const emptyForm = { Name: "", Email: "", Phone: "", RSVP: "", Guest: "", Message: "" }

const hasEmail = (r: GuestRequest) => !!r.Email && r.Email !== "Pending"
/** Number of guests on a request — tolerant of values like "3 guests" or blanks */
const paxOf = (r: GuestRequest) => {
  const n = parseInt(String(r.Guest ?? "").match(/\d+/)?.[0] ?? "", 10)
  return Number.isFinite(n) && n > 0 ? Math.min(n, 20) : 1
}

function RsvpBadge({ rsvp }: { rsvp: string }) {
  if (rsvp === "Yes")
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700">
        <CheckCircle className="h-3 w-3" /> Will attend
      </span>
    )
  if (rsvp === "No")
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-700">
        <XCircle className="h-3 w-3" /> Can&apos;t attend
      </span>
    )
  if (rsvp === "Maybe")
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-yellow-200 bg-yellow-50 px-2 py-0.5 text-[10px] font-medium text-yellow-700">
        <AlertCircle className="h-3 w-3" /> Maybe
      </span>
    )
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-medium text-gray-500">
      <Clock className="h-3 w-3" /> No answer
    </span>
  )
}

export function GuestRequests({ requests, onRefresh, onApproveRequest, isLoading }: GuestRequestsProps) {
  const siteConfig = useSiteConfig()
  const [searchQuery, setSearchQuery] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Edit
  const [editingRequest, setEditingRequest] = useState<GuestRequest | null>(null)
  const [formData, setFormData] = useState(emptyForm)
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  // Delete
  const [pendingDelete, setPendingDelete] = useState<GuestRequest | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Approve
  const [approving, setApproving] = useState<GuestRequest | null>(null)
  const [confirmRsvp, setConfirmRsvp] = useState(false)
  const [approvePax, setApprovePax] = useState(1)
  const [isApproving, setIsApproving] = useState(false)
  const [approvedAs, setApprovedAs] = useState<"confirmed" | "pending" | null>(null)
  const [copied, setCopied] = useState(false)

  const flash = (kind: "ok" | "err", msg: string) => {
    if (kind === "ok") {
      setSuccessMessage(msg)
      setTimeout(() => setSuccessMessage(null), 3000)
    } else {
      setError(msg)
      setTimeout(() => setError(null), 4000)
    }
  }

  const filteredRequests = requests.filter((request) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    return (
      request.Name.toLowerCase().includes(query) ||
      (request.Email && request.Email.toLowerCase().includes(query)) ||
      (request.Phone && request.Phone.toLowerCase().includes(query))
    )
  })

  /* ---------------- Edit ---------------- */
  const openEdit = (request: GuestRequest) => {
    setEditingRequest(request)
    setFormData({
      Name: request.Name,
      Email: hasEmail(request) ? request.Email : "",
      Phone: request.Phone || "",
      RSVP: request.RSVP || "",
      Guest: request.Guest || "1",
      Message: request.Message || "",
    })
  }
  const closeEdit = () => {
    setEditingRequest(null)
    setFormData(emptyForm)
  }
  const editDirty =
    !!editingRequest &&
    (formData.Email !== (hasEmail(editingRequest) ? editingRequest.Email : "") ||
      formData.Phone !== (editingRequest.Phone || "") ||
      formData.RSVP !== (editingRequest.RSVP || "") ||
      formData.Guest !== (editingRequest.Guest || "1") ||
      formData.Message !== (editingRequest.Message || ""))

  const handleUpdateRequest = async () => {
    if (!editingRequest) return
    setIsSavingEdit(true)
    try {
      const response = await fetch("/api/guest-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (!response.ok) throw new Error("Failed to update request")
      closeEdit()
      flash("ok", `${formData.Name}'s request updated`)
      onRefresh()
    } catch (err) {
      console.error("Error updating request:", err)
      flash("err", "Couldn't update the request. Please try again.")
    } finally {
      setIsSavingEdit(false)
    }
  }

  /* ---------------- Delete ---------------- */
  const handleDeleteRequest = async () => {
    if (!pendingDelete) return
    setIsDeleting(true)
    try {
      const response = await fetch("/api/guest-requests", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Name: pendingDelete.Name }),
      })
      if (!response.ok) throw new Error("Failed to delete request")
      flash("ok", `Request from ${pendingDelete.Name} deleted`)
      setPendingDelete(null)
      onRefresh()
    } catch (err) {
      console.error("Error deleting request:", err)
      flash("err", "Couldn't delete the request. Please try again.")
    } finally {
      setIsDeleting(false)
    }
  }

  /* ---------------- Approve ---------------- */
  const openApprove = (request: GuestRequest) => {
    setApproving(request)
    setConfirmRsvp(request.RSVP === "Yes")
    setApprovePax(paxOf(request))
    setApprovedAs(null)
    setCopied(false)
  }
  const closeApprove = () => {
    setApproving(null)
    setApprovedAs(null)
    setCopied(false)
  }
  const handleApprove = async () => {
    if (!approving) return
    setIsApproving(true)
    const ok = await onApproveRequest(approving, { confirmRsvp, pax: approvePax })
    setIsApproving(false)
    if (ok) setApprovedAs(confirmRsvp ? "confirmed" : "pending")
  }

  const couple = `${siteConfig.couple.brideNickname || siteConfig.couple.bride} & ${siteConfig.couple.groomNickname || siteConfig.couple.groom}`
  const siteLink = typeof window !== "undefined" ? `${window.location.origin}/#guest-list` : ""
  const firstName = approving?.Name.split(" ")[0] ?? ""
  const notifyMessage = approving
    ? approvedAs === "confirmed"
      ? `Hi ${firstName}! Great news — you're now on our guest list and your attendance is confirmed${
          approvePax > 1 ? ` for ${approvePax} guests` : ""
        }. We can't wait to celebrate with you on ${siteConfig.wedding.date}! 💛\n\n— ${couple}`
      : `Hi ${firstName}! Great news — you're now on our guest list 🎉 Please confirm your attendance on our wedding website:\n${siteLink}\n\nSee you on ${siteConfig.wedding.date}! 💛\n— ${couple}`
    : ""

  const copyNotify = async () => {
    try {
      await navigator.clipboard.writeText(notifyMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked — user can still select the text */
    }
  }

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-lg sm:text-2xl font-bold text-[#111827]">Join Requests</h2>
        <span className="text-[11px] sm:text-sm text-[#6B7280]">
          {filteredRequests.length} of {requests.length}
        </span>
      </div>

      {(successMessage || error) && (
        <div
          className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
            successMessage ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"
          }`}
          role="status"
        >
          {successMessage ? <CheckCircle className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span className="min-w-0 flex-1">{successMessage || error}</span>
          <button
            onClick={() => {
              setSuccessMessage(null)
              setError(null)
            }}
            className="-m-1 p-1"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* How it works */}
      <div className="flex items-start gap-2 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2.5 text-[11px] sm:text-sm text-purple-800">
        <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
        <p>
          People who asked to join your wedding. <strong>Approve</strong> adds them to your Guest List
          automatically and removes the request.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, email or phone..."
          className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-4 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-[#A67C52]"
        />
      </div>

      {/* List */}
      {filteredRequests.length === 0 ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-10 text-center">
          <UserPlus className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
          <p className="text-sm font-semibold text-[#111827]">No join requests</p>
          <p className="mt-1 text-xs text-[#6B7280]">
            {isLoading ? "Loading requests..." : searchQuery ? "No requests match your search." : "You're all caught up."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:gap-3 lg:grid-cols-2">
          {filteredRequests.map((request, index) => (
            <div key={`${request.Name}-${index}`} className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 shadow-sm sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 text-sm font-semibold leading-snug text-[#111827] break-words">{request.Name}</h3>
                <RsvpBadge rsvp={request.RSVP} />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-[#6B7280]">
                <Users className="h-3 w-3" /> {paxOf(request)} {paxOf(request) === 1 ? "guest" : "guests"}
              </p>
              {request.Message && (
                <p className="mt-1.5 line-clamp-2 rounded-md bg-[#F9FAFB] px-2 py-1.5 text-[11px] italic text-[#6B7280]">
                  &ldquo;{request.Message}&rdquo;
                </p>
              )}

              <div className="mt-2 flex items-center gap-1.5 border-t border-[#F3F4F6] pt-2">
                {request.Phone && (
                  <a
                    href={`tel:${request.Phone}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#6B7280] active:bg-[#F9FAFB]"
                    aria-label={`Call ${request.Name}`}
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                )}
                {hasEmail(request) && (
                  <a
                    href={`mailto:${request.Email}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#6B7280] active:bg-[#F9FAFB]"
                    aria-label={`Email ${request.Name}`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                  </a>
                )}
                <div className="ml-auto flex gap-1.5">
                  <button
                    onClick={() => openEdit(request)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] text-[#6B7280] hover:text-[#6B4423] active:bg-[#F9FAFB]"
                    aria-label={`Edit ${request.Name}`}
                    title="Edit"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setPendingDelete(request)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-600 active:bg-red-50"
                    aria-label={`Delete ${request.Name}`}
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => openApprove(request)}
                    className="flex h-8 items-center gap-1 rounded-md bg-gradient-to-r from-purple-600 to-purple-700 px-3 text-xs font-semibold text-white shadow-sm active:scale-[0.98]"
                  >
                    <CheckCircle className="h-3.5 w-3.5" /> Approve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Approve modal ---------- */}
      <DashboardModal
        open={!!approving}
        onClose={closeApprove}
        title={approvedAs ? `${approving?.Name ?? ""} is on your guest list` : `Approve ${approving?.Name ?? ""}?`}
        description={
          approvedAs
            ? "Your Guest List has been updated automatically."
            : "They'll be added to your Guest List automatically."
        }
        icon={approvedAs ? <CheckCircle className="text-green-600" /> : <UserPlus className="text-purple-600" />}
        busy={isApproving}
        busyLabel="Adding to guest list..."
        footer={
          approvedAs ? (
            <button type="button" onClick={closeApprove} className={`${modalPrimaryClass} col-span-2`}>
              Done
            </button>
          ) : (
            <>
              <button type="button" onClick={closeApprove} className={modalCancelClass} disabled={isApproving}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={isApproving}
                className="h-10 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 px-6 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
              >
                Approve
              </button>
            </>
          )
        }
      >
        {approving && !approvedAs && (
          <div className="space-y-3">
            {/* Request summary */}
            <div className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-[#111827] break-words">{approving.Name}</p>
                <RsvpBadge rsvp={approving.RSVP} />
              </div>
              <p className="mt-1 text-[11px] text-[#6B7280]">
                {paxOf(approving)} {paxOf(approving) === 1 ? "guest" : "guests"}
                {approving.Phone && ` · ${approving.Phone}`}
                {hasEmail(approving) && ` · ${approving.Email}`}
              </p>
              {approving.Message && (
                <p className="mt-1.5 rounded-md bg-[#F9FAFB] px-2 py-1.5 text-[11px] italic text-[#6B7280]">
                  &ldquo;{approving.Message}&rdquo;
                </p>
              )}
            </div>

            {/* What happens */}
            <div className="flex items-start gap-2 rounded-lg border border-purple-100 bg-purple-50 px-3 py-2 text-[11px] leading-relaxed text-purple-800">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>
                Approving adds <strong>{approving.Name}</strong> ({approvePax} pax) to the{" "}
                <strong>Guest List</strong> automatically and removes this request.
              </p>
            </div>

            {/* Pax to transfer */}
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#374151]">Number of guests (pax)</p>
                <p className="text-[11px] text-[#9CA3AF]">
                  {approvePax === paxOf(approving)
                    ? `As requested${approving.Guest ? "" : " (none given — defaulted to 1)"}`
                    : `They asked for ${paxOf(approving)}`}
                </p>
              </div>
              <div className="flex h-9 shrink-0 items-center rounded-lg border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setApprovePax((n) => Math.max(1, n - 1))}
                  disabled={approvePax <= 1}
                  className="flex h-full w-9 items-center justify-center text-lg font-semibold text-purple-700 disabled:text-gray-300"
                  aria-label="Fewer guests"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-bold text-[#111827]" aria-live="polite">{approvePax}</span>
                <button
                  type="button"
                  onClick={() => setApprovePax((n) => Math.min(20, n + 1))}
                  disabled={approvePax >= 20}
                  className="flex h-full w-9 items-center justify-center text-lg font-semibold text-purple-700 disabled:text-gray-300"
                  aria-label="More guests"
                >
                  +
                </button>
              </div>
            </div>

            {/* RSVP choice */}
            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#374151]">What about their RSVP?</p>
              <div className="space-y-2" role="radiogroup">
                {[
                  {
                    value: true,
                    title: "Confirm their RSVP now",
                    body: "Mark them as attending right away.",
                    hint: approving.RSVP === "Yes" ? "They said they will attend" : undefined,
                  },
                  {
                    value: false,
                    title: "Let them confirm it themselves",
                    body: "Add as Pending. You'll send them a message so they can confirm on the website.",
                    hint: approving.RSVP !== "Yes" ? "Recommended — they haven't said yes yet" : undefined,
                  },
                ].map((opt) => {
                  const active = confirmRsvp === opt.value
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setConfirmRsvp(opt.value)}
                      className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        active ? "border-purple-500 bg-purple-50/60 ring-1 ring-purple-500" : "border-[#E5E7EB] bg-white"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                          active ? "border-purple-600" : "border-gray-300"
                        }`}
                        aria-hidden
                      >
                        {active && <span className="h-2 w-2 rounded-full bg-purple-600" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-[#111827]">{opt.title}</span>
                        <span className="block text-[11px] leading-snug text-[#6B7280]">{opt.body}</span>
                        {opt.hint && (
                          <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-purple-700 border border-purple-200">
                            {opt.hint}
                          </span>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {approving && approvedAs && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-xs text-green-800">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Added to the Guest List as{" "}
                <strong>{approvedAs === "confirmed" ? "Attending" : "Pending"}</strong> with{" "}
                <strong>{approvePax} {approvePax === 1 ? "seat" : "seats"}</strong>.
                {approvedAs === "pending" && " They can confirm their participation through the RSVP form."}
              </p>
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                <MessageSquare className="h-3.5 w-3.5 text-[#A67C52]" /> Let {firstName} know
              </p>
              <textarea
                readOnly
                rows={6}
                value={notifyMessage}
                className={`${fieldInputClass.replace("h-10", "min-h-[8rem]")} resize-none bg-[#F9FAFB] py-2 text-xs leading-relaxed`}
                aria-label="Message to send"
              />
              <div className="mt-2 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={copyNotify}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold ${
                    copied ? "border-green-200 bg-green-50 text-green-700" : "border-[#E5E7EB] bg-white text-[#6B4423]"
                  }`}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <a
                  href={approving.Phone ? `sms:${approving.Phone}?&body=${encodeURIComponent(notifyMessage)}` : undefined}
                  aria-disabled={!approving.Phone}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold ${
                    approving.Phone ? "border-[#E5E7EB] bg-white text-[#6B4423]" : "pointer-events-none border-[#F3F4F6] text-gray-300"
                  }`}
                >
                  <Phone className="h-3.5 w-3.5" /> Text
                </a>
                <a
                  href={
                    hasEmail(approving)
                      ? `mailto:${approving.Email}?subject=${encodeURIComponent(`You're on our guest list — ${couple}`)}&body=${encodeURIComponent(notifyMessage)}`
                      : undefined
                  }
                  aria-disabled={!hasEmail(approving)}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold ${
                    hasEmail(approving) ? "border-[#E5E7EB] bg-white text-[#6B4423]" : "pointer-events-none border-[#F3F4F6] text-gray-300"
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" /> Email
                </a>
              </div>
              {!approving.Phone && !hasEmail(approving) && (
                <p className="mt-1.5 text-[11px] text-[#9CA3AF]">No phone or email on this request — copy the message and send it your own way.</p>
              )}
            </div>
          </div>
        )}
      </DashboardModal>

      {/* ---------- Edit modal ---------- */}
      <DashboardModal
        open={!!editingRequest}
        onClose={closeEdit}
        title={`Edit ${editingRequest?.Name ?? "request"}`}
        description="Update their details before approving."
        icon={<Edit2 />}
        busy={isSavingEdit}
        busyLabel="Saving..."
        footer={
          <>
            <button type="button" onClick={closeEdit} className={modalCancelClass} disabled={isSavingEdit}>
              Cancel
            </button>
            <button
              type="submit"
              form="request-form"
              className={modalPrimaryClass}
              disabled={isSavingEdit || !editDirty}
            >
              {editDirty ? "Save Changes" : "No changes"}
            </button>
          </>
        }
      >
        <form
          id="request-form"
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            handleUpdateRequest()
          }}
        >
          <div>
            <span className={fieldLabelClass}>Their answer</span>
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="RSVP answer">
              {[
                { v: "Yes", l: "Yes" },
                { v: "Maybe", l: "Maybe" },
                { v: "No", l: "No" },
                { v: "", l: "None" },
              ].map((o) => {
                const active = formData.RSVP === o.v
                return (
                  <button
                    key={o.l}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setFormData({ ...formData, RSVP: o.v })}
                    className={`h-9 rounded-lg border text-xs font-semibold ${
                      active ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] bg-white text-gray-500"
                    }`}
                  >
                    {o.l}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <span className={fieldLabelClass}>No. of guests</span>
              <div className="flex h-10 items-center rounded-lg border border-[#E5E7EB] bg-white">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, Guest: String(Math.max(1, (parseInt(formData.Guest) || 1) - 1)) })}
                  className="flex h-full w-9 shrink-0 items-center justify-center text-lg font-semibold text-[#8B6F47]"
                  aria-label="Fewer guests"
                >
                  −
                </button>
                <span className="flex-1 text-center text-sm font-bold text-[#6B4423]">{parseInt(formData.Guest) || 1}</span>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, Guest: String(Math.min(20, (parseInt(formData.Guest) || 1) + 1)) })}
                  className="flex h-full w-9 shrink-0 items-center justify-center text-lg font-semibold text-[#8B6F47]"
                  aria-label="More guests"
                >
                  +
                </button>
              </div>
            </div>
            <div className="min-w-0">
              <label htmlFor="req-phone" className={fieldLabelClass}>Phone</label>
              <input
                id="req-phone"
                type="tel"
                inputMode="tel"
                value={formData.Phone}
                onChange={(e) => setFormData({ ...formData, Phone: e.target.value })}
                className={fieldInputClass}
                placeholder="09XX XXX XXXX"
              />
            </div>
          </div>

          <div>
            <label htmlFor="req-email" className={fieldLabelClass}>Email</label>
            <input
              id="req-email"
              type="email"
              inputMode="email"
              value={formData.Email}
              onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              className={fieldInputClass}
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label htmlFor="req-message" className={fieldLabelClass}>Their message</label>
            <textarea
              id="req-message"
              value={formData.Message}
              onChange={(e) => setFormData({ ...formData, Message: e.target.value })}
              className={`${fieldInputClass.replace("h-10", "min-h-[4.5rem]")} resize-none py-2`}
              rows={2}
            />
          </div>
          <p className="text-[11px] text-[#9CA3AF]">The name can&apos;t be changed because it identifies this request.</p>
        </form>
      </DashboardModal>

      {/* ---------- Delete modal ---------- */}
      <ConfirmDeleteModal
        open={!!pendingDelete}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDeleteRequest}
        busy={isDeleting}
        title="Delete this request?"
        confirmLabel="Delete request"
        itemName={pendingDelete?.Name ?? ""}
        chips={
          pendingDelete && (
            <>
              <RsvpBadge rsvp={pendingDelete.RSVP} />
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                {paxOf(pendingDelete)} pax
              </span>
            </>
          )
        }
        warning="They won't be added to your guest list."
      />
    </div>
  )
}
