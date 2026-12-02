"use client"

import { Suspense, useState, useCallback, useEffect, type ComponentType } from "react"
import { motion } from "motion/react"
import { useSiteConfig, useSiteConfigState } from "@/hooks/use-site-config"
import { normalizeTheme } from "@/lib/theme"
import dynamic from "next/dynamic"
import { Hero as MainHero } from "@/components/sections/hero"
import { Hero as InvitationHero } from "@/components/loader/Hero"
import { LoadingScreen } from "@/components/loader/LoadingScreen"
import { OpeningCard } from "@/components/loader/OpeningCard"
import { SectionBackground } from "@/components/section-background"
import { SectionBoundary, retryImport } from "@/components/section-boundary"
import { OPENING_CARD_MOBILE_MEDIA, normalizeOpeningCard } from "@/lib/intro-content"
import { Navbar } from "@/components/navbar"
import { AppState } from "@/components/types"
import {
  DEFAULT_SECTION_LAYOUT,
  normalizeSectionLayout,
  type PageSectionId,
  type SectionLayoutItem,
} from "@/lib/section-layout"

const Silk = dynamic(() => retryImport(() => import("@/components/silk")), { ssr: false })
// Each section is its own chunk, so the first download stays small (they all sit below the envelope)
const Welcome = dynamic(() => retryImport(() => import("@/components/sections/welcome")).then((m) => ({ default: m.Welcome })))
const Countdown = dynamic(() => retryImport(() => import("@/components/sections/countdown")).then((m) => ({ default: m.Countdown })))
const WeddingTimeline = dynamic(() => retryImport(() => import("@/components/sections/wedding-timeline")).then((m) => ({ default: m.WeddingTimeline })))
const Gallery = dynamic(() => retryImport(() => import("@/components/sections/gallery")).then((m) => ({ default: m.Gallery })))
const Messages = dynamic(() => retryImport(() => import("@/components/sections/messages")).then((m) => ({ default: m.Messages })))
const Details = dynamic(() => retryImport(() => import("@/components/sections/details")).then((m) => ({ default: m.Details })))
const Entourage = dynamic(() => retryImport(() => import("@/components/sections/entourage")).then((m) => ({ default: m.Entourage })))
const BookOfGuests = dynamic(() => retryImport(() => import("@/components/sections/book-of-guests")).then((m) => ({ default: m.BookOfGuests })))
const Registry = dynamic(() => retryImport(() => import("@/components/sections/registry")).then((m) => ({ default: m.Registry })))
const FAQ = dynamic(() => retryImport(() => import("@/components/sections/faq")).then((m) => ({ default: m.FAQ })))
const Accommodation = dynamic(() => retryImport(() => import("@/components/sections/accommodation")).then((m) => ({ default: m.Accommodation })))
const Footer = dynamic(() => retryImport(() => import("@/components/sections/footer")).then((m) => ({ default: m.Footer })))
const LoveStory = dynamic(() => retryImport(() => import("@/components/sections/love-story")).then((m) => ({ default: m.LoveStory })))
const WeddingPlaylist = dynamic(() => retryImport(() => import("@/components/sections/wedding-playlist")).then((m) => ({ default: m.WeddingPlaylist })))
const SnapShare = dynamic(() => retryImport(() => import("@/components/sections/snap-share")).then((m) => ({ default: m.SnapShare })))
const GuestPhotos = dynamic(() => retryImport(() => import("@/components/sections/guest-photos")).then((m) => ({ default: m.GuestPhotos })))
const CoupleVideo = dynamic(() => retryImport(() => import("@/components/sections/couple-video")).then((m) => ({ default: m.CoupleVideo })))
const PreweddingFilm = dynamic(() => retryImport(() => import("@/components/sections/prewedding-film")).then((m) => ({ default: m.PreweddingFilm })))
const GuestList = dynamic(() => retryImport(() => import("@/components/sections/guest-list")).then(mod => ({ default: mod.GuestList })), { ssr: false })

// Sections the dashboard can hide and reorder (loading screen, hero and footer stay fixed).
const SECTION_COMPONENTS: Record<PageSectionId, ComponentType> = {
  welcome: Welcome,
  "couple-video": CoupleVideo,
  "love-story": LoveStory,
  countdown: Countdown,
  gallery: Gallery,
  messages: Messages,
  details: Details,
  "wedding-timeline": WeddingTimeline,
  entourage: Entourage,
  "guest-list": GuestList,
  "book-of-guests": BookOfGuests,
  "wedding-playlist": WeddingPlaylist,
  faq: FAQ,
  accommodation: Accommodation,
  registry: Registry,
  "snap-share": SnapShare,
  "guest-photos": GuestPhotos,
  "prewedding-film": PreweddingFilm,
}

const mainEntryEase = [0.22, 1, 0.36, 1] as const

const detailsShellVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.01 },
  },
}

// Entering from the envelope (timed with its exit in components/loader/Hero.tsx: from ~0.35s a soft-edged circle
// opens slowly from the letter onto the hero): the hero settles from a light zoom, then navbar and sections follow
const silkBackdropVariants = {
  hidden: { opacity: 0, scale: 1.08 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 2, ease: mainEntryEase, delay: 0.4 },
  },
}

const navbarRevealVariants = {
  hidden: { opacity: 0, y: -28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: mainEntryEase, delay: 1.95 },
  },
}

// camera pull-back: starts slightly zoomed in and settles as the paper dissolves
// (scale + opacity only — a full-screen blur is too heavy to animate on phones)
const heroRevealVariants = {
  hidden: { opacity: 0, y: 0, scale: 1.06 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 2.6,
      ease: [0.25, 1, 0.4, 1] as const,
      delay: 0.4,
      opacity: { duration: 0.4, delay: 0.4 },
    },
  },
}

// No filter blur here: this wrapper holds every section, and a lingering
// `filter` on it forces the whole page through an extra paint layer on scroll.
const sectionsRevealVariants = {
  hidden: { opacity: 0, y: 40 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, ease: mainEntryEase, delay: 2.1 },
  },
}

export default function Home() {
  // Skip loading/landing only when returning from /gallery.
  // The flag is set by the "View Full Gallery" button and cleared immediately
  // here so a page refresh always replays the loading screen.
  const [appState, setAppState] = useState<AppState>(() => {
    if (typeof window !== "undefined") {
      const returning = sessionStorage.getItem("returnFromGallery")
      if (returning === "true") {
        sessionStorage.removeItem("returnFromGallery")
        return AppState.DETAILS
      }
    }
    return AppState.LOADING
  })
  const siteConfig = useSiteConfig()
  const silk = normalizeTheme(siteConfig.theme).silk
  const enableDecor = process.env.NEXT_PUBLIC_ENABLE_DECOR !== 'false'
  const [showInvitation, setShowInvitation] = useState(false)
  const [loadingOverlayVisible, setLoadingOverlayVisible] = useState(
    () => appState === AppState.LOADING,
  )
  const [heroEnterFromLoading, setHeroEnterFromLoading] = useState(false)
  const [enteringFromInvite, setEnteringFromInvite] = useState(false)
  const [sectionLayout, setSectionLayout] = useState<SectionLayoutItem[] | null>(null)

  // Layer 1 (optional): the ribbon-tied opening card, above the loading screen
  const openingCard = normalizeOpeningCard(siteConfig.openingCard)
  // null until mounted (server and first client render must match)
  const [isPhone, setIsPhone] = useState<boolean | null>(null)
  useEffect(() => setIsPhone(window.matchMedia(OPENING_CARD_MOBILE_MEDIA).matches), [])
  const [cardTapped, setCardTapped] = useState(false)
  const [cardDone, setCardDone] = useState(false)
  const [loaderReleased, setLoaderReleased] = useState(false)
  // Once tapped it plays to the end, even if the settings change meanwhile
  // the built-in settings show the card; wait for the saved ones before deciding (it may be switched off)
  const { isLoading: configLoading } = useSiteConfigState()
  const cardActive =
    appState === AppState.LOADING &&
    !cardDone &&
    (cardTapped || (!configLoading && openingCard.show && (!openingCard.mobileOnly || isPhone === true)))
  // Saved settings or screen size not known yet, and the card might apply: hold on a plain cover
  const cardPending =
    appState === AppState.LOADING &&
    !cardDone &&
    !cardTapped &&
    (configLoading || isPhone === null) &&
    openingCard.show &&
    (!openingCard.mobileOnly || isPhone !== false)
  const handleCardOpenStart = useCallback(() => {
    setCardTapped(true)
    setLoaderReleased(true)
  }, [])
  const handleCardOpened = useCallback(() => setCardDone(true), [])

  // Section order/visibility set in the dashboard ("Page Sections")
  useEffect(() => {
    let cancelled = false
    fetch("/api/section-layout", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setSectionLayout(normalizeSectionLayout(data?.layout))
      })
      .catch(() => {
        if (!cancelled) setSectionLayout(DEFAULT_SECTION_LAYOUT)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // When returning from /gallery, scroll to the #gallery hash in the URL
  useEffect(() => {
    if (appState !== AppState.DETAILS) return
    const hash = window.location.hash
    if (!hash) return
    // Small delay lets the page paint before scrolling
    const id = setTimeout(() => {
      const el = document.querySelector(hash)
      if (el) el.scrollIntoView({ behavior: "smooth" })
    }, 100)
    return () => clearTimeout(id)
  }, [appState])

  const handleLoadingFadeStart = useCallback(() => {
    setShowInvitation(true)
    setHeroEnterFromLoading(true)
  }, [])

  const handleLoadingComplete = useCallback(() => {
    setAppState(AppState.LANDING)
    setLoadingOverlayVisible(false)
  }, [])

  const handleTransitionStart = useCallback(() => {
    setEnteringFromInvite(true)
    setAppState(AppState.DETAILS)
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  const handleOpenInvitation = useCallback(() => {
    setShowInvitation(false)
    setEnteringFromInvite(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  // The invitation (silk backdrop, hero, sections, footer) is built once the loading screen is done —
  // building it behind the opening card/loader kept phones busy right when the page first loads.
  // Guests are on the envelope by then, so it is ready before they open it.
  const pageReady = appState !== AppState.LOADING
  const detailsVisible = appState === AppState.DETAILS
  const pageScrollLocked = appState !== AppState.DETAILS
  const cinematicEntry = enteringFromInvite && detailsVisible

  return (
      <div className={`invite-page relative min-h-screen bg-cloud text-charcoal selection:bg-birch selection:text-nut font-sans ${pageScrollLocked ? "overflow-hidden" : ""}`}>
        {cardPending && <div className="fixed inset-0 z-[60] bg-[#f9f5ec]" aria-hidden />}
        {cardActive && (
          <OpeningCard
            onOpenStart={handleCardOpenStart}
            onOpened={handleCardOpened}
          />
        )}

        {/* The loader waits behind the card until its doors start to open */}
        {loadingOverlayVisible && !cardPending && (!cardActive || loaderReleased) && (
          <LoadingScreen
            onFadeStart={handleLoadingFadeStart}
            onComplete={handleLoadingComplete}
          />
        )}

        <main className="relative w-full h-full">
          {showInvitation && (
            <InvitationHero
              onOpen={handleOpenInvitation}
              onTransitionStart={handleTransitionStart}
              enterFromLoading={heroEnterFromLoading}
              visible
            />
          )}

          <motion.div
            className={detailsVisible ? "" : "pointer-events-none"}
            initial={false}
            variants={detailsShellVariants}
            animate={detailsVisible ? "show" : "hidden"}
          >


            {enableDecor && pageReady && (
              <motion.div
                className="fixed inset-0 z-0 pointer-events-none"
                variants={silkBackdropVariants}
                initial={false}
                animate={cinematicEntry ? "show" : detailsVisible ? "show" : "hidden"}
                transition={cinematicEntry ? undefined : { duration: 0.01 }}
              >
                <Suspense fallback={<div className="w-full h-full bg-gradient-to-b from-primary/10 to-secondary/5" />}>
                  {silk.enabled ? (
                    <SectionBoundary name="silk">
                      <Silk speed={silk.speed} scale={silk.scale} color={silk.color} noiseIntensity={silk.noise} rotation={silk.rotation} />
                    </SectionBoundary>
                  ) : (
                    <div className="h-full w-full" style={{ background: silk.color }} />
                  )}
                </Suspense>
              </motion.div>
            )}

            <div className="relative z-10">
              {appState === AppState.DETAILS && (
                <motion.div
                  variants={navbarRevealVariants}
                  initial={false}
                  animate={cinematicEntry ? "show" : "show"}
                  transition={cinematicEntry ? undefined : { duration: 0.01 }}
                >
                  <Navbar sections={sectionLayout} />
                </motion.div>
              )}
              {/* No spacer: the navbar floats transparently over the full-screen hero */}
              <motion.div
                variants={heroRevealVariants}
                initial={false}
                animate={cinematicEntry ? "show" : detailsVisible ? "show" : "hidden"}
                transition={cinematicEntry ? undefined : { duration: 0.01 }}
              >
                {pageReady && <MainHero />}
              </motion.div>
              <motion.div
                variants={sectionsRevealVariants}
                initial={false}
                animate={cinematicEntry ? "show" : detailsVisible ? "show" : "hidden"}
                transition={cinematicEntry ? undefined : { duration: 0.01 }}
              >
              {pageReady && sectionLayout
                ?.filter((section) => !section.hidden)
                .map((section) => {
                  const Section = SECTION_COMPONENTS[section.id]
                  return (
                    <SectionBackground key={section.id} id={section.id}>
                      <SectionBoundary name={section.id}>
                        <Section />
                      </SectionBoundary>
                    </SectionBackground>
                  )
                })}

              {pageReady && (
                <SectionBoundary name="footer">
                  <Footer />
                </SectionBoundary>
              )}
              </motion.div>
            </div>
          </motion.div>
        </main>
      </div>
  )
}