"use client"

import { useState, useEffect, useRef } from "react"
import { AnimatePresence, motion } from "motion/react"
import { nameCase } from "@/lib/name-case"
import { RefreshCw } from "lucide-react"
import localFont from "next/font/local"
import { Cinzel } from "next/font/google"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useCornerDecorations } from "@/hooks/use-corner-decorations"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
})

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

const CORNER_DECO_CLASS =
  "block h-auto w-auto max-w-[120px] sm:max-w-[180px] md:max-w-[260px] lg:max-w-[320px] xl:max-w-[380px]"

const palette = {
  body: "var(--color-welcome-text)",
  heading: "var(--color-welcome-navy)",
  label: "var(--color-welcome-heading)",
  accent: "var(--color-welcome-green)",
} as const

const cardStyle = {
  background: "var(--color-welcome-bg)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  borderWidth: "1px",
  borderStyle: "solid",
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

const ambientGlowStyle = {
  background:
    "linear-gradient(135deg, color-mix(in srgb, var(--color-motif-deep) 18%, transparent) 0%, color-mix(in srgb, var(--color-welcome-green) 12%, transparent) 48%, color-mix(in srgb, var(--color-motif-deep) 10%, transparent) 100%)",
} as const

const dividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent), transparent)",
} as const

const refreshButtonStyle = {
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  backgroundColor: "var(--color-welcome-bg-soft)",
  boxShadow:
    "0 4px 14px color-mix(in srgb, var(--color-motif-deep) 10%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

const chipPrimaryStyle = {
  color: "var(--color-welcome-navy)",
  borderColor: "color-mix(in srgb, var(--color-welcome-green) 30%, transparent)",
  backgroundColor: "color-mix(in srgb, var(--color-welcome-green) 12%, transparent)",
} as const

const chipSecondaryStyle = {
  color: "var(--color-welcome-navy)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 22%, transparent)",
  backgroundColor: "color-mix(in srgb, var(--color-motif-deep) 10%, transparent)",
} as const

const ct = {
  label: sectionType.label,
  body: sectionType.text,
  bodyLg: sectionType.subheader,
  stat: "text-2xl sm:text-3xl md:text-4xl",
  guestName: sectionType.subheader,
  meta: sectionType.label,
} as const

function GuestsCoupleLabel({ groom, bride }: { groom: string; bride: string }) {
  const lineStyle = {
    background:
      "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
  }

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mt-8 sm:mt-10 md:mt-12">
      <span className="h-px w-5 sm:w-7 md:w-9" style={lineStyle} aria-hidden />
      <p
        className={`${cinzel.className} ${sectionType.label} shrink-0 py-0.5 font-semibold uppercase leading-normal tracking-[0.34em] min-[400px]:tracking-[0.38em] sm:tracking-[0.44em]`}
        style={{ color: "var(--color-welcome-navy)" }}
      >
        Celebrating With {groom}
        <span
          className={`${aboveTheBeyond.className} mx-1.5 inline-block normal-case tracking-normal sm:mx-2`}
          style={{
            fontSize: "1.35em",
            color: "var(--color-welcome-green)",
            verticalAlign: "middle",
          }}
          aria-hidden
        >
          &
        </span>
        {bride}
      </p>
      <span
        className="h-px w-5 sm:w-7 md:w-9"
        style={{
          background:
            "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
        }}
        aria-hidden
      />
    </div>
  )
}

function BookOfGuestsTitle() {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": layeredSectionTitleSize.main,
          "--script-size": layeredSectionTitleSize.script,
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em] pb-1 sm:pb-1.5`}
        style={{
          fontSize: "var(--title-size)",
          color: "var(--color-welcome-navy)",
        }}
      >
        Book of Guests
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
        style={{
          fontSize: "var(--script-size)",
          color: "var(--color-welcome-green)",
        }}
      >
        celebrating with us
      </span>
      <span className="sr-only">celebrating with us</span>
    </h2>
  )
}

interface Guest {
  id: string | number
  name: string
  role: string
  email?: string
  contact?: string
  message?: string
  allowedGuests: number
  companions: { name: string; relationship: string }[]
  tableNumber: string
  isVip: boolean
  status: 'pending' | 'confirmed' | 'declined' | 'request'
  addedBy?: string
  createdAt?: string
  updatedAt?: string
}

const CARDS_PER_VIEW = 4
const ROTATE_MS = 6000
const EASE = [0.22, 1, 0.36, 1] as const

export function BookOfGuests() {
  const siteConfig = useSiteConfig()
  const corners = useCornerDecorations()
  const groomName = siteConfig.couple.groomNickname || siteConfig.couple.groom
  const brideName = siteConfig.couple.brideNickname || siteConfig.couple.bride

  const [totalGuests, setTotalGuests] = useState(0)
  const totalGuestsRef = useRef(0)
  const [rsvpCount, setRsvpCount] = useState(0)
  const [confirmedGuests, setConfirmedGuests] = useState<Guest[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [showIncrease, setShowIncrease] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  // Helper function to get initials from name
  const getInitials = (name: string): string => {
    const words = name.trim().split(/\s+/)
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const formatLastUpdate = (date: Date): string =>
    date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

  const fetchGuests = async (showLoading = false) => {
    if (showLoading) setIsRefreshing(true)
    
    try {
      // Fetch from local API route which connects to Google Sheets
      const response = await fetch("/api/guests", {
        cache: "no-store"
      })

      if (!response.ok) {
        throw new Error("Failed to fetch guest list")
      }

      const data: Guest[] = await response.json()

      // Filter only confirmed/attending guests
      const attendingGuests = data.filter((guest) => guest.status === "confirmed")
      
      // Sort guests: VIPs first, then by updatedAt (most recent first)
      const sortedGuests = attendingGuests.sort((a, b) => {
        // VIPs come first
        if (a.isVip && !b.isVip) return -1
        if (!a.isVip && b.isVip) return 1
        
        // Then sort by most recent update
        const dateA = new Date(a.updatedAt || 0).getTime()
        const dateB = new Date(b.updatedAt || 0).getTime()
        return dateB - dateA
      })
      
      // Calculate total guests by summing allowedGuests for each confirmed guest
      const totalGuestCount = attendingGuests.reduce((sum, guest) => {
        return sum + (guest.allowedGuests || 1)
      }, 0)
      
      // Show increase animation if count went up
      const prevTotal = totalGuestsRef.current
      if (totalGuestCount > prevTotal && prevTotal > 0) {
        setShowIncrease(true)
        setTimeout(() => setShowIncrease(false), 2000)
      }

      totalGuestsRef.current = totalGuestCount
      setTotalGuests(totalGuestCount)
      setRsvpCount(attendingGuests.length)
      setConfirmedGuests(sortedGuests)
      setLastUpdate(new Date())
    } catch (error: any) {
      console.error("Failed to load guests:", error)
    } finally {
      if (showLoading) {
        setTimeout(() => setIsRefreshing(false), 500)
      }
    }
  }

  // Get visible guests (max 4 cards) for carousel
  const getVisibleGuests = () => {
    if (confirmedGuests.length <= CARDS_PER_VIEW) return confirmedGuests
    const visible: Guest[] = []
    for (let i = 0; i < CARDS_PER_VIEW; i++) {
      const index = (currentIndex + i) % confirmedGuests.length
      visible.push(confirmedGuests[index])
    }
    return visible
  }

  useEffect(() => {
    // Initial fetch
    fetchGuests()

    // Set up automatic polling every 30 seconds for real-time updates
    const pollInterval = setInterval(() => {
      if (!document.hidden) fetchGuests()
    }, 30000) // 30 seconds

    // Set up event listener for RSVP updates
    const handleRsvpUpdate = () => {
      // Add a small delay to allow Google Sheets to update
      setTimeout(() => {
        fetchGuests(true)
      }, 2000)
    }

    window.addEventListener("rsvpUpdated", handleRsvpUpdate)

    return () => {
      clearInterval(pollInterval)
      window.removeEventListener("rsvpUpdated", handleRsvpUpdate)
    }
  }, [])

  // Show the next set of guests every few seconds (crossfade, see below)
  useEffect(() => {
    if (confirmedGuests.length <= CARDS_PER_VIEW) return
    const interval = setInterval(() => {
      if (document.hidden) return
      setCurrentIndex((prev) => {
        const next = prev + CARDS_PER_VIEW
        return next >= confirmedGuests.length ? 0 : next
      })
    }, ROTATE_MS)
    return () => clearInterval(interval)
  }, [confirmedGuests.length])

  return (
    <div
      id="guests"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative isolate z-10 overflow-hidden pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14`}
      style={{ background: "var(--color-welcome-bg)" }}
    >
      {/* Corner decorations */}
      <div className="pointer-events-none absolute left-0 top-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topLeft && <img
            loading="lazy"
            decoding="async"
          src={corners.topLeft}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.topRight && <img
            loading="lazy"
            decoding="async"
          src={corners.topRight}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomLeft && <img
            loading="lazy"
            decoding="async"
          src={corners.bottomLeft}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>
      <div className="pointer-events-none absolute bottom-0 right-0 z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {corners.bottomRight && <img
            loading="lazy"
            decoding="async"
          src={corners.bottomRight}
          alt=""
          className={CORNER_DECO_CLASS}
        />}
      </div>

      {/* Section Header */}
      <div className="relative z-20 mx-auto mb-6 max-w-5xl px-6 text-center @container/book-of-guests sm:mb-8 sm:px-10 md:mb-10 md:px-12">
        <GuestsCoupleLabel groom={groomName} bride={brideName} />
        <div className="mt-6 mb-4 sm:mt-8 sm:mb-5 md:mt-10 md:mb-6">
          <BookOfGuestsTitle />
        </div>
        <p
          className={`font-goudy-italic mx-auto max-w-2xl px-2 ${sectionType.textRelaxed}`}
          style={{ color: "var(--color-welcome-text)" }}
        >
          Meet the cherished souls joining us in celebration — your presence makes our day truly
          special.
        </p>
        <div className="flex items-center justify-center pt-3 sm:pt-4">
          <span className="h-px w-16 sm:w-24 md:w-32" style={dividerLineStyle} />
        </div>
      </div>

      {/* Guests content */}
      <div className="relative z-20 my-6 sm:my-8 md:my-10 mb-12 sm:mb-16 md:mb-20 px-6 sm:px-10 md:px-12">
        {/* Stats card */}
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <div className="relative max-w-3xl mx-auto z-20">
            <div
              className="pointer-events-none absolute -inset-1 rounded-2xl opacity-50 blur-2xl sm:-inset-2"
              style={ambientGlowStyle}
              aria-hidden
            />
            <div
              className="relative z-20 overflow-hidden rounded-xl border backdrop-blur-xl transition-all duration-300 sm:rounded-2xl"
              style={cardStyle}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/10 to-transparent" aria-hidden />
              <div
                className="pointer-events-none absolute inset-0 rounded-xl sm:rounded-2xl ring-1 ring-inset ring-white/35"
                aria-hidden
              />

              {/* Refresh — corner icon, outside centered content flow */}
              <button
                type="button"
                onClick={() => fetchGuests(true)}
                disabled={isRefreshing}
                className="group absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-45 disabled:hover:scale-100"
                style={refreshButtonStyle}
                title="Refresh guest counts"
                aria-label="Refresh guest counts"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-500 ${isRefreshing ? "animate-spin" : "group-hover:rotate-180"}`}
                  style={{ color: "var(--color-welcome-green)" }}
                  aria-hidden
                />
              </button>

              <div className="relative z-[1] px-6 sm:px-10 md:px-12 py-5 sm:py-6 md:py-8 text-center">
                <p
                  className={`${cinzel.className} ${ct.label} uppercase tracking-[0.2em] font-semibold mb-3 sm:mb-4`}
                  style={{ color: palette.label }}
                >
                  Our Celebration
                </p>

                <div className="flex items-center justify-center gap-3 sm:gap-4 mb-1 sm:mb-2">
                  <span
                    className={`${cinzel.className} ${ct.stat} font-semibold tabular-nums leading-none transition-transform duration-500 ${showIncrease ? "scale-110" : ""}`}
                    style={{ color: palette.accent }}
                  >
                    {totalGuests}
                  </span>
                  <p
                    className={`${cinzel.className} ${ct.bodyLg} font-medium leading-snug text-left max-w-[10rem] sm:max-w-none`}
                    style={{ color: palette.heading }}
                  >
                    {totalGuests === 1 ? "Guest" : "Guests"}
                    <span className="block text-[0.85em] font-normal opacity-90">Celebrating With Us</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-4 sm:mt-5 mb-4 sm:mb-5">
                  <span
                    className={`${cinzel.className} ${ct.meta} px-3 py-1 rounded-full border font-semibold uppercase tracking-[0.12em]`}
                    style={chipPrimaryStyle}
                  >
                    {rsvpCount} {rsvpCount === 1 ? "RSVP" : "RSVPs"}
                  </span>
                  <span
                    className={`${cinzel.className} ${ct.meta} px-3 py-1 rounded-full border font-semibold uppercase tracking-[0.12em]`}
                    style={chipSecondaryStyle}
                  >
                    {confirmedGuests.length} {confirmedGuests.length === 1 ? "Party" : "Parties"}
                  </span>
                </div>

                <div className="mx-auto mb-4 h-px w-12 sm:mb-5 sm:w-16" style={dividerLineStyle} />

                <p className={`font-goudy-italic ${ct.body} mx-auto max-w-md leading-relaxed`} style={{ color: palette.body }}>
                  Thank you for confirming your RSVP — your presence means the world to us.
                </p>

                <p className={`${cinzel.className} ${ct.meta} mt-3 sm:mt-4 uppercase tracking-[0.14em] opacity-70`} style={{ color: palette.body }}>
                  Updated {formatLastUpdate(lastUpdate)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Guest List Display */}
        {confirmedGuests.length > 0 && (
          <div className="relative z-20 max-w-5xl mx-auto">
            <div className="text-center mb-4 sm:mb-6 md:mb-8">
              <p
                className={`${cinzel.className} ${ct.label} uppercase tracking-[0.2em] font-semibold`}
                style={{ color: palette.label }}
              >
                Joining Us
              </p>
              <p className={`font-goudy-italic ${ct.body} mt-1.5`} style={{ color: palette.body }}>
                A glimpse of the wonderful guests celebrating with us
              </p>
            </div>
            {/* Compact cards; each new set crossfades in one after another */}
            <div className="relative min-h-[8rem]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={currentIndex}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3"
                  initial="hidden"
                  animate="shown"
                  exit="gone"
                  variants={{
                    hidden: {},
                    shown: { transition: { staggerChildren: 0.09 } },
                    gone: { transition: { staggerChildren: 0.04 } },
                  }}
                >
                  {getVisibleGuests().map((guest, index) => (
                    <motion.div
                      key={`${guest.id}-${index}`}
                      className="relative overflow-hidden rounded-xl border px-3 py-2.5 backdrop-blur-xl sm:px-3.5 sm:py-3"
                      style={cardStyle}
                      variants={{
                        hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
                        shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE } },
                        gone: { opacity: 0, y: -10, filter: "blur(3px)", transition: { duration: 0.35, ease: [0.4, 0, 1, 1] } },
                      }}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-2 ring-white/80 sm:h-10 sm:w-10"
                          style={{ background: "var(--color-motif-deep)" }}
                        >
                          <span className={`${cinzel.className} text-[0.7rem] font-semibold text-white sm:text-xs`}>{getInitials(guest.name)}</span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3
                              className={`font-goudy-italic truncate text-[0.95rem] font-semibold leading-tight sm:text-base`}
                              style={{ color: palette.heading }}
                              title={nameCase(guest.name)}
                            >
                              {nameCase(guest.name)}
                            </h3>
                            {guest.isVip && (
                              <span
                                className={`${cinzel.className} shrink-0 rounded-full px-1.5 py-px text-[0.55rem] font-bold uppercase tracking-[0.12em] text-white`}
                                style={{ backgroundColor: "var(--color-welcome-green)" }}
                              >
                                VIP
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            {guest.role && (
                              <span className={`${cinzel.className} mr-0.5 text-[0.6rem] font-medium uppercase tracking-wide`} style={{ color: palette.label }}>
                                {guest.role}
                              </span>
                            )}
                            <span
                              className={`${cinzel.className} rounded-full border px-1.5 py-px text-[0.58rem] font-semibold uppercase tracking-[0.08em]`}
                              style={chipPrimaryStyle}
                            >
                              {guest.allowedGuests} {guest.allowedGuests === 1 ? "Guest" : "Guests"}
                            </span>
                            {guest.tableNumber && guest.tableNumber.trim() !== "" && (
                              <span
                                className={`${cinzel.className} rounded-full border px-1.5 py-px text-[0.58rem] font-semibold uppercase tracking-[0.08em]`}
                                style={chipSecondaryStyle}
                              >
                                {guest.tableNumber}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {guest.companions && guest.companions.length > 0 && (
                        <p className="font-goudy-italic mt-1.5 line-clamp-1 pl-[2.875rem] text-[0.8rem] sm:pl-[3.25rem]" style={{ color: palette.body }}>
                          with{" "}
                          {guest.companions
                            .map((c) => nameCase(c.name) + (c.relationship?.trim() ? ` (${c.relationship.trim()})` : ""))
                            .join(", ")}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {confirmedGuests.length > CARDS_PER_VIEW && (
              <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
                {Array.from({ length: Math.ceil(confirmedGuests.length / CARDS_PER_VIEW) }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1 rounded-full transition-all duration-500"
                    style={{
                      width: Math.floor(currentIndex / CARDS_PER_VIEW) === i ? "1.25rem" : "0.35rem",
                      backgroundColor:
                        Math.floor(currentIndex / CARDS_PER_VIEW) === i ? palette.accent : "color-mix(in srgb, var(--color-motif-deep) 30%, transparent)",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {confirmedGuests.length === 0 && !isRefreshing && (
          <div className="relative z-20 max-w-xl mx-auto text-center px-4">
            <div className="rounded-xl border px-6 py-10 backdrop-blur-xl sm:rounded-2xl sm:py-12" style={cardStyle}>
              <p className={`${cinzel.className} ${ct.bodyLg} mb-2 font-semibold`} style={{ color: palette.heading }}>
                Guest list updating
              </p>
              <p className={`font-goudy-italic ${ct.body}`} style={{ color: palette.body }}>
                Confirmed guests will appear here as RSVPs come in.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}