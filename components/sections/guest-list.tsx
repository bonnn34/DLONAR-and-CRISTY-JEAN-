"use client"

import { useState, useEffect, useRef, type CSSProperties } from "react"
import { nameCase } from "@/lib/name-case"
import { createPortal } from "react-dom"
import {
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Mail,
  MessageSquare,
  RefreshCw,
  X,
  Heart,
  Phone,
  UserPlus,
  Users,
} from "lucide-react"
import { cinzel } from "@/lib/fonts"
import localFont from "next/font/local"
import { useSiteConfig } from "@/hooks/use-site-config"
import { modalTitleSize, sectionType, welcomeTitleSize } from "@/lib/section-typography"
import { normalizeRsvp } from "@/lib/rsvp-content"


const theSeasons = localFont({
  src: "../../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

const aboveTheBeyond = localFont({
  src: "../../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

const OUTSIDE_TEXT = "var(--color-on-silk, #FFFFFF)"
const OUTSIDE_TEXT_MUTED = "color-mix(in srgb, var(--color-on-silk, #FFFFFF) 88%, transparent)"
const OUTSIDE_TITLE_SHADOW = "0 2px 6px rgba(0,0,0,0.28), 0 0 18px rgba(0,0,0,0.12)"

const palette = {
  body: "var(--color-welcome-text)",
  heading: "var(--color-welcome-navy)",
  label: "var(--color-welcome-heading)",
  accent: "var(--color-welcome-green)",
} as const

const modalCardStyle = {
  background: "var(--color-welcome-bg)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  borderWidth: "1px",
  borderStyle: "solid" as const,
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

const innerSurfaceStyle = {
  background: "var(--color-welcome-bg-soft)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 10%, transparent)",
} as const

const modalInputClass = `w-full rounded-lg border bg-white placeholder:text-[#a1a1aa] px-2.5 py-1.5 font-goudy-italic ${sectionType.text} transition-all duration-300 focus:ring-2 focus:ring-[color-mix(in_srgb,var(--color-welcome-green)_25%,transparent)] sm:px-3 sm:py-2`

/** Compact RSVP input — 16px on phones so iOS doesn't zoom on focus */
const rsvpInputClass =
  "box-border block h-10 w-full min-w-0 rounded-lg border bg-white px-3 font-goudy-italic placeholder:text-[#a1a1aa] text-[16px] sm:text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--color-welcome-green)_25%,transparent)]"

const modalInputStyle = {
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  color: palette.heading,
} as const

const modalLabelClass = `font-goudy-italic mb-1.5 flex flex-wrap items-center gap-1.5 ${sectionType.text} font-semibold sm:mb-2 sm:gap-2`

const dividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent), transparent)",
} as const

interface ApiGuest {
  id: string | number
  name: string
  role: string
  email: string
  contact: string
  message: string
  allowedGuests: number
  companions: Array<{ name: string; relationship: string }>
  tableNumber: string
  isVip: boolean
  status: string
  addedBy: string
  createdAt: string
  updatedAt: string
}

interface Guest {
  id: string | number
  Name: string
  Email: string
  Phone: string
  RSVP: string
  Guest: string
  Message: string
  Status: string
  AllowedGuests: number
  TableNumber: string
  Companions?: Array<{ name: string; relationship: string }>
}

function tableAssignment(tableNumber: string) {
  if (!tableNumber) return "Table assignment pending"
  return /^table\b/i.test(tableNumber) ? tableNumber : `Table ${tableNumber}`
}


export function GuestList() {
  const siteConfig = useSiteConfig()
  // Text and behaviour from dashboard → Page Content → RSVP
  const t = normalizeRsvp(siteConfig.rsvp)
  const isOpenMode = t.mode === "open"
  const [guests, setGuests] = useState<Guest[]>([])
  const [filteredGuests, setFilteredGuests] = useState<Guest[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [hasResponded, setHasResponded] = useState(false)
  const [showRequestModal, setShowRequestModal] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    Phone: "",
    RSVP: "",
    Guest: "1",
    Message: "",
    Status: "pending",
  })

  // Companion state
  const [companions, setCompanions] = useState<Array<{ name: string; relationship: string }>>([])
  const coupleNames = `${siteConfig.couple.brideNickname || siteConfig.couple.bride} & ${siteConfig.couple.groomNickname || siteConfig.couple.groom}`
  const reservedSeats = selectedGuest?.AllowedGuests || 1
  /** Open-mode guests aren't on the list yet: no saved seats, they choose how many are coming */
  const isNewGuest = !!selectedGuest && selectedGuest.id === ""

  // How many of the reserved seats will actually be used (including the main guest)
  const [attendingCount, setAttendingCount] = useState(1)
  // Review step before the RSVP is saved
  const [reviewing, setReviewing] = useState(false)

  // Request form state
  const [requestFormData, setRequestFormData] = useState({
    Name: "",
    Email: "",
    Phone: "",
    Guest: "1",
    Message: "",
  })

  const searchRef = useRef<HTMLDivElement>(null)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Keep one companion slot per extra attending guest (attendingCount - 1)
  useEffect(() => {
    if (selectedGuest && formData.RSVP === "Yes") {
      const companionCount = Math.max(0, attendingCount - 1)
      setCompanions((prev) => {
        const base = prev.length > 0 ? prev : selectedGuest.Companions ?? []
        const next = base.slice(0, companionCount).map((c) => ({ ...c }))
        while (next.length < companionCount) next.push({ name: "", relationship: "" })
        return next
      })
    } else {
      setCompanions([])
    }
  }, [selectedGuest, formData.RSVP, attendingCount])

  // Lock page scroll behind the RSVP / request modals
  useEffect(() => {
    if (!showModal && !showRequestModal && !success) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [showModal, showRequestModal, success])

  // Fetch all guests on component mount
  useEffect(() => {
    fetchGuests()
  }, [])

  // Filter guests based on search query with real-time auto-suggestion
  // Shows suggestions for ANY letter typed (even just 1 character)
  // Matches names that START with OR CONTAIN the typed letters (case-insensitive)
  // Results automatically narrow down as more letters are typed
  useEffect(() => {
    // Don't show suggestions if search is empty
    if (!searchQuery.trim()) {
      setFilteredGuests([])
      setIsSearching(false)
      return
    }

    // Convert search query to lowercase for case-insensitive matching
    const query = searchQuery.toLowerCase().trim()
    
    // Filter guests where name contains the search query anywhere in the name
    // This includes both:
    // - Names that START with the query (e.g., "Ro" matches "Rolando")
    // - Names that CONTAIN the query (e.g., "ro" matches "Aaron")
    const filtered = guests.filter((guest) => {
      // Safety check: ensure guest.Name exists and is not empty
      if (!guest.Name || guest.Name.trim() === "") {
        return false
      }
      
      const guestName = guest.Name.toLowerCase()
      return guestName.includes(query)
    })

    // Sort results to prioritize names that START with the query
    // This provides a better user experience
    const sorted = filtered.sort((a, b) => {
      const aName = a.Name.toLowerCase()
      const bName = b.Name.toLowerCase()
      const aStarts = aName.startsWith(query)
      const bStarts = bName.startsWith(query)
      
      // If one starts with query and other doesn't, prioritize the one that starts
      if (aStarts && !bStarts) return -1
      if (!aStarts && bStarts) return 1
      
      // Otherwise maintain alphabetical order
      return aName.localeCompare(bName)
    })

    setFilteredGuests(sorted)
    setIsSearching(sorted.length > 0)
  }, [searchQuery, guests])

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearching(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const fetchGuests = async () => {
    setIsLoading(true)
    try {
      // Fetch from local API route which connects to Google Sheets
      const response = await fetch("/api/guests")
      
      if (!response.ok) {
        throw new Error("Failed to fetch guests")
      }
      const data: ApiGuest[] = await response.json()
      
      // Map API response to expected Guest format
      const mappedGuests: Guest[] = data
        .filter((guest) => guest.name && guest.name.trim() !== "") // Filter out guests without names
        .map((guest) => ({
          id: guest.id,
          Name: guest.name,
          // Sheets may return phone numbers as numbers — keep them as text
          Email: guest.email == null ? "" : String(guest.email),
          Phone: guest.contact == null ? "" : String(guest.contact),
          RSVP: guest.status === "confirmed" ? "Yes" : guest.status === "declined" ? "No" : "",
          Guest: guest.allowedGuests?.toString() || "1",
          Message: guest.message || "",
          Status: guest.status || "pending",
          AllowedGuests: guest.allowedGuests || 1,
          TableNumber: guest.tableNumber == null ? "" : String(guest.tableNumber).trim(),
          Companions: Array.isArray(guest.companions) ? guest.companions : [],
        }))
      
      setGuests(mappedGuests)
    } catch (error) {
      console.error("Error fetching guests:", error)
      setError("Failed to load guest list")
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearchSelect = (guest: Guest) => {
    setSelectedGuest(guest)
    setSearchQuery(guest.Name)
    setIsSearching(false)
    
    // Set form data with existing guest info
    setFormData({
      Name: guest.Name,
      Email: guest.Email && guest.Email !== "Pending" && guest.Email !== "" ? guest.Email : "",
      Phone: guest.Phone || "",
      RSVP: guest.RSVP || "",
      Guest: guest.Guest && guest.Guest !== "" ? guest.Guest : "1",
      Message: guest.Message || "",
      Status: guest.Status || "pending",
    })
    
    // Load existing companions if available
    if (guest.Companions && guest.Companions.length > 0) {
      setCompanions(guest.Companions)
    } else {
      setCompanions([])
    }
    
    // Check if guest has already responded (status is confirmed or declined)
    setHasResponded(!!(guest.Status && (guest.Status === "confirmed" || guest.Status === "declined")))
    
    // Show modal
    setShowModal(true)
  }

  /** Open mode: use the typed name — or the matching guest if they're already on the list */
  const handleOpenRsvp = () => {
    const name = searchQuery.trim().replace(/\s+/g, " ")
    if (name.length < 2) {
      setError("Please enter your full name.")
      setTimeout(() => setError(null), 4000)
      return
    }
    const existing = guests.find((g) => g.Name.trim().toLowerCase() === name.toLowerCase())
    if (existing) return handleSearchSelect(existing)
    handleSearchSelect({
      id: "",
      Name: name,
      Email: "",
      Phone: "",
      RSVP: "",
      Guest: "1",
      Message: "",
      Status: "pending",
      AllowedGuests: t.openMaxGuests,
      TableNumber: "",
      Companions: [],
    })
  }

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmitRSVP = async () => {
    if (!selectedGuest) return

    if (!formData.RSVP) {
      setError("Please select if you can attend")
      setTimeout(() => setError(null), 5000)
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      // Save the number of seats that will actually be used (unused seats are released)
      const guestCount = formData.RSVP === "Yes" ? String(attendingCount) : "0"
      
      // Determine the status based on RSVP
      const status = formData.RSVP === "Yes" ? "confirmed" : formData.RSVP === "No" ? "declined" : "pending"
      
      const response = await fetch("/api/guests", {
        method: isNewGuest ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(isNewGuest ? { addedBy: "Open RSVP" } : { id: String(selectedGuest.id) }),
          name: String(formData.Name),
          email: String(formData.Email || (isNewGuest ? "" : "Pending")),
          contact: String(formData.Phone ?? ""),
          status: status,
          allowedGuests: parseInt(guestCount),
          message: formData.Message,
          companions: formData.RSVP === "Yes" ? companions.slice(0, Math.max(0, attendingCount - 1)) : [],
        }),
      })

      if (!response.ok) {
        const detail = await response.json().catch(() => null)
        throw new Error(detail?.error || `Failed to submit RSVP (${response.status})`)
      }

      // Show success and close modal after delay
      setReviewing(false)
      setSuccess("Thank you for your response!")
      setHasResponded(true)
      
      // Trigger event to refresh Book of Guests
      window.dispatchEvent(new Event("rsvpUpdated"))
      
      // Refresh guest list in the background
      fetchGuests()
    } catch (error) {
      console.error("Error submitting RSVP:", error)
      setError(
        error instanceof Error && error.message && !error.message.startsWith("Failed to submit RSVP")
          ? `Couldn't save your RSVP: ${error.message}`
          : "Failed to submit RSVP. Please try again.",
      )
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  /** First submit opens the review step; second submit saves */
  const handleReviewOrSubmit = () => {
    if (!formData.RSVP) {
      setError("Please let us know if you can make it.")
      return
    }
    if (!reviewing) {
      if (formData.RSVP === "Yes") {
        const missing = companions.slice(0, attendingCount - 1).findIndex((c) => !c.name.trim())
        if (missing !== -1) {
          setError(`Please add guest ${missing + 2}'s name — or choose fewer seats.`)
          return
        }
      }
      setError(null)
      setReviewing(true)
      return
    }
    handleSubmitRSVP()
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedGuest(null)
    setSearchQuery("")
    setFormData({ Name: "", Email: "", Phone: "", RSVP: "", Guest: "1", Message: "", Status: "pending" })
    setCompanions([])
    setAttendingCount(1)
    setReviewing(false)
    setHasResponded(false)
    setError(null)
  }

  const handleSubmitRequest = async () => {
    if (!requestFormData.Name) {
      setError("Name is required")
      setTimeout(() => setError(null), 5000)
      return
    }

    setIsLoading(true)
    setError(null)
    setRequestSuccess(null)

    try {
      // Submit to guest-requests API
      const response = await fetch("/api/guest-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Name: requestFormData.Name,
          Email: requestFormData.Email || "",
          Phone: requestFormData.Phone || "",
          RSVP: "",
          Guest: requestFormData.Guest || "1",
          Message: requestFormData.Message || "",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit request")
      }

      setRequestSuccess("Request submitted! We'll review and get back to you.")
      
      // Close modal and reset after showing success
      setTimeout(() => {
        setShowRequestModal(false)
        setRequestFormData({ Name: "", Email: "", Phone: "", Guest: "1", Message: "" })
        setSearchQuery("")
        setRequestSuccess(null)
      }, 3000)
    } catch (error) {
      console.error("Error submitting request:", error)
      setError("Failed to submit request. Please try again.")
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCloseRequestModal = () => {
    setShowRequestModal(false)
    setRequestFormData({ Name: "", Email: "", Phone: "", Guest: "1", Message: "" })
    setError(null)
    setRequestSuccess(null)
  }

  return (
    <section
      id="guest-list"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-30 bg-transparent py-6 sm:py-10 md:py-12 lg:py-16`}
    >
      {/* Header */}
      <div className="relative z-10 mx-auto mb-4 max-w-5xl px-2 text-center @container/guest-list sm:mb-6 sm:px-3 md:mb-8 md:px-4 lg:mb-10">
        {/* Ornamental divider */}
        <div className="mx-auto mb-5 flex items-center justify-center gap-1.5 sm:mb-6 md:mb-7">
          <span className="h-px w-6 sm:w-10" style={{ background: "linear-gradient(to right, transparent, rgba(255,255,255,0.55), transparent)" }} />
          <span className="h-0.5 w-0.5 rounded-full bg-white/50 sm:h-1 sm:w-1" aria-hidden />
          <span className="h-px w-6 sm:w-10" style={{ background: "linear-gradient(to left, transparent, rgba(255,255,255,0.55), transparent)" }} />
        </div>

        {/* Title block */}
        <div
          className="welcome-title-lockup relative mx-auto mt-2 w-full max-w-full text-center sm:mt-3 md:mt-4"
          style={
            {
              "--title-size": welcomeTitleSize.main,
              "--script-size": welcomeTitleSize.script,
            } as CSSProperties
          }
        >
          <span
            className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em] pb-1 sm:pb-1.5`}
            style={{ fontSize: "var(--title-size)", color: OUTSIDE_TEXT, textShadow: OUTSIDE_TITLE_SHADOW }}
          >
            {t.header.title}
          </span>
          <span
            aria-hidden
            className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
            style={{
              fontSize: "var(--script-size)",
              color: OUTSIDE_TEXT_MUTED,
              textShadow: OUTSIDE_TITLE_SHADOW,
            }}
          >
            {t.header.script}
          </span>
        </div>

        {/* Subtitle block */}
        <div className="mx-auto mt-5 max-w-xl space-y-2 px-2 sm:mt-6 sm:space-y-3">
          {t.header.showIntro && (isOpenMode ? t.header.introOpen : t.header.introSearch) && (
            <p className={`font-goudy-italic ${sectionType.textRelaxed}`} style={{ color: OUTSIDE_TEXT_MUTED }}>
              {isOpenMode ? t.header.introOpen : t.header.introSearch}
            </p>
          )}
          {t.header.showIntro && t.header.note && (
            <p className={`font-goudy-italic ${sectionType.textRelaxed}`} style={{ color: OUTSIDE_TEXT_MUTED }}>
              {t.header.note}
            </p>
          )}
          {t.header.showDeadline && siteConfig.details.rsvp.deadline && (
            <p className={`${cinzel.className} ${sectionType.text} font-semibold tracking-wide`} style={{ color: OUTSIDE_TEXT }}>
              {t.header.deadlineLabel} {siteConfig.details.rsvp.deadline}
            </p>
          )}
          {t.header.showCoordinator && siteConfig.details.rsvp.coordinator && (
            <p className={`${cinzel.className} ${sectionType.text} font-semibold tracking-wide`} style={{ color: OUTSIDE_TEXT }}>
              Coordinator: {siteConfig.details.rsvp.coordinator}
              {siteConfig.details.rsvp.phone ? ` · ${siteConfig.details.rsvp.phone}` : ""}
            </p>
          )}
        </div>

        {/* Divider below header */}
        <div className="mt-4 flex items-center justify-center sm:mt-5">
          <span className="h-px w-16 sm:w-24 md:w-32 bg-white/50" />
        </div>
      </div>

      {/* Search Section */}
      <div className="relative z-10 max-w-2xl mx-auto px-2 sm:px-4 md:px-6 overflow-visible">
        {/* Card with elegant border */}
        <div
          className="relative overflow-visible rounded-lg border backdrop-blur-xl sm:rounded-xl md:rounded-2xl"
          style={{
            background: "var(--color-welcome-bg)",
            borderColor: "color-mix(in srgb, var(--color-motif-deep) 18%, transparent)",
            boxShadow: "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
          }}
        >
          {/* Card content */}
          <div className="relative p-2.5 sm:p-4 md:p-5 lg:p-6 overflow-visible">
            <div className="relative z-10 space-y-3 sm:space-y-4 overflow-visible">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="bg-motif-deep p-1.5 sm:p-2 rounded-lg shadow-md">
                  <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-white" />
                </div>
                <div>
                  <label className={`block ${sectionType.text} font-semibold font-sans mb-0.5 sm:mb-1`} style={{ color: "var(--color-welcome-navy)" }}>
                    {isOpenMode ? t.open.label : t.search.label}
                  </label>
                  <p className={`${sectionType.label} font-sans`} style={{ color: "var(--color-welcome-text)" }}>
                    {isOpenMode ? t.open.hint : t.search.hint}
                  </p>
                </div>
              </div>
              <div ref={searchRef} className="relative z-[100]">
                <form
                  className={isOpenMode ? "flex flex-col gap-2 sm:flex-row" : "relative"}
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (isOpenMode) handleOpenRsvp()
                  }}
                >
                <div className="relative min-w-0 flex-1">
                  {isOpenMode ? (
                    <User className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-motif-deep/70 pointer-events-none" />
                  ) : (
                  <Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-motif-deep/70 pointer-events-none transition-colors duration-200" />
                  )}
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoComplete={isOpenMode ? "name" : "off"}
                    placeholder={isOpenMode ? t.open.placeholder : t.search.placeholder}
                    className="w-full pl-8 sm:pl-10 pr-2.5 sm:pr-3 py-2 sm:py-2.5 md:py-3 border-2 border-motif-deep/60 focus:border-motif-deep rounded-lg text-xs sm:text-sm font-sans text-motif-deep placeholder:text-[#a1a1aa] transition-all duration-300 hover:border-motif-deep/70 focus:ring-2 focus:ring-motif-deep/20 bg-white shadow-sm focus:shadow-md"
                  />
                </div>
                {isOpenMode && (
                  <button
                    type="submit"
                    className={`${cinzel.className} inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-5 py-2 sm:py-2.5 md:py-3 ${sectionType.label} font-semibold uppercase tracking-[0.16em] text-white shadow-md transition-all hover:shadow-lg active:scale-[0.98]`}
                    style={{ backgroundColor: "var(--color-welcome-green)" }}
                  >
                    <Heart className="h-3.5 w-3.5" /> {t.open.button}
                  </button>
                )}
                </form>
                {isOpenMode && error && !showModal && (
                  <p className={`mt-2 ${sectionType.label} font-semibold text-red-600`} role="alert">{error}</p>
                )}
                {/* Autocomplete dropdown */}
                {!isOpenMode && isSearching && filteredGuests.length > 0 && (
                  <div 
                    className="absolute z-[9999] w-full mt-1 sm:mt-1.5 md:mt-2 bg-white/95 backdrop-blur-lg border border-motif-deep/70 rounded-lg sm:rounded-xl shadow-xl overflow-hidden" 
                    style={{ 
                      position: 'absolute', 
                      top: '100%',
                      left: 0,
                      right: 0
                    }}
                  >
                    {filteredGuests.map((guest, index) => (
                      <button
                        key={guest.id ?? index}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSearchSelect(guest)}
                        className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 text-left hover:bg-motif-cream/40 active:bg-motif-deep/40 transition-all duration-200 flex items-center gap-2 sm:gap-3 border-b border-motif-deep/40 last:border-b-0 group"
                      >
                        <div className="relative flex-shrink-0">
                          <div className="bg-motif-deep p-1 sm:p-1.5 rounded-full shadow-sm group-hover:shadow-md transition-all duration-300">
                            <User className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-xs sm:text-sm text-motif-deep group-hover:text-motif-deep transition-colors duration-200 truncate">
                            {guest.Name}
                          </div>
                          {guest.RSVP !== "No" && (
                            <div className="mt-0.5 break-words text-xs font-medium sm:text-sm" style={{ color: palette.heading }}>
                              {tableAssignment(guest.TableNumber)}
                            </div>
                          )}
                          {guest.Email && guest.Email !== "Pending" && (
                            <div className={`${sectionType.label} text-motif-medium/80 truncate mt-0.5`}>
                              {guest.Email}
                            </div>
                          )}
                        </div>
                        <div className="text-motif-medium/70 group-hover:text-motif-deep group-hover:translate-x-1 transition-all duration-200 flex-shrink-0">
                          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {!isOpenMode && t.search.allowRequests && searchQuery && filteredGuests.length === 0 && (
                  <div 
                    className="absolute z-[9999] w-full mt-1.5 sm:mt-2 bg-white/95 backdrop-blur-lg border-2 border-motif-deep/80 rounded-lg shadow-xl overflow-hidden" 
                    style={{ 
                      position: 'absolute', 
                      top: '100%',
                      left: 0,
                      right: 0
                    }}
                  >
                    <div className="p-2.5 sm:p-3 md:p-4">
                      <div className="flex items-start gap-2 sm:gap-3 mb-2 sm:mb-3">
                        <div className="bg-motif-deep p-1.5 sm:p-2 rounded-lg flex-shrink-0 shadow-sm">
                          <UserPlus className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-xs sm:text-sm text-motif-deep mb-1">{t.search.notFoundTitle}</h4>
                          <p className={`${sectionType.label} text-motif-deep leading-relaxed`}>
                            {t.search.notFoundText}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setRequestFormData({ ...requestFormData, Name: searchQuery })
                          setShowRequestModal(true)
                        }}
                        className={`w-full !bg-motif-deep hover:!bg-motif-deep/90 text-white py-2 sm:py-2.5 rounded-lg ${sectionType.text} font-semibold shadow-md transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center`}
                      >
                        <UserPlus className="h-3 w-3 mr-1.5 sm:mr-2 inline" />
                        {t.search.requestButton}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RSVP Modal — portaled to escape motion/filter stacking context.
          Centered card with pinned header + submit button; only the middle scrolls (vertically). */}
      {isMounted && showModal && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 animate-in fade-in duration-200 sm:p-4"
          onClick={hasResponded ? undefined : handleCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`RSVP for ${selectedGuest?.Name ?? "guest"}`}
            className="relative flex max-h-[min(86dvh,40rem)] w-full max-w-[26rem] flex-col overflow-hidden rounded-2xl animate-in zoom-in-95 fade-in duration-200"
            style={modalCardStyle}
            onClick={(e) => e.stopPropagation()}
          >
            {hasResponded ? (
              /* ---------- Already responded: one compact card ---------- */
              <div className="relative px-5 pb-4 pt-5 text-center sm:px-6" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
                <div
                  className="mx-auto flex h-10 w-10 items-center justify-center rounded-full shadow-sm"
                  style={{ backgroundColor: selectedGuest?.RSVP === "No" ? "#dc2626" : palette.accent }}
                >
                  {selectedGuest?.RSVP === "No" ? (
                    <Heart className="h-5 w-5 text-white" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-white" />
                  )}
                </div>

                <p className={`${theSeasons.className} mt-2.5 text-[0.8125rem] uppercase tracking-[0.16em]`} style={{ color: palette.heading }}>
                  Thank you
                </p>
                <p
                  className={`${aboveTheBeyond.className} mx-auto max-w-full break-words text-balance py-0.5 text-[1.6rem] leading-[1.3]`}
                  style={{ color: palette.accent }}
                >
                  {nameCase(selectedGuest?.Name)}
                </p>
                <p className="font-goudy-italic text-[0.8125rem]" style={{ color: palette.body }}>
                  {selectedGuest?.RSVP === "No"
                    ? t.thankYou.declineText
                    : `Your RSVP is in. ${t.thankYou.acceptText}`}
                </p>

                {/* Summary */}
                <div className="mt-3 rounded-xl border px-3 py-2.5 text-left" style={innerSurfaceStyle}>
                  <div className="flex items-center justify-between gap-2">
                    {selectedGuest?.RSVP === "Yes" ? (
                      <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-green-700">
                        <CheckCircle className="h-4 w-4" /> Attending
                      </span>
                    ) : selectedGuest?.RSVP === "No" ? (
                      <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-red-600">
                        <XCircle className="h-4 w-4" /> Not attending
                      </span>
                    ) : (
                      <span className="text-[0.8125rem]" style={{ color: palette.body }}>Response received</span>
                    )}
                    {selectedGuest?.RSVP === "Yes" && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.75rem] font-semibold"
                        style={{ backgroundColor: "color-mix(in srgb, var(--color-welcome-green) 12%, white)", color: palette.heading }}
                      >
                        <Users className="h-3 w-3" style={{ color: palette.accent }} />
                        {reservedSeats} {reservedSeats === 1 ? "seat" : "seats"}
                      </span>
                    )}
                  </div>

                  {selectedGuest?.RSVP === "Yes" && (
                    <dl className="mt-3 border-t pt-3" style={{ borderColor: innerSurfaceStyle.borderColor }}>
                      <dt className="text-[0.8125rem]" style={{ color: palette.body }}>Your table</dt>
                      <dd className="mt-1 break-words text-lg font-semibold leading-snug" style={{ color: palette.heading }}>
                        {tableAssignment(selectedGuest.TableNumber)}
                      </dd>
                    </dl>
                  )}

                  {selectedGuest?.RSVP === "Yes" && (selectedGuest.Companions ?? []).some((c) => c.name?.trim()) && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(selectedGuest.Companions ?? [])
                        .filter((c) => c.name?.trim())
                        .map((c, i) => (
                          <span
                            key={i}
                            className="max-w-full truncate rounded-full border bg-white px-2 py-0.5 text-[0.75rem]"
                            style={{ borderColor: innerSurfaceStyle.borderColor, color: palette.heading }}
                          >
                            {c.name}
                          </span>
                        ))}
                    </div>
                  )}

                  {selectedGuest?.Message && selectedGuest.Message.trim() !== "" && (
                    <p className="mt-2 flex items-start gap-1.5 border-t pt-2 text-[0.75rem]" style={{ color: palette.body, borderColor: innerSurfaceStyle.borderColor }}>
                      <MessageSquare className="mt-0.5 h-3 w-3 shrink-0" style={{ color: palette.accent }} />
                      <span className="min-w-0 break-words">
                        <span className="font-semibold" style={{ color: palette.label }}>Song request:</span> {selectedGuest.Message}
                      </span>
                    </p>
                  )}
                </div>

                <button
                  onClick={handleCloseModal}
                  className={`${cinzel.className} mt-3.5 h-11 w-full rounded-md border text-[0.75rem] font-semibold uppercase tracking-[0.2em] shadow-sm`}
                  style={{
                    backgroundColor: palette.accent,
                    borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
                    color: "var(--color-welcome-bg)",
                  }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
            {/* Header — compact */}
            <div className="relative shrink-0 px-5 pb-3 pt-4 text-center sm:px-6 sm:pt-5">
              {!hasResponded && (
                <button
                  onClick={handleCloseModal}
                  className="absolute right-2 top-2 rounded-full p-1.5 transition-colors hover:bg-black/5 sm:right-3 sm:top-3"
                  style={{ color: palette.heading }}
                  aria-label="Close"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              )}

              <p
                className={`${theSeasons.className} uppercase tracking-[0.14em] text-[0.95rem] leading-none sm:text-lg`}
                style={{ color: palette.heading }}
              >
                {t.form.invited}
              </p>
              {/* Guest name — given room so the script's tall loops aren't clipped */}
              <div className="mx-auto mt-3 mb-3 flex max-w-full flex-col items-center px-6 sm:mt-4 sm:mb-4">
                <span className="flex items-center gap-1.5" aria-hidden>
                  <span className="h-px w-6 sm:w-8" style={dividerLineStyle} />
                  <Heart className="h-2.5 w-2.5" style={{ color: palette.accent }} />
                  <span className="h-px w-6 sm:w-8" style={dividerLineStyle} />
                </span>
                <p
                  className={`${aboveTheBeyond.className} mt-2 max-w-full break-words text-balance py-1 text-center text-[1.75rem] leading-[1.35] sm:text-[2rem]`}
                  style={{ color: palette.accent }}
                >
                  {nameCase(selectedGuest?.Name) || "to our celebration"}
                </p>
              </div>
              {!isNewGuest && (
              <div
                className="mx-auto flex max-w-[20rem] items-center gap-2.5 rounded-xl border px-3 py-2 text-left"
                style={innerSurfaceStyle}
              >
                <div
                  className="flex h-9 min-w-9 shrink-0 flex-col items-center justify-center rounded-lg px-1.5 leading-none text-white"
                  style={{ backgroundColor: palette.accent }}
                  aria-hidden
                >
                  <span className="text-base font-bold">{reservedSeats}</span>
                  <span className="text-[8px] uppercase tracking-wider">{reservedSeats === 1 ? "seat" : "seats"}</span>
                </div>
                <p className="font-goudy-italic text-[0.8125rem] leading-snug" style={{ color: palette.body }}>
                  <span className="font-semibold" style={{ color: palette.heading }}>{coupleNames}</span> saved{" "}
                  <span className="font-semibold" style={{ color: palette.accent }}>
                    {reservedSeats === 1 ? "a seat" : `${reservedSeats} seats`}
                  </span>{" "}
                  {reservedSeats > 1 ? "for you and your loved ones." : "just for you."}
                </p>
              </div>
              )}
              {!isNewGuest && selectedGuest && (
                <p className="mt-2 break-words text-[0.8125rem] font-semibold" style={{ color: palette.heading }}>
                  {tableAssignment(selectedGuest.TableNumber)}
                </p>
              )}
            </div>

            <div className="h-px shrink-0" style={dividerLineStyle} aria-hidden />

              {/* ---------- RSVP form ---------- */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleReviewOrSubmit()
                }}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="rsvp-scroll min-h-0 flex-1 space-y-3.5 overflow-y-auto overflow-x-hidden overscroll-contain px-5 py-3.5 sm:px-6">
                  {reviewing ? (
                    /* ---------- Review step ---------- */
                    <div className="space-y-3">
                      <p className="text-center text-[0.8125rem] font-semibold font-goudy-italic" style={{ color: palette.heading }}>
                        {t.form.reviewTitle}
                      </p>
                      <div className="rounded-lg border px-3 py-2.5" style={innerSurfaceStyle}>
                        {formData.RSVP === "Yes" ? (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-green-700">
                                <CheckCircle className="h-4 w-4" /> Attending
                              </span>
                              <span className="font-goudy-italic text-[0.8125rem]" style={{ color: palette.body }}>
                                <span className="font-semibold" style={{ color: palette.heading }}>{attendingCount}</span>
                                {isNewGuest
                                  ? ` ${attendingCount === 1 ? "guest" : "guests"}`
                                  : ` of ${selectedGuest?.AllowedGuests || 1} ${(selectedGuest?.AllowedGuests || 1) === 1 ? "seat" : "seats"}`}
                              </span>
                            </div>
                            <ol className="mt-2 space-y-1 border-t pt-2" style={{ borderColor: innerSurfaceStyle.borderColor }}>
                              <li className="flex items-center gap-2 text-[0.8125rem]" style={{ color: palette.heading }}>
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ backgroundColor: palette.accent }}>1</span>
                                <span className="min-w-0 truncate font-semibold">{nameCase(selectedGuest?.Name)}</span>
                                <span className="shrink-0 text-[0.75rem]" style={{ color: palette.body }}>(you)</span>
                              </li>
                              {companions.slice(0, attendingCount - 1).map((c, i) => (
                                <li key={i} className="flex items-center gap-2 text-[0.8125rem]" style={{ color: palette.heading }}>
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ backgroundColor: palette.accent }}>{i + 2}</span>
                                  <span className="min-w-0 truncate">{c.name}</span>
                                  {c.relationship && (
                                    <span className="shrink-0 text-[0.75rem]" style={{ color: palette.body }}>({c.relationship})</span>
                                  )}
                                </li>
                              ))}
                            </ol>
                            {!isNewGuest && (selectedGuest?.AllowedGuests || 1) > attendingCount && (
                              <p className="mt-2 rounded-md bg-amber-50 px-2 py-1.5 text-[0.75rem] text-amber-800">
                                We&apos;ll free up the other {(selectedGuest?.AllowedGuests || 1) - attendingCount}{" "}
                                {(selectedGuest?.AllowedGuests || 1) - attendingCount === 1 ? "seat" : "seats"}.
                              </p>
                            )}
                          </>
                        ) : (
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-red-600">
                              <XCircle className="h-4 w-4" /> Not attending
                            </span>
                            <p className="font-goudy-italic mt-1 text-[0.8125rem]" style={{ color: palette.body }}>
                              {isNewGuest
                                ? t.thankYou.declineText
                                : (selectedGuest?.AllowedGuests || 1) > 1
                                  ? `We'll release all ${selectedGuest?.AllowedGuests} seats saved for you.`
                                  : "We'll release the seat saved for you."}
                            </p>
                          </div>
                        )}
                        {(formData.Message || formData.Email || formData.Phone) && (
                          <div className="mt-2 space-y-0.5 border-t pt-2 text-[0.75rem]" style={{ color: palette.body, borderColor: innerSurfaceStyle.borderColor }}>
                            {formData.Message && <p>🎵 {formData.Message}</p>}
                            {formData.Email && <p className="truncate">✉ {formData.Email}</p>}
                            {formData.Phone && <p>☎ {formData.Phone}</p>}
                          </div>
                        )}
                      </div>
                      <p className="text-center text-[0.75rem]" style={{ color: palette.label }}>
                        Once sent, any changes go through {coupleNames}.
                      </p>
                    </div>
                  ) : (
                  <>
                  {/* Attendance */}
                  <div>
                    <p className="mb-1.5 text-[0.8125rem] font-semibold font-goudy-italic" style={{ color: palette.heading }}>
                      {t.form.question}{" "}
                      <span style={{ color: palette.accent }}>*</span>
                    </p>
                    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Can you attend?">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={formData.RSVP === "Yes"}
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, RSVP: "Yes", Guest: "1" }))
                          setAttendingCount(isNewGuest ? 1 : selectedGuest?.AllowedGuests || 1)
                          setError(null)
                        }}
                        className="flex h-11 items-center justify-center gap-1.5 rounded-lg border-2 bg-white transition-all"
                        style={
                          formData.RSVP === "Yes"
                            ? { borderColor: palette.accent, backgroundColor: "color-mix(in srgb, var(--color-welcome-green) 10%, white)" }
                            : { borderColor: innerSurfaceStyle.borderColor }
                        }
                      >
                        <CheckCircle
                          className="h-4 w-4"
                          style={{ color: formData.RSVP === "Yes" ? palette.accent : "var(--color-welcome-text-soft)" }}
                        />
                        <span className="font-goudy-italic text-sm font-semibold" style={{ color: palette.heading }}>
                          {t.form.accept}
                        </span>
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={formData.RSVP === "No"}
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, RSVP: "No" }))
                          setError(null)
                        }}
                        className={`flex h-11 items-center justify-center gap-1.5 rounded-lg border-2 transition-all ${
                          formData.RSVP === "No" ? "border-red-500 bg-red-50" : "bg-white"
                        }`}
                        style={formData.RSVP === "No" ? undefined : { borderColor: innerSurfaceStyle.borderColor }}
                      >
                        <XCircle className={`h-4 w-4 ${formData.RSVP === "No" ? "text-red-600" : "text-gray-400"}`} />
                        <span
                          className={`font-goudy-italic text-sm font-semibold ${formData.RSVP === "No" ? "text-red-600" : ""}`}
                          style={formData.RSVP !== "No" ? { color: palette.heading } : undefined}
                        >
                          {t.form.decline}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* How many seats will be used */}
                  {formData.RSVP === "Yes" && (selectedGuest?.AllowedGuests || 1) > 1 && (
                    <div>
                      <p className="text-[0.8125rem] font-semibold font-goudy-italic" style={{ color: palette.heading }}>
                        {t.form.seatsQuestion}
                      </p>
                      <p className="mb-1.5 text-[0.75rem] leading-snug" style={{ color: palette.body }}>
                        {isNewGuest
                          ? "Count yourself in — how many people are coming, including you?"
                          : `Count yourself in — how many of your ${reservedSeats} seats will you use?`}
                      </p>
                      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Number of guests attending">
                        {Array.from({ length: selectedGuest?.AllowedGuests || 1 }, (_, i) => i + 1).map((n) => {
                          const active = attendingCount === n
                          return (
                            <button
                              key={n}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setAttendingCount(n)}
                              className={`h-9 rounded-full border-2 px-3.5 text-[0.8125rem] font-semibold transition-colors ${active ? "" : "bg-white"}`}
                              style={
                                active
                                  ? { borderColor: palette.accent, backgroundColor: palette.accent, color: "var(--color-welcome-bg)" }
                                  : { borderColor: innerSurfaceStyle.borderColor, color: palette.heading }
                              }
                            >
                              {n === 1 ? "Just me" : n}
                            </button>
                          )
                        })}
                      </div>
                      {!isNewGuest && (
                      <p className="mt-1.5 text-[0.75rem]" style={{ color: palette.label }}>
                        {attendingCount === reservedSeats
                          ? `Wonderful — all ${reservedSeats} seats are yours.`
                          : attendingCount === 1
                            ? `Just you · we'll free up the other ${reservedSeats - 1}.`
                            : `${attendingCount} of ${reservedSeats} seats · we'll free up the other ${reservedSeats - attendingCount}.`}
                      </p>
                      )}
                    </div>
                  )}

                  {/* Companions */}
                  {formData.RSVP === "Yes" && companions.length > 0 && (
                    <div className="rounded-lg border p-3" style={innerSurfaceStyle}>
                      <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold font-goudy-italic" style={{ color: palette.heading }}>
                        <Users className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                        {t.form.companionsTitle}
                      </p>
                      <div className="mt-2 space-y-2">
                        {companions.map((companion, index) => (
                          <div key={index} className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={companion.name}
                              onChange={(e) => {
                                const next = [...companions]
                                next[index] = { ...next[index], name: e.target.value }
                                setCompanions(next)
                              }}
                              placeholder={`Guest ${index + 2} full name`}
                              required
                              aria-label={`Guest ${index + 2} name`}
                              className={rsvpInputClass}
                              style={modalInputStyle}
                            />
                            <input
                              type="text"
                              value={companion.relationship}
                              onChange={(e) => {
                                const next = [...companions]
                                next[index] = { ...next[index], relationship: e.target.value }
                                setCompanions(next)
                              }}
                              placeholder="e.g. Sister"
                              aria-label={`Guest ${index + 2} relationship`}
                              className={rsvpInputClass}
                              style={modalInputStyle}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Optional details */}
                  {(t.form.showSong || t.form.showEmail || t.form.showPhone) && (
                  <div className="space-y-2.5">
                    <p className="text-[0.6875rem] uppercase tracking-[0.16em]" style={{ color: palette.label }}>
                      {t.form.extrasLabel}
                    </p>
                    {t.form.showSong && (
                    <div className="relative">
                      <MessageSquare className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: palette.accent }} />
                      <input
                        type="text"
                        name="Message"
                        value={formData.Message}
                        onChange={handleFormChange}
                        placeholder={t.form.songPlaceholder}
                        aria-label="Song request"
                        className={`${rsvpInputClass} pl-9`}
                        style={modalInputStyle}
                      />
                    </div>
                    )}
                    {(t.form.showEmail || t.form.showPhone) && (
                    <div className={`grid grid-cols-1 gap-2.5 ${t.form.showEmail && t.form.showPhone ? "min-[420px]:grid-cols-2" : ""}`}>
                      {t.form.showEmail && (
                      <div className="relative min-w-0">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: palette.accent }} />
                        <input
                          type="email"
                          inputMode="email"
                          name="Email"
                          value={formData.Email}
                          onChange={handleFormChange}
                          placeholder="Email for updates"
                          aria-label="Email address"
                          autoComplete="email"
                          className={`${rsvpInputClass} pl-9`}
                          style={modalInputStyle}
                        />
                      </div>
                      )}
                      {t.form.showPhone && (
                      <div className="relative min-w-0">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: palette.accent }} />
                        <input
                          type="tel"
                          inputMode="tel"
                          name="Phone"
                          value={formData.Phone}
                          onChange={handleFormChange}
                          placeholder="Phone number"
                          aria-label="Phone number"
                          autoComplete="tel"
                          className={`${rsvpInputClass} pl-9`}
                          style={modalInputStyle}
                        />
                      </div>
                      )}
                    </div>
                    )}
                  </div>
                  )}

                  </>
                  )}

                  {error && !success && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2" role="alert">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                      <span className="text-[0.8125rem] font-semibold text-red-600">{error}</span>
                    </div>
                  )}
                </div>

                {/* Pinned submit */}
                <div
                  className="shrink-0 border-t px-5 pt-3 sm:px-6"
                  style={{ borderColor: innerSurfaceStyle.borderColor, paddingBottom: "max(0.875rem, env(safe-area-inset-bottom))" }}
                >
                  <div className={reviewing ? "grid grid-cols-[auto_1fr] gap-2" : ""}>
                  {reviewing && (
                    <button
                      type="button"
                      onClick={() => setReviewing(false)}
                      disabled={isLoading}
                      className="font-goudy-italic h-11 rounded-md border bg-white px-4 text-sm font-semibold"
                      style={{ borderColor: innerSurfaceStyle.borderColor, color: palette.heading }}
                    >
                      Go back
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading || !formData.RSVP}
                    className={`${cinzel.className} flex h-11 w-full items-center justify-center gap-2 rounded-md border text-[0.75rem] font-semibold uppercase tracking-[0.2em] shadow-sm transition-all disabled:opacity-60`}
                    style={{
                      backgroundColor: palette.accent,
                      borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
                      color: "var(--color-welcome-bg)",
                    }}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" /> Sending...
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4" />{" "}
                        {!formData.RSVP ? "Choose an answer above" : reviewing ? t.form.sendButton : t.form.continueButton}
                      </>
                    )}
                  </button>
                  </div>
                </div>
              </form>
              </>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* RSVP Success — compact, rendered outside RSVP modal to escape transform stacking context */}
      {isMounted && success && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-6 animate-in fade-in duration-200">
          <div
            role="status"
            className="w-full max-w-[19rem] overflow-hidden rounded-2xl text-center animate-in zoom-in-95 duration-200"
            style={modalCardStyle}
          >
            <div
              aria-hidden
              className="h-[3px] w-full"
              style={{ background: "linear-gradient(to right, transparent, var(--color-welcome-green), transparent)" }}
            />
            <div className="px-5 pb-5 pt-5">
              <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full shadow-md" style={{ backgroundColor: palette.accent }}>
                {formData.RSVP === "No" ? (
                  <Heart className="h-5 w-5 text-white" />
                ) : (
                  <CheckCircle className="h-6 w-6 text-white" strokeWidth={2} />
                )}
              </div>

              <h4 className={`${theSeasons.className} text-[0.95rem] uppercase tracking-[0.12em]`} style={{ color: palette.heading }}>
                {formData.RSVP === "No" ? t.thankYou.declineTitle : t.thankYou.acceptTitle}
              </h4>
              <p className="font-goudy-italic mt-1 text-[0.8125rem] leading-snug" style={{ color: palette.body }}>
                {formData.RSVP === "Yes"
                  ? t.thankYou.acceptText
                  : formData.RSVP === "No"
                    ? t.thankYou.declineText
                    : "Thank you for your response!"}
              </p>
              {formData.RSVP === "Yes" && selectedGuest && (
                <p className="mt-3 break-words text-lg font-semibold leading-snug" style={{ color: palette.heading }}>
                  {tableAssignment(selectedGuest.TableNumber)}
                </p>
              )}

              {t.thankYou.showMessageButton && (
              <>
              <p className="font-goudy-italic mt-3 text-[0.75rem] leading-snug" style={{ color: palette.label }}>
                {t.thankYou.messagePrompt}
              </p>

              <a
                href="#messages"
                onClick={() => {
                  setSuccess(null)
                  setShowModal(false)
                  setSearchQuery("")
                  setSelectedGuest(null)
                  setTimeout(() => {
                    const el = document.getElementById("messages")
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
                  }, 100)
                }}
                className={`${cinzel.className} mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-md border text-[0.6875rem] font-semibold uppercase tracking-[0.18em] shadow-sm active:scale-[0.98]`}
                style={{
                  backgroundColor: palette.accent,
                  borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
                  color: "var(--color-welcome-bg)",
                }}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                {t.thankYou.messageButton}
              </a>
              </>
              )}

              <button
                onClick={() => {
                  setSuccess(null)
                  setShowModal(false)
                  setSearchQuery("")
                  setSelectedGuest(null)
                }}
                className="font-goudy-italic mt-2 h-9 w-full text-[0.8125rem]"
                style={{ color: palette.body }}
              >
                {t.thankYou.showMessageButton ? t.thankYou.laterButton : "Close"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

        {/* Request to Join Modal */}
        {isMounted && showRequestModal && createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-1 backdrop-blur-sm animate-in fade-in sm:p-2 md:p-4"
            onClick={handleCloseRequestModal}
          >
            <div
              className="relative mx-1 flex max-h-[95vh] w-full max-w-md flex-col overflow-hidden rounded-xl animate-in zoom-in-95 duration-300 @container/guest-modal sm:mx-2 sm:max-w-lg sm:rounded-2xl md:mx-4"
              style={modalCardStyle}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-5 top-0 h-px sm:inset-x-8"
                style={{
                  background:
                    "linear-gradient(to right, transparent, var(--color-motif-yellow), transparent)",
                }}
              />

              <div className="relative flex-shrink-0 px-4 pb-4 pt-5 text-center sm:px-6 sm:pb-5 sm:pt-6">
                <button
                  onClick={handleCloseRequestModal}
                  className="absolute right-2 top-2 rounded-full p-1 transition-colors hover:bg-black/5 sm:right-3 sm:top-3 sm:p-1.5"
                  style={{ color: palette.heading }}
                  aria-label="Close"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>

                <div className="mx-auto mb-4 flex items-center justify-center gap-1.5 sm:mb-5">
                  <span className="h-px w-6 sm:w-10" style={dividerLineStyle} />
                  <UserPlus className="h-3 w-3 sm:h-3.5 sm:w-3.5" style={{ color: palette.accent }} aria-hidden />
                  <span className="h-px w-6 sm:w-10" style={dividerLineStyle} />
                </div>

                <h3
                  className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
                  style={
                    {
                      "--title-size": modalTitleSize.main,
                      "--script-size": modalTitleSize.script,
                    } as CSSProperties
                  }
                >
                  <span
                    className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] pb-1 sm:pb-1.5`}
                    style={{ fontSize: "var(--title-size)", color: palette.heading }}
                  >
                    {t.request.title}
                  </span>
                  <span
                    aria-hidden
                    className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
                    style={{
                      fontSize: "var(--script-size)",
                      color: palette.accent,
                    }}
                  >
                    {t.request.script}
                  </span>
                </h3>

                <p
                  className={`font-goudy-italic mx-auto mt-4 max-w-md sm:mt-5 ${sectionType.textSnug}`}
                  style={{ color: palette.body }}
                >
                  {requestFormData.Name ? (
                    <>
                      Hi <span style={{ color: palette.heading }}>{requestFormData.Name}</span> — {t.request.intro.charAt(0).toLowerCase() + t.request.intro.slice(1)}
                    </>
                  ) : (
                    <>{t.request.intro}</>
                  )}
                </p>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 sm:px-6 sm:pb-5 md:px-7 md:pb-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleSubmitRequest()
                  }}
                  className="space-y-2.5 sm:space-y-3 md:space-y-4"
                >
                  <div>
                    <label className={modalLabelClass} style={{ color: palette.heading }}>
                      <User className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                      <span>Full Name *</span>
                    </label>
                    <input
                      type="text"
                      name="Name"
                      value={requestFormData.Name}
                      onChange={(e) => setRequestFormData({ ...requestFormData, Name: e.target.value })}
                      required
                      placeholder="Enter your full name"
                      className={modalInputClass}
                      style={modalInputStyle}
                    />
                  </div>

                  <div>
                    <label className={modalLabelClass} style={{ color: palette.heading }}>
                      <Mail className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                      <span>Email Address</span>
                      <span className={`${sectionType.label} font-normal`} style={{ color: palette.body }}>
                        (Optional)
                      </span>
                    </label>
                    <input
                      type="email"
                      name="Email"
                      value={requestFormData.Email}
                      onChange={(e) => setRequestFormData({ ...requestFormData, Email: e.target.value })}
                      placeholder="your.email@example.com"
                      className={modalInputClass}
                      style={modalInputStyle}
                    />
                  </div>

                  <div>
                    <label className={modalLabelClass} style={{ color: palette.heading }}>
                      <Phone className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                      <span>Phone Number</span>
                      <span className={`${sectionType.label} font-normal`} style={{ color: palette.body }}>
                        (Optional)
                      </span>
                    </label>
                    <input
                      type="tel"
                      name="Phone"
                      value={requestFormData.Phone}
                      onChange={(e) => setRequestFormData({ ...requestFormData, Phone: e.target.value })}
                      placeholder="+63 912 345 6789"
                      className={modalInputClass}
                      style={modalInputStyle}
                    />
                  </div>

                  <div>
                    <label className={modalLabelClass} style={{ color: palette.heading }}>
                      <Users className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                      <span>Number of Guests *</span>
                    </label>
                    <input
                      type="number"
                      name="Guest"
                      value={requestFormData.Guest}
                      onChange={(e) => setRequestFormData({ ...requestFormData, Guest: e.target.value })}
                      min="1"
                      required
                      placeholder="How many guests?"
                      className={modalInputClass}
                      style={modalInputStyle}
                    />
                  </div>

                  <div>
                    <label className={modalLabelClass} style={{ color: palette.heading }}>
                      <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                      <span>Message</span>
                      <span className={`${sectionType.label} font-normal`} style={{ color: palette.body }}>
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      name="Message"
                      value={requestFormData.Message}
                      onChange={(e) => setRequestFormData({ ...requestFormData, Message: e.target.value })}
                      placeholder={t.request.messagePlaceholder}
                      rows={3}
                      className={`${modalInputClass} resize-none`}
                      style={modalInputStyle}
                    />
                  </div>

                  <div className="pt-2 sm:pt-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className={`${cinzel.className} flex w-full items-center justify-center gap-1.5 rounded-sm border py-2.5 ${sectionType.label} font-semibold uppercase tracking-[0.2em] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-70 sm:gap-2 sm:py-3`}
                      style={{
                        backgroundColor: palette.accent,
                        borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
                        color: "var(--color-welcome-bg)",
                      }}
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                          <span className="text-xs sm:text-sm">Submitting...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          <span className="text-xs sm:text-sm">{t.request.button}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Enhanced Success Overlay */}
              {requestSuccess && (
                <div className="absolute inset-0 bg-motif-soft/98 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in duration-300 p-2 sm:p-3 md:p-4">
                  <div className="text-center p-3 sm:p-4 md:p-5 lg:p-6 max-w-sm mx-auto">
                    {/* Enhanced Icon Circle */}
                    <div className="relative inline-flex items-center justify-center mb-3 sm:mb-4">
                      {/* Animated rings */}
                      <div className="absolute inset-0 rounded-full border-2 border-motif-deep/20 animate-ping" />
                      <div className="absolute inset-0 rounded-full border-2 border-motif-deep/30" />
                      {/* Icon container */}
                      <div className="relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 bg-white rounded-full flex items-center justify-center shadow-xl">
                        <CheckCircle className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 lg:h-10 lg:w-10 text-white" strokeWidth={2.5} />
                      </div>
                    </div>
                    
                    {/* Title */}
                    <h4 className={`mb-2 font-serif font-bold text-motif-deep sm:mb-3 ${sectionType.subheader}`}>
                      {t.request.sentTitle}
                    </h4>
                    
                    {/* Message */}
                    <div className="space-y-1 sm:space-y-1.5 mb-2 sm:mb-3">
                      <p className={`text-motif-deep/95 font-medium ${sectionType.text}`}>
                        {t.request.sentText}
                      </p>
                      <p className={`text-motif-deep/85 ${sectionType.label}`}>
                        {t.request.sentNote}
                      </p>
                    </div>
                    
                    {/* Subtle closing indicator */}
                    <div className="flex items-center justify-center gap-1 sm:gap-1.5 mt-2 sm:mt-3">
                      <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-motif-deep/60 rounded-full animate-pulse" />
                      <p className={`text-motif-deep/70 ${sectionType.label}`}>
                        This will close automatically
                      </p>
                      <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-motif-deep/60 rounded-full animate-pulse" />
                    </div>
                  </div>
                </div>
              )}

              {/* Error message */}
              {error && !requestSuccess && (
                <div className="px-2 sm:px-2.5 md:px-4 lg:px-6 xl:px-8 pb-2 sm:pb-2.5 md:pb-4 lg:pb-6">
                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-2 sm:p-2.5 md:p-3 lg:p-4">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-red-600 flex-shrink-0" />
                      <span className={`text-red-600 font-semibold ${sectionType.text}`}>{error}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>,
        document.body
      )}

      {/* Floating Status Messages (outside modals) */}
      {success && !showModal && !showRequestModal && !requestSuccess && (
        <div className="fixed top-16 sm:top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-2 sm:mx-4">
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-2 sm:p-3 md:p-4 shadow-lg animate-in slide-in-from-top">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-green-600" />
              <span className={`text-green-600 font-semibold ${sectionType.text}`}>{success}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
