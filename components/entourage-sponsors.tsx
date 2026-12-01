"use client"

import { useState } from "react"
import {
  ConfirmDeleteModal,
  DashboardModal,
  fieldInputClass,
  fieldLabelClass,
  modalCancelClass,
  modalPrimaryClass,
} from "@/components/dashboard-modal"

import {
  Crown,
  UserCheck,
  Edit2,
  Trash2,
  Search,
  Plus,
  Mail,
  AlertCircle,
  X,
  CheckCircle,
} from "lucide-react"

function ModalError({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0">{message}</span>
    </div>
  )
}

interface Entourage {
  Name: string
  RoleCategory: string
  RoleTitle: string
  Email: string
}

interface PrincipalSponsor {
  MalePrincipalSponsor: string
  FemalePrincipalSponsor: string
}

interface EntourageSponsorsProps {
  entourage: Entourage[]
  principalSponsors: PrincipalSponsor[]
  onRefreshEntourage: () => void
  onRefreshSponsors: () => void
  isLoading: boolean
}

export function EntourageSponsors({
  entourage,
  principalSponsors,
  onRefreshEntourage,
  onRefreshSponsors,
  isLoading,
}: EntourageSponsorsProps) {
  const [activeSubTab, setActiveSubTab] = useState<"entourage" | "sponsors">("entourage")
  const [searchQuery, setSearchQuery] = useState("")
  
  // Entourage state
  const [showEntourageModal, setShowEntourageModal] = useState(false)
  const [editingEntourage, setEditingEntourage] = useState<Entourage | null>(null)
  const [entourageFormData, setEntourageFormData] = useState({
    Name: "",
    RoleCategory: "",
    RoleTitle: "",
    Email: "",
  })

  // Principal Sponsor state
  const [showSponsorModal, setShowSponsorModal] = useState(false)
  const [editingSponsor, setEditingSponsor] = useState<PrincipalSponsor | null>(null)
  const [sponsorFormData, setSponsorFormData] = useState({
    MalePrincipalSponsor: "",
    FemalePrincipalSponsor: "",
  })

  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingAction, setProcessingAction] = useState<string>("")

  // Filter entourage
  const filteredEntourage = entourage.filter((member) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    return (
      member.Name.toLowerCase().includes(query) ||
      member.RoleTitle.toLowerCase().includes(query) ||
      member.RoleCategory.toLowerCase().includes(query) ||
      (member.Email && member.Email.toLowerCase().includes(query))
    )
  })

  // Filter sponsors
  const filteredSponsors = principalSponsors.filter((sponsor) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    return (
      sponsor.MalePrincipalSponsor.toLowerCase().includes(query) ||
      sponsor.FemalePrincipalSponsor.toLowerCase().includes(query)
    )
  })

  // Entourage handlers
  const handleAddEntourage = async () => {
    if (!entourageFormData.Name) {
      setError("Name is required")
      setTimeout(() => setError(null), 3000)
      return
    }

    setIsProcessing(true)
    setProcessingAction("Adding entourage member")

    try {
      const response = await fetch("/api/entourage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(entourageFormData),
      })

      if (!response.ok) {
        throw new Error("Failed to add entourage member")
      }

      setIsProcessing(false)
      setSuccessMessage("Entourage member added successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
      setShowEntourageModal(false)
      setEntourageFormData({ Name: "", RoleCategory: "", RoleTitle: "", Email: "" })
      onRefreshEntourage()
      window.dispatchEvent(new Event("entourageUpdated"))
    } catch (error) {
      console.error("Error adding entourage member:", error)
      setIsProcessing(false)
      setError("Failed to add entourage member")
      setTimeout(() => setError(null), 3000)
    }
  }

  const handleUpdateEntourage = async () => {
    if (!editingEntourage || !entourageFormData.Name) {
      setError("Name is required")
      setTimeout(() => setError(null), 3000)
      return
    }

    setIsProcessing(true)
    setProcessingAction("Updating entourage member")

    try {
      const response = await fetch("/api/entourage", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "update",
          originalName: editingEntourage.Name,
          ...entourageFormData,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update entourage member")
      }

      setIsProcessing(false)
      setSuccessMessage("Entourage member updated successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
      setEditingEntourage(null)
      setEntourageFormData({ Name: "", RoleCategory: "", RoleTitle: "", Email: "" })
      onRefreshEntourage()
      window.dispatchEvent(new Event("entourageUpdated"))
    } catch (error) {
      console.error("Error updating entourage member:", error)
      setIsProcessing(false)
      setError("Failed to update entourage member")
      setTimeout(() => setError(null), 3000)
    }
  }

  // Deletes go through a confirm dialog
  const [pendingEntourageDelete, setPendingEntourageDelete] = useState<Entourage | null>(null)
  const [pendingSponsorDelete, setPendingSponsorDelete] = useState<PrincipalSponsor | null>(null)
  const handleDeleteEntourage = (memberName: string) =>
    setPendingEntourageDelete(entourage.find((m) => m.Name === memberName) ?? { Name: memberName, RoleCategory: "", RoleTitle: "", Email: "" })
  const handleDeleteSponsor = (sponsor: PrincipalSponsor) => setPendingSponsorDelete(sponsor)

  const performDeleteEntourage = async (memberName: string) => {
    setIsProcessing(true)
    setProcessingAction("Deleting entourage member")

    try {
      const response = await fetch("/api/entourage", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ Name: memberName }),
      })

      if (!response.ok) {
        throw new Error("Failed to delete entourage member")
      }

      setIsProcessing(false)
      setSuccessMessage("Entourage member deleted successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
      onRefreshEntourage()
      window.dispatchEvent(new Event("entourageUpdated"))
    } catch (error) {
      console.error("Error deleting entourage member:", error)
      setIsProcessing(false)
      setError("Failed to delete entourage member")
      setTimeout(() => setError(null), 3000)
    }
  }

  // Principal Sponsor handlers
  const handleAddSponsor = async () => {
    if (!sponsorFormData.MalePrincipalSponsor && !sponsorFormData.FemalePrincipalSponsor) {
      setError("At least one sponsor name is required")
      setTimeout(() => setError(null), 3000)
      return
    }

    setIsProcessing(true)
    setProcessingAction("Adding principal sponsor")

    try {
      const response = await fetch("/api/principal-sponsor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sponsorFormData),
      })

      if (!response.ok) {
        throw new Error("Failed to add principal sponsor")
      }

      setIsProcessing(false)
      setSuccessMessage("Principal sponsor added successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
      setShowSponsorModal(false)
      setSponsorFormData({ MalePrincipalSponsor: "", FemalePrincipalSponsor: "" })
      onRefreshSponsors()
    } catch (error) {
      console.error("Error adding principal sponsor:", error)
      setIsProcessing(false)
      setError("Failed to add principal sponsor")
      setTimeout(() => setError(null), 3000)
    }
  }

  const handleUpdateSponsor = async () => {
    if (!editingSponsor) {
      return
    }

    setIsProcessing(true)
    setProcessingAction("Updating principal sponsor")

    try {
      const response = await fetch("/api/principal-sponsor", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalMale: editingSponsor.MalePrincipalSponsor,
          originalFemale: editingSponsor.FemalePrincipalSponsor,
          ...sponsorFormData,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update principal sponsor")
      }

      setIsProcessing(false)
      setSuccessMessage("Principal sponsor updated successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
      setEditingSponsor(null)
      setSponsorFormData({ MalePrincipalSponsor: "", FemalePrincipalSponsor: "" })
      onRefreshSponsors()
    } catch (error) {
      console.error("Error updating principal sponsor:", error)
      setIsProcessing(false)
      setError("Failed to update principal sponsor")
      setTimeout(() => setError(null), 3000)
    }
  }

  const performDeleteSponsor = async (sponsor: PrincipalSponsor) => {
    setIsProcessing(true)
    setProcessingAction("Deleting principal sponsor")

    try {
      const response = await fetch("/api/principal-sponsor", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          MalePrincipalSponsor: sponsor.MalePrincipalSponsor,
          FemalePrincipalSponsor: sponsor.FemalePrincipalSponsor,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to delete principal sponsor")
      }

      setIsProcessing(false)
      setSuccessMessage("Principal sponsor deleted successfully!")
      setTimeout(() => setSuccessMessage(null), 3000)
      onRefreshSponsors()
    } catch (error) {
      console.error("Error deleting principal sponsor:", error)
      setIsProcessing(false)
      setError("Failed to delete principal sponsor")
      setTimeout(() => setError(null), 3000)
    }
  }

  const closeEntourageModal = () => {
    setShowEntourageModal(false)
    setEditingEntourage(null)
    setEntourageFormData({ Name: "", RoleCategory: "", RoleTitle: "", Email: "" })
    setError(null)
  }

  const closeSponsorModal = () => {
    setShowSponsorModal(false)
    setEditingSponsor(null)
    setSponsorFormData({ MalePrincipalSponsor: "", FemalePrincipalSponsor: "" })
    setError(null)
  }

  // Suggestions for the role category field, taken from existing members
  const roleCategoryOptions = Array.from(
    new Set(entourage.map((m) => m.RoleCategory?.trim()).filter(Boolean) as string[]),
  ).sort()

  /* ---------- helpers for the view ---------- */
  const openAddEntourage = (category = "") => {
    setEditingEntourage(null)
    setEntourageFormData({ Name: "", RoleCategory: category, RoleTitle: "", Email: "" })
    setError(null)
    setShowEntourageModal(true)
  }
  const openEditEntourage = (member: Entourage) => {
    setEditingEntourage(member)
    setEntourageFormData({
      Name: member.Name,
      RoleCategory: member.RoleCategory || "",
      RoleTitle: member.RoleTitle || "",
      Email: member.Email && member.Email !== "Pending" ? member.Email : "",
    })
    setError(null)
  }
  const openAddSponsor = () => {
    setEditingSponsor(null)
    setSponsorFormData({ MalePrincipalSponsor: "", FemalePrincipalSponsor: "" })
    setError(null)
    setShowSponsorModal(true)
  }
  const openEditSponsor = (sponsor: PrincipalSponsor) => {
    setEditingSponsor(sponsor)
    setSponsorFormData({
      MalePrincipalSponsor: sponsor.MalePrincipalSponsor,
      FemalePrincipalSponsor: sponsor.FemalePrincipalSponsor,
    })
    setError(null)
  }

  const entourageDirty =
    !editingEntourage ||
    entourageFormData.Name.trim() !== editingEntourage.Name.trim() ||
    entourageFormData.RoleCategory !== (editingEntourage.RoleCategory || "") ||
    entourageFormData.RoleTitle !== (editingEntourage.RoleTitle || "") ||
    entourageFormData.Email !== (editingEntourage.Email && editingEntourage.Email !== "Pending" ? editingEntourage.Email : "")
  const sponsorDirty =
    !editingSponsor ||
    sponsorFormData.MalePrincipalSponsor !== editingSponsor.MalePrincipalSponsor ||
    sponsorFormData.FemalePrincipalSponsor !== editingSponsor.FemalePrincipalSponsor

  // Group entourage by role category (keeps sheet order inside each group)
  const entourageGroups = filteredEntourage.reduce<{ category: string; members: Entourage[] }[]>((groups, member) => {
    const category = member.RoleCategory?.trim() || "Other"
    const group = groups.find((g) => g.category === category)
    if (group) group.members.push(member)
    else groups.push({ category, members: [member] })
    return groups
  }, [])

  const iconBtn =
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] text-[#6B7280] hover:text-[#6B4423] active:bg-[#F9FAFB]"
  const iconBtnDanger =
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 active:bg-red-50"
  const isEntourageTab = activeSubTab === "entourage"

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-lg font-bold text-[#111827] sm:text-2xl">Entourage &amp; Sponsors</h2>
        <span className="text-[11px] text-[#6B7280] sm:text-sm">
          {entourage.length} entourage · {principalSponsors.length} sponsor pairs
        </span>
      </div>

      {/* Toasts */}
      {(successMessage || (error && !(showEntourageModal || editingEntourage || showSponsorModal || editingSponsor))) && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm ${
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

      {/* Segmented sub tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1" role="tablist">
        {([
          { id: "entourage", label: "Entourage", count: entourage.length, Icon: Crown },
          { id: "sponsors", label: "Sponsors", count: principalSponsors.length, Icon: UserCheck },
        ] as const).map((t) => {
          const active = activeSubTab === t.id
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveSubTab(t.id)
                setSearchQuery("")
              }}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition-colors sm:text-sm ${
                active ? "bg-[#FFF8F0] text-[#6B4423] shadow-sm ring-1 ring-[#F3E5CF]" : "text-[#6B7280]"
              }`}
            >
              <t.Icon className="h-4 w-4" />
              {t.label}
              <span className={`rounded-full px-1.5 text-[10px] ${active ? "bg-[#A67C52] text-white" : "bg-[#F3F4F6] text-[#6B7280]"}`}>
                {t.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Search + add */}
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEntourageTab ? "Search name or role..." : "Search sponsor..."}
            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-[#A67C52]"
          />
        </div>
        <button
          onClick={() => (isEntourageTab ? openAddEntourage() : openAddSponsor())}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B6F47] to-[#6B5335] px-3 text-xs font-semibold text-white shadow-sm sm:px-4 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
          <span className="hidden sm:inline">{isEntourageTab ? "member" : "sponsors"}</span>
        </button>
      </div>

      {/* ---------- Entourage list (grouped by role) ---------- */}
      {isEntourageTab &&
        (filteredEntourage.length === 0 ? (
          <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-10 text-center">
            <Crown className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
            <p className="text-sm font-semibold text-[#111827]">
              {isLoading ? "Loading entourage..." : searchQuery ? "No matches" : "No entourage yet"}
            </p>
            {!isLoading && !searchQuery && (
              <p className="mt-1 text-xs text-[#6B7280]">Tap “Add” to add your bridesmaids, groomsmen and more.</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3 lg:grid-cols-2">
            {entourageGroups.map((group) => (
              <section key={group.category} className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-sm">
                <header className="flex items-center justify-between gap-2 border-b border-[#F3F4F6] bg-[#FFFBF6] px-3 py-1.5">
                  <h3 className="truncate text-[11px] font-semibold uppercase tracking-wide text-[#8B6F47] sm:text-xs">
                    {group.category} <span className="font-normal text-[#9CA3AF]">· {group.members.length}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => openAddEntourage(group.category === "Other" ? "" : group.category)}
                    className="flex h-6 items-center gap-0.5 rounded px-1.5 text-[11px] font-medium text-[#A67C52] hover:bg-[#FFF8F0]"
                    aria-label={`Add to ${group.category}`}
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </header>
                <ul className="divide-y divide-[#F3F4F6]">
                  {group.members.map((member, i) => (
                    <li key={`${member.Name}-${i}`} className="flex items-center gap-2 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#111827]">{member.Name}</p>
                        {member.RoleTitle && member.RoleTitle !== member.RoleCategory && (
                          <p className="truncate text-[11px] text-[#6B7280]">{member.RoleTitle}</p>
                        )}
                      </div>
                      {member.Email && member.Email !== "Pending" && (
                        <a href={`mailto:${member.Email}`} className={iconBtn} aria-label={`Email ${member.Name}`} title={member.Email}>
                          <Mail className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button onClick={() => openEditEntourage(member)} className={iconBtn} aria-label={`Edit ${member.Name}`} title="Edit">
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDeleteEntourage(member.Name)} className={iconBtnDanger} aria-label={`Delete ${member.Name}`} title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ))}

      {/* ---------- Sponsors list ---------- */}
      {!isEntourageTab &&
        (filteredSponsors.length === 0 ? (
          <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-10 text-center">
            <UserCheck className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
            <p className="text-sm font-semibold text-[#111827]">
              {isLoading ? "Loading sponsors..." : searchQuery ? "No matches" : "No principal sponsors yet"}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-sm">
            <div className="hidden grid-cols-[2rem_1fr_1fr_4.5rem] gap-2 border-b border-[#F3F4F6] bg-[#FFFBF6] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#8B6F47] sm:grid">
              <span>#</span>
              <span>Ninong</span>
              <span>Ninang</span>
              <span />
            </div>
            <ul className="divide-y divide-[#F3F4F6]">
              {filteredSponsors.map((sponsor, index) => (
                <li key={index} className="flex items-center gap-2 px-3 py-2 sm:grid sm:grid-cols-[2rem_1fr_1fr_4.5rem]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF8F0] text-[10px] font-semibold text-[#8B6F47]">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1 sm:contents">
                    <p className="truncate text-sm font-medium text-[#111827]">
                      {sponsor.MalePrincipalSponsor || <span className="text-[#D1D5DB]">—</span>}
                    </p>
                    <p className="truncate text-sm text-[#374151] sm:font-medium sm:text-[#111827]">
                      <span className="text-[11px] text-[#9CA3AF] sm:hidden">&amp; </span>
                      {sponsor.FemalePrincipalSponsor || <span className="text-[#D1D5DB]">—</span>}
                    </p>
                  </div>
                  <div className="flex shrink-0 justify-end gap-1.5">
                    <button onClick={() => openEditSponsor(sponsor)} className={iconBtn} aria-label="Edit sponsors" title="Edit">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDeleteSponsor(sponsor)} className={iconBtnDanger} aria-label="Delete sponsors" title="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

      {/* ---------- Entourage add / edit ---------- */}
      <DashboardModal
        open={showEntourageModal || !!editingEntourage}
        onClose={closeEntourageModal}
        title={editingEntourage ? `Edit ${editingEntourage.Name}` : "Add entourage member"}
        description={
          editingEntourage
            ? [editingEntourage.RoleCategory, editingEntourage.RoleTitle].filter(Boolean).join(" · ") || "No role set"
            : "Only the name is required."
        }
        icon={editingEntourage ? <Edit2 /> : <Crown />}
        busy={isProcessing}
        busyLabel={`${processingAction}...`}
        footerClassName={editingEntourage ? "grid-cols-[2.5rem_1fr_1fr] sm:[&>*:first-child]:mr-auto" : undefined}
        footer={
          <>
            {editingEntourage && (
              <button
                type="button"
                onClick={() => setPendingEntourageDelete(editingEntourage)}
                disabled={isProcessing}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                aria-label={`Delete ${editingEntourage.Name}`}
                title="Delete member"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={closeEntourageModal} className={modalCancelClass} disabled={isProcessing}>
              Cancel
            </button>
            <button
              type="submit"
              form="entourage-form"
              className={modalPrimaryClass}
              disabled={isProcessing || !entourageDirty || !entourageFormData.Name.trim()}
            >
              {editingEntourage ? (entourageDirty ? "Save changes" : "No changes") : "Add member"}
            </button>
          </>
        }
      >
        <form
          id="entourage-form"
          className="space-y-2.5"
          onSubmit={(e) => {
            e.preventDefault()
            if (editingEntourage) handleUpdateEntourage()
            else handleAddEntourage()
          }}
        >
          {error && <ModalError message={error} />}
          <div>
            <label htmlFor="ent-name" className={fieldLabelClass}>
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              id="ent-name"
              type="text"
              required
              autoComplete="off"
              value={entourageFormData.Name}
              onChange={(e) => setEntourageFormData({ ...entourageFormData, Name: e.target.value })}
              className={fieldInputClass}
              placeholder="e.g. Maria Santos"
            />
          </div>

          <div>
            <label htmlFor="ent-category" className={fieldLabelClass}>Role</label>
            <input
              id="ent-category"
              type="text"
              list="ent-category-options"
              value={entourageFormData.RoleCategory}
              onChange={(e) => setEntourageFormData({ ...entourageFormData, RoleCategory: e.target.value })}
              className={fieldInputClass}
              placeholder="e.g. Bridesmaid"
            />
            <datalist id="ent-category-options">
              {roleCategoryOptions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            {roleCategoryOptions.length > 0 && (
              <div className="-mx-4 mt-1.5 flex gap-1 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                {roleCategoryOptions.map((c) => {
                  const active = entourageFormData.RoleCategory === c
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEntourageFormData({ ...entourageFormData, RoleCategory: c })}
                      className={`h-7 shrink-0 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                        active ? "border-[#A67C52] bg-[#A67C52] text-white" : "border-[#E5E7EB] bg-white text-[#6B7280]"
                      }`}
                    >
                      {c}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="ent-title" className={fieldLabelClass}>
                Title <span className="font-normal text-[#9CA3AF]">(optional)</span>
              </label>
              <input
                id="ent-title"
                type="text"
                value={entourageFormData.RoleTitle}
                onChange={(e) => setEntourageFormData({ ...entourageFormData, RoleTitle: e.target.value })}
                className={fieldInputClass}
                placeholder="e.g. Maid of Honor"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="ent-email" className={fieldLabelClass}>
                Email <span className="font-normal text-[#9CA3AF]">(optional)</span>
              </label>
              <input
                id="ent-email"
                type="email"
                inputMode="email"
                autoComplete="off"
                value={entourageFormData.Email}
                onChange={(e) => setEntourageFormData({ ...entourageFormData, Email: e.target.value })}
                className={fieldInputClass}
                placeholder="name@example.com"
              />
            </div>
          </div>
        </form>
      </DashboardModal>

      {/* ---------- Sponsor add / edit ---------- */}
      <DashboardModal
        open={showSponsorModal || !!editingSponsor}
        onClose={closeSponsorModal}
        title={editingSponsor ? "Edit principal sponsors" : "Add principal sponsors"}
        description={
          editingSponsor
            ? [editingSponsor.MalePrincipalSponsor, editingSponsor.FemalePrincipalSponsor].filter(Boolean).join(" & ")
            : "Add a pair, or fill in just one name."
        }
        icon={editingSponsor ? <Edit2 /> : <UserCheck />}
        busy={isProcessing}
        busyLabel={`${processingAction}...`}
        footerClassName={editingSponsor ? "grid-cols-[2.5rem_1fr_1fr] sm:[&>*:first-child]:mr-auto" : undefined}
        footer={
          <>
            {editingSponsor && (
              <button
                type="button"
                onClick={() => setPendingSponsorDelete(editingSponsor)}
                disabled={isProcessing}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                aria-label="Delete these sponsors"
                title="Delete sponsors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={closeSponsorModal} className={modalCancelClass} disabled={isProcessing}>
              Cancel
            </button>
            <button
              type="submit"
              form="sponsor-form"
              className={modalPrimaryClass}
              disabled={
                isProcessing ||
                !sponsorDirty ||
                (!sponsorFormData.MalePrincipalSponsor.trim() && !sponsorFormData.FemalePrincipalSponsor.trim())
              }
            >
              {editingSponsor ? (sponsorDirty ? "Save changes" : "No changes") : "Add sponsors"}
            </button>
          </>
        }
      >
        <form
          id="sponsor-form"
          className="space-y-2.5"
          onSubmit={(e) => {
            e.preventDefault()
            if (editingSponsor) handleUpdateSponsor()
            else handleAddSponsor()
          }}
        >
          {error && <ModalError message={error} />}
          <div>
            <label htmlFor="sp-male" className={fieldLabelClass}>
              Ninong <span className="font-normal text-[#9CA3AF]">(male sponsor)</span>
            </label>
            <input
              id="sp-male"
              type="text"
              autoComplete="off"
              value={sponsorFormData.MalePrincipalSponsor}
              onChange={(e) => setSponsorFormData({ ...sponsorFormData, MalePrincipalSponsor: e.target.value })}
              className={fieldInputClass}
              placeholder="e.g. Mr. Juan Dela Cruz"
            />
          </div>
          <div>
            <label htmlFor="sp-female" className={fieldLabelClass}>
              Ninang <span className="font-normal text-[#9CA3AF]">(female sponsor)</span>
            </label>
            <input
              id="sp-female"
              type="text"
              autoComplete="off"
              value={sponsorFormData.FemalePrincipalSponsor}
              onChange={(e) => setSponsorFormData({ ...sponsorFormData, FemalePrincipalSponsor: e.target.value })}
              className={fieldInputClass}
              placeholder="e.g. Mrs. Ana Dela Cruz"
            />
          </div>
          <p className="text-[11px] text-[#9CA3AF]">They&apos;ll appear together as one pair on your website.</p>
        </form>
      </DashboardModal>

      {/* ---------- Delete confirmations ---------- */}
      <ConfirmDeleteModal
        open={!!pendingEntourageDelete}
        onCancel={() => setPendingEntourageDelete(null)}
        onConfirm={async () => {
          if (!pendingEntourageDelete) return
          await performDeleteEntourage(pendingEntourageDelete.Name)
          setPendingEntourageDelete(null)
          setShowEntourageModal(false)
          setEditingEntourage(null)
        }}
        busy={isProcessing}
        title="Delete entourage member?"
        confirmLabel="Delete member"
        itemName={pendingEntourageDelete?.Name ?? ""}
        detail={[pendingEntourageDelete?.RoleCategory, pendingEntourageDelete?.RoleTitle].filter(Boolean).join(" · ") || undefined}
        warning="They'll be removed from the entourage on your website."
      />
      <ConfirmDeleteModal
        open={!!pendingSponsorDelete}
        onCancel={() => setPendingSponsorDelete(null)}
        onConfirm={async () => {
          if (!pendingSponsorDelete) return
          await performDeleteSponsor(pendingSponsorDelete)
          setPendingSponsorDelete(null)
          setShowSponsorModal(false)
          setEditingSponsor(null)
        }}
        busy={isProcessing}
        title="Delete these sponsors?"
        confirmLabel="Delete pair"
        itemName={[pendingSponsorDelete?.MalePrincipalSponsor, pendingSponsorDelete?.FemalePrincipalSponsor].filter(Boolean).join(" & ")}
        detail="Principal sponsors"
        warning="Both names in this pair will be removed from your website."
      />

      {/* Delete in progress (from the list) */}
      {isProcessing && !(showEntourageModal || editingEntourage || showSponsorModal || editingSponsor || pendingEntourageDelete || pendingSponsorDelete) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6">
          <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-4 shadow-2xl">
            <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-[#E5E7EB] border-t-[#8B6F47]" />
            <p className="text-sm font-semibold text-[#111827]">{processingAction}...</p>
          </div>
        </div>
      )}
    </div>
  )
}
