"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  Lock,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  LogOut,
  X,
  ArrowUp,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { DashboardSidebar, DashboardMobileNav, getDashboardNavItems, type DashboardTab } from "@/components/dashboard-sidebar"
import { DashboardOverview } from "@/components/dashboard-overview"
import { ImprovedGuestList, Guest } from "@/components/improved-guest-list"
import { GuestRequests } from "@/components/guest-requests"
import { GuestMessages } from "@/components/guest-messages"
import { type Message } from "@/app/api/messages/route"
import { EntourageSponsors } from "@/components/entourage-sponsors"
import { ProposalDashboard } from "@/components/proposal-dashboard"
import { SectionLayoutManager } from "@/components/section-layout-manager"
import { GuestPhotosManager } from "@/components/guest-photos-manager"
import { SiteContentEditor } from "@/components/site-content/editor"

interface GuestRequest {
  Name: string
  Email: string
  Phone: string
  RSVP: string
  Guest: string
  Message: string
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

export default function DashboardPage() {
  const siteConfig = useSiteConfig()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [guests, setGuests] = useState<Guest[]>([])
  const [filteredGuests, setFilteredGuests] = useState<Guest[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [activeTab, setActiveTabState] = useState<DashboardTab>("dashboard")
  const setActiveTab = (tab: DashboardTab) => {
    setActiveTabState(tab)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  
  // Guest Request state
  const [guestRequests, setGuestRequests] = useState<GuestRequest[]>([])
  const [filteredRequests, setFilteredRequests] = useState<GuestRequest[]>([])

  // Entourage state
  const [entourage, setEntourage] = useState<Entourage[]>([])
  const [filteredEntourage, setFilteredEntourage] = useState<Entourage[]>([])

  // PrincipalSponsor state
  const [principalSponsors, setPrincipalSponsors] = useState<PrincipalSponsor[]>([])
  const [filteredPrincipalSponsors, setFilteredPrincipalSponsors] = useState<PrincipalSponsor[]>([])

  // Guest messages state (from Messages Google Sheet via /api/messages)
  const [messages, setMessages] = useState<Message[]>([])
  const [isMessagesLoading, setIsMessagesLoading] = useState(false)
  const guestFetchVersion = useRef(0)

  // Check if already authenticated
  useEffect(() => {
    const authStatus = sessionStorage.getItem("dashboardAuth")
    if (authStatus === "true") {
      setIsAuthenticated(true)
      fetchGuestRequests()
      fetchEntourage()
      fetchPrincipalSponsors()
      fetchMessages()
    }
  }, [])

  const fetchGuests = useCallback(async (showLoading = true) => {
    const version = ++guestFetchVersion.current
    if (showLoading) setIsLoading(true)
    try {
      const response = await fetch("/api/guests", { cache: "no-store" })
      if (!response.ok) {
        throw new Error("Failed to fetch guests")
      }
      const data = await response.json()
      
      // Handle error response
      if (data.error) {
        throw new Error(data.error)
      }
      if (!Array.isArray(data)) throw new Error("Unexpected guest-list response")
      if (version !== guestFetchVersion.current) return
      
      setGuests(Array.isArray(data) ? data : [])
      setFilteredGuests(Array.isArray(data) ? data : [])
      setError((current) => current === "Failed to load guest list" ? null : current)
    } catch (error) {
      console.error("Error fetching guests:", error)
      if (version === guestFetchVersion.current) setError("Failed to load guest list")
    } finally {
      if (showLoading) setIsLoading(false)
    }
  }, [])

  // RSVPs can arrive in another browser/tab while this dashboard stays open.
  useEffect(() => {
    if (!isAuthenticated || (activeTab !== "dashboard" && activeTab !== "guests")) return
    const refresh = () => {
      if (document.visibilityState !== "hidden") void fetchGuests(false)
    }
    refresh()
    const interval = window.setInterval(refresh, 30_000)
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", refresh)
    window.addEventListener("rsvpUpdated", refresh)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", refresh)
      window.removeEventListener("rsvpUpdated", refresh)
    }
  }, [isAuthenticated, activeTab, fetchGuests])

  const fetchMessages = async () => {
    setIsMessagesLoading(true)
    try {
      const response = await fetch("/api/messages", {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch messages")
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        console.warn("Unexpected messages response; expected an array", data)
        setMessages([])
        return
      }

      const parsed = data
        .filter((m: Message) => m.name || m.message || m.timestamp)
        .reverse()

      setMessages(parsed)
    } catch (error) {
      console.error("Error fetching messages:", error)
    } finally {
      setIsMessagesLoading(false)
    }
  }

  const fetchGuestRequests = async () => {
    setIsLoading(true)
    try {
      // Fetch from guest-requests API with cache busting
      const response = await fetch("/api/guest-requests", {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Failed to fetch guest requests:", errorText)
        throw new Error("Failed to fetch guest requests")
      }
      
      const data = await response.json()
      console.log("Guest requests fetched:", data)
      
      setGuestRequests(Array.isArray(data) ? data : [])
      setFilteredRequests(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error fetching guest requests:", error)
      setError("Failed to load guest requests. Please check your connection.")
      setTimeout(() => setError(null), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchEntourage = async () => {
    try {
      const response = await fetch("/api/entourage")
      if (!response.ok) {
        throw new Error("Failed to fetch entourage")
      }
      const data = await response.json()
      setEntourage(data)
      setFilteredEntourage(data)
    } catch (error) {
      console.error("Error fetching entourage:", error)
    }
  }

  const fetchPrincipalSponsors = async () => {
    try {
      const response = await fetch("/api/principal-sponsor")
      if (!response.ok) {
        throw new Error("Failed to fetch principal sponsors")
      }
      const data = await response.json()
      setPrincipalSponsors(data)
      setFilteredPrincipalSponsors(data)
    } catch (error) {
      console.error("Error fetching principal sponsors:", error)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    let ok = false
    let message = "Incorrect password. Please try again."
    try {
      const res = await fetch("/api/dashboard-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      ok = res.ok
      if (!ok) {
        const data = await res.json().catch(() => ({}))
        if (data?.error) message = data.error
      }
    } catch {
      message = "Couldn't reach the server. Please try again."
    }
    if (ok) {
      setIsAuthenticated(true)
      setError(null)
      sessionStorage.setItem("dashboardAuth", "true")
      fetchGuestRequests()
      fetchEntourage()
      fetchPrincipalSponsors()
      fetchMessages()
    } else {
      setError(message)
      setPassword("")
    }
  }

  const handleLogout = () => {
    guestFetchVersion.current += 1
    fetch("/api/dashboard-auth", { method: "DELETE" }).catch(() => {})
    setIsAuthenticated(false)
    sessionStorage.removeItem("dashboardAuth")
    setPassword("")
    setGuests([])
    setFilteredGuests([])
    setMessages([])
  }

  const handleSyncSpreadsheet = () => {
    fetchGuests()
    fetchGuestRequests()
    fetchEntourage()
    fetchPrincipalSponsors()
    fetchMessages()
  }

  /**
   * Approve a join request: adds the person to the guest list and removes the request.
   * confirmRsvp=true marks them as attending; otherwise they stay Pending and confirm via the RSVP form.
   * Returns true on success so the modal can show the "let them know" step.
   */
  const handleApproveRequest = async (
    request: GuestRequest,
    options: { confirmRsvp: boolean; pax?: number } = { confirmRsvp: request.RSVP === "Yes" },
  ): Promise<boolean> => {
    // Pax: what the couple confirmed in the modal, else the number in the request ("3", "3 guests"...)
    const requestedPax = parseInt(String(request.Guest ?? "").match(/\d+/)?.[0] ?? "", 10)
    const pax = Math.max(1, Math.min(20, options.pax ?? (Number.isFinite(requestedPax) ? requestedPax : 1)))
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      // Add to main guest list
      const addResponse = await fetch("/api/guests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: request.Name,
          role: "Guest",
          email: request.Email || "",
          contact: request.Phone || "",
          message: request.Message || "",
          allowedGuests: pax,
          // one empty slot per extra guest so the guest record matches the pax count
          companions: Array.from({ length: pax - 1 }, () => ({ name: "", relationship: "" })),
          tableNumber: "",
          isVip: false,
          status: options.confirmRsvp ? "confirmed" : "pending",
          addedBy: "Request Approved",
        }),
      })

      if (!addResponse.ok) {
        throw new Error("Failed to add to guest list")
      }

      // Delete from guest requests
      const deleteResponse = await fetch("/api/guest-requests", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ Name: request.Name }),
      })

      if (!deleteResponse.ok) {
        throw new Error("Failed to remove from requests")
      }

      await Promise.all([fetchGuests(), fetchGuestRequests()])
      return true
    } catch (error) {
      console.error("Error approving request:", error)
      setError("Failed to approve request")
      setTimeout(() => setError(null), 3000)
      return false
    } finally {
      setIsLoading(false)
    }
  }
  
  // New handlers for the improved guest list
  const handleAddGuest = async (guestData: Omit<Guest, 'id'>) => {
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      const response = await fetch("/api/guests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(guestData),
      })

      if (!response.ok) {
        throw new Error("Failed to add guest")
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }

      setSuccessMessage(`✓ ${guestData.name} added successfully!`)
      setTimeout(() => setSuccessMessage(null), 3000)
      await fetchGuests()
    } catch (error: any) {
      console.error("Error adding guest:", error)
      setError(`Failed to add guest: ${error.message}`)
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateGuest = async (guest: Guest) => {
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      const response = await fetch("/api/guests", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(guest),
      })

      if (!response.ok) {
        throw new Error("Failed to update guest")
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }

      setSuccessMessage(`✓ ${guest.name} updated successfully!`)
      setTimeout(() => setSuccessMessage(null), 3000)
      await fetchGuests()
    } catch (error: any) {
      console.error("Error updating guest:", error)
      setError(`Failed to update guest: ${error.message}`)
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteGuest = async (id: string) => {
    const guestToDelete = guests.find(g => g.id === id)
    
    if (!confirm(`Are you sure you want to delete ${guestToDelete?.name || 'this guest'}?`)) {
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      const response = await fetch("/api/guests", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      })

      if (!response.ok) {
        throw new Error("Failed to delete guest")
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }

      setSuccessMessage(`✓ Guest deleted successfully!`)
      setTimeout(() => setSuccessMessage(null), 3000)
      await fetchGuests()
    } catch (error: any) {
      console.error("Error deleting guest:", error)
      setError(`Failed to delete guest: ${error.message}`)
      setTimeout(() => setError(null), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const getRSVPStats = () => {
    const attending = guests.filter((g) => g.status === "confirmed").length
    const notAttending = guests.filter((g) => g.status === "declined").length
    const pending = guests.filter((g) => g.status === "pending" || !g.status).length
    // Calculate total guests by summing allowedGuests
    const totalGuests = guests.reduce((sum, guest) => {
      return sum + (guest.allowedGuests || 1)
    }, 0)
    return { attending, notAttending, pending, total: guests.length, totalGuests }
  }

  const stats = getRSVPStats()

  const messageCount = messages.length

  // Login form helpers
  const [showPassword, setShowPassword] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  useEffect(() => {
    if (isAuthenticated) return
    const onKey = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === "function") setCapsLockOn(e.getModifierState("CapsLock"))
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", onKey)
    }
  }, [isAuthenticated])

  // Show a "back to top" shortcut once the user has scrolled down a long list
  const [showBackToTop, setShowBackToTop] = useState(false)
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  const currentTabLabel =
    getDashboardNavItems(guestRequests.length, messageCount).find((t) => t.id === activeTab)?.label ?? "Dashboard"

  // Login Screen
  if (!isAuthenticated) {
    const groom = siteConfig.couple.groomNickname || siteConfig.couple.groom
    const bride = siteConfig.couple.brideNickname || siteConfig.couple.bride
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#FFF8F0] via-[#FBF6EE] to-[#F5F5F0] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm sm:max-w-md">
          <div className="bg-white rounded-2xl px-5 py-7 sm:p-8 shadow-xl border border-[#E5E7EB]">
            {/* Couple header */}
            <div className="text-center mb-7">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#8B6F47] to-[#6B5335] rounded-2xl mb-4 shadow-lg">
                <Lock className="h-7 w-7 text-white" />
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A67C52]">
                Wedding Dashboard
              </p>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl leading-tight text-[#6B4423] break-words">
                {groom} <span className="text-[#A67C52]">&amp;</span> {bride}
              </h1>
              {siteConfig.wedding.date && (
                <p className="mt-2 inline-flex items-center gap-2 text-xs sm:text-sm text-[#6B7280]">
                  <span className="h-px w-6 bg-[#D4B5A0]" aria-hidden />
                  {siteConfig.wedding.date}
                  <span className="h-px w-6 bg-[#D4B5A0]" aria-hidden />
                </p>
              )}
              <p className="mt-4 text-sm text-[#6B7280]">
                Enter your password to manage guests, RSVPs and messages.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <label htmlFor="dashboard-password" className="block text-sm font-medium text-[#374151] mb-2">
                  Password
                </label>
                <div className="relative">
                  <KeyRound
                    className={`pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 ${error ? "text-red-400" : "text-[#A67C52]"}`}
                    aria-hidden
                  />
                  <input
                    id="dashboard-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError(null)
                    }}
                    className={`w-full h-12 pl-11 pr-12 rounded-xl border bg-[#FCFAF7] text-base text-[#111827] placeholder:text-[#9CA3AF] outline-none transition-all focus:bg-white focus:ring-2 ${
                      error
                        ? "border-red-300 focus:ring-red-200"
                        : "border-[#E5E7EB] focus:border-transparent focus:ring-[#A67C52]"
                    }`}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    aria-invalid={!!error}
                    aria-describedby={error ? "dashboard-password-error" : undefined}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#6B4423]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {capsLockOn && !showPassword && (
                  <p className="mt-2 text-xs font-medium text-amber-600">Caps Lock is on</p>
                )}
              </div>

              {error && (
                <div
                  id="dashboard-password-error"
                  role="alert"
                  className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
                >
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={!password}
                className="w-full h-12 bg-gradient-to-r from-[#8B6F47] to-[#6B5335] hover:from-[#6B5335] hover:to-[#8B6F47] text-white rounded-xl text-base font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50"
              >
                Open Dashboard
              </Button>
            </form>
          </div>
          <p className="mt-4 text-center text-xs text-[#9CA3AF]">
            {groom} &amp; {bride} · Wedding Invitation
          </p>
        </div>
      </div>
    )
  }

  // Main Dashboard Layout
  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      {/* Sidebar */}
      <DashboardSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        guestRequestCount={guestRequests.length}
        messageCount={messageCount}
      />

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Top Bar */}
        <div className="bg-white/95 backdrop-blur border-b border-[#E5E7EB] sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8 py-3 lg:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm text-[#6B7280] font-medium truncate">
                <span className="lg:hidden">{currentTabLabel}</span>
                <span className="hidden lg:inline">Welcome back,</span>
              </h2>
              <h1 className="text-base sm:text-lg lg:text-xl font-bold text-[#111827] truncate">
                {siteConfig.couple.groomNickname} & {siteConfig.couple.brideNickname}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Button
                onClick={handleSyncSpreadsheet}
                disabled={isLoading}
                size="sm"
                variant="outline"
                className="h-10 w-10 p-0 sm:h-9 sm:w-auto sm:px-3 border-[#E5E7EB] text-[#6B7280] hover:text-[#6B4423] hover:border-[#A67C52]"
                aria-label="Refresh data"
                title="Refresh data"
              >
                <RefreshCw className={`h-4 w-4 sm:mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh Data</span>
              </Button>
              <Button
                onClick={handleLogout}
                size="sm"
                variant="outline"
                className="h-10 w-10 p-0 sm:h-9 sm:w-auto sm:px-3 border-[#E5E7EB] text-[#6B7280] hover:text-red-600 hover:border-red-300"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Content Area — extra bottom padding on mobile so the tab bar never covers content */}
        <div className="dashboard-content px-3 pt-3 sm:p-6 lg:p-8 pb-28 lg:pb-8">
          {/* Success/Error Messages — pinned so they're visible wherever you've scrolled */}
          {(successMessage || error) && (
            <div className="sticky top-[68px] lg:top-[84px] z-20 mb-4 space-y-2">
              {successMessage && (
                <div className="flex items-start gap-2 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 shadow-sm text-sm sm:text-base">
                  <CheckCircle className="h-5 w-5 flex-shrink-0" />
                  <span className="min-w-0 flex-1">{successMessage}</span>
                  <button onClick={() => setSuccessMessage(null)} className="-m-1 p-1" aria-label="Dismiss">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              {error && (
                <div className="flex items-start gap-2 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 shadow-sm text-sm sm:text-base">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <span className="min-w-0 flex-1">{error}</span>
                  <button onClick={() => setError(null)} className="-m-1 p-1" aria-label="Dismiss">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab Content */}
          {activeTab === "dashboard" && (
            <DashboardOverview
              onNavigate={setActiveTab}
              stats={{
                guestGroups: stats.total,
                confirmedPax: stats.totalGuests,
                pendingRSVP: stats.pending,
                joinRequests: guestRequests.length,
                attending: stats.attending,
                notAttending: stats.notAttending,
                entourage: entourage.length,
                principalSponsors: principalSponsors.length,
              }}
            />
          )}

          {activeTab === "guests" && (
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-[#111827] mb-3 sm:mb-6">Guests</h2>
              <div className="sm:bg-white sm:rounded-xl sm:shadow-sm sm:border sm:border-[#E5E7EB] sm:p-6">
                <ImprovedGuestList
                  guests={filteredGuests}
                  onAddGuest={handleAddGuest}
                  onUpdateGuest={handleUpdateGuest}
                  onDeleteGuest={handleDeleteGuest}
                />
              </div>
            </div>
          )}

          {activeTab === "requests" && (
            <GuestRequests
              requests={filteredRequests}
              onRefresh={fetchGuestRequests}
              onApproveRequest={handleApproveRequest}
              isLoading={isLoading}
            />
          )}

          {activeTab === "messages" && (
            <GuestMessages messages={messages} onRefresh={fetchMessages} isLoading={isMessagesLoading} />
          )}

          {activeTab === "entourage" && (
            <EntourageSponsors
              entourage={filteredEntourage}
              principalSponsors={filteredPrincipalSponsors}
              onRefreshEntourage={fetchEntourage}
              onRefreshSponsors={fetchPrincipalSponsors}
              isLoading={isLoading}
            />
          )}

          {activeTab === "proposals" && <ProposalDashboard />}

          {activeTab === "photos" && <GuestPhotosManager />}

          {activeTab === "content" && <SiteContentEditor />}

          {activeTab === "sections" && <SectionLayoutManager />}
        </div>
      </div>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed right-4 bottom-24 lg:bottom-8 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#6B4423] text-white shadow-lg active:scale-95"
          aria-label="Back to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* Mobile bottom tab bar */}
      <DashboardMobileNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        guestRequestCount={guestRequests.length}
        messageCount={messageCount}
      />
    </div>
  )
}

