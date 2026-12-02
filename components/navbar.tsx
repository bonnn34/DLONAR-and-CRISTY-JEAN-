"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Cormorant_Garamond } from "next/font/google"
import { AnimatePresence, motion } from "motion/react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { goToSection } from "@/lib/nav-scroll"
import { MonogramImage, NavMenu, type NavLink } from "@/components/nav-menu"
import type { PageSectionId, SectionLayoutItem } from "@/lib/section-layout"

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] })

/**
 * Menu entry for each page section (anchor on the page + short label). `null` = not in the menu.
 * Only sections switched on in dashboard → Page Sections are listed, in that order.
 */
const SECTION_NAV: Record<PageSectionId, NavLink | null> = {
  welcome: null, // sits right under Home
  "couple-video": { href: "#couple-video", label: "Our Video" },
  "love-story": { href: "#love-story", label: "Love Story" },
  countdown: { href: "#countdown", label: "Countdown" },
  gallery: { href: "#gallery", label: "Gallery" },
  messages: { href: "#messages", label: "Messages" },
  details: { href: "#details", label: "Details" },
  "wedding-timeline": { href: "#wedding-timeline", label: "Timeline" },
  entourage: { href: "#entourage", label: "Entourage" },
  "guest-list": { href: "#guest-list", label: "RSVP" },
  "book-of-guests": { href: "#guests", label: "Guestbook" },
  "wedding-playlist": { href: "#playlist", label: "Playlist" },
  faq: { href: "#faq", label: "FAQ" },
  accommodation: { href: "#accommodation", label: "Travel & Stay" },
  registry: { href: "#registry", label: "Gifts" },
  "snap-share": { href: "#snap-share", label: "Snap & Share" },
  "guest-photos": { href: "#guest-photos", label: "Guest Photos" },
  "prewedding-film": { href: "#prewedding-film", label: "Our Film" },
}

const HOME: NavLink = { href: "#home", label: "Home" }

export function navLinksFor(sections: SectionLayoutItem[] | null | undefined): NavLink[] {
  const links = (sections ?? [])
    .filter((s) => !s.hidden)
    .map((s) => SECTION_NAV[s.id])
    .filter((l): l is NavLink => l !== null)
  return [HOME, ...links]
}

export function Navbar({ sections }: { sections?: SectionLayoutItem[] | null }) {
  const siteConfig = useSiteConfig()
  /** True while the hero photo is behind the bar → transparent bar */
  const [overHero, setOverHero] = useState(true)
  const [activeSection, setActiveSection] = useState("#home")
  const [menuOpen, setMenuOpen] = useState(false)
  /** Scrolling down past the hero: the top bar slides away and a floating pill rises at the bottom */
  const [scrolledDown, setScrolledDown] = useState(false)
  const rafIdRef = useRef<number | null>(null)
  const lastYRef = useRef(0)

  const links = useMemo(() => navLinksFor(sections), [sections])
  const rsvp = links.find((l) => l.href === "#guest-list")
  const linkKey = links.map((l) => l.href).join(",")

  // Transparent while the hero is behind the bar, solid colour in every other section.
  // Watches the hero itself (works whatever scrolls), with a scroll check as backup.
  useEffect(() => {
    let observer: IntersectionObserver | null = null
    let tries = 0
    let retry: number | undefined

    const check = () => {
      if (rafIdRef.current != null) return
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null
        const hero = document.getElementById("home")
        const pastHero = hero ? hero.getBoundingClientRect().bottom <= 72 : window.scrollY >= 50
        setOverHero(!pastHero)
        // direction: hide the top bar going down, bring it back going up (small moves ignored)
        const y = window.scrollY
        const dy = y - lastYRef.current
        if (!pastHero || y < 80) setScrolledDown(false)
        else if (dy > 8) setScrolledDown(true)
        else if (dy < -8) setScrolledDown(false)
        if (Math.abs(dy) > 8 || y < 80) lastYRef.current = y
      })
    }

    const attach = () => {
      const hero = document.getElementById("home")
      if (!hero) {
        // the hero may mount a moment after the navbar
        if (tries++ < 20) retry = window.setTimeout(attach, 150)
        return
      }
      observer = new IntersectionObserver(([entry]) => setOverHero(entry.isIntersecting), {
        // the bar is ~64px tall: count the hero as "behind the bar" only while it reaches below it
        rootMargin: "-72px 0px 0px 0px",
        threshold: 0,
      })
      observer.observe(hero)
    }

    attach()
    check()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      observer?.disconnect()
      window.clearTimeout(retry)
      if (rafIdRef.current != null) cancelAnimationFrame(rafIdRef.current)
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
    }
  }, [])

  // Highlight the section in view (re-run when the list of sections changes)
  useEffect(() => {
    const elements = linkKey
      .split(",")
      .map((href) => document.getElementById(href.slice(1)))
      .filter((el): el is HTMLElement => !!el)
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const id = visible[0]?.target.id
        if (id) setActiveSection((prev) => (prev === `#${id}` ? prev : `#${id}`))
      },
      { root: null, rootMargin: "-20% 0px -70% 0px", threshold: [0, 0.25, 0.5, 1] },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [linkKey])

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  /** Close the menu (if open), then glide to the section. */
  const navigate = useCallback(
    (href: string) => {
      const wasOpen = menuOpen
      setMenuOpen(false)
      setActiveSection(href)
      // wait for the menu to release the page scroll lock before moving
      window.setTimeout(
        () => void goToSection(href),
        wasOpen ? 220 : 0,
      )
    },
    [menuOpen],
  )
  const onLinkClick = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    navigate(href)
  }

  const { couple, wedding, ceremony } = siteConfig
  const topHidden = scrolledDown && !menuOpen
  const currentLabel = links.find((l) => l.href === activeSection)?.label ?? ""
  const names = `${couple.groomNickname} & ${couple.brideNickname}`

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-[transform,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          topHidden ? "-translate-y-[110%]" : "translate-y-0"
        } ${
          overHero
            ? "border-b border-transparent bg-transparent"
            : "border-b border-white/10 bg-motif-deep shadow-[0_6px_24px_rgba(0,0,0,0.22)]"
        }`}
      >
        {/* soft shade so the white bar stays readable on bright photos */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 to-transparent transition-opacity duration-500 ${overHero ? "opacity-100" : "opacity-0"}`}
          aria-hidden
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-3 md:h-16">
            <Link href="#home" onClick={onLinkClick("#home")} className="group relative z-10 flex shrink-0 items-center" aria-label="Home">
              <span className="relative block h-9 w-9 md:h-10 md:w-10">
                <MonogramImage
                  src={couple.monogram}
                  alt={`${names} monogram`}
                  sizes="40px"
                  className="object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:scale-105"
                  style={{ filter: "brightness(0) invert(1)" }}
                />
              </span>
            </Link>

            <div className="flex items-center gap-3 sm:gap-4">
              {/* RSVP pill — only when the RSVP section is shown */}
              {rsvp && (
                <Link
                  href={rsvp.href}
                  onClick={onLinkClick(rsvp.href)}
                  className={`${cormorant.className} inline-flex h-9 items-center rounded-full border border-white/85 px-5 text-[0.95rem] font-semibold italic tracking-[0.12em] text-white shadow-[0_1px_6px_rgba(0,0,0,0.15)] transition-colors hover:bg-white hover:text-motif-deep md:h-10 md:px-6 md:text-base`}
                  style={{ textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}
                >
                  RSVP
                </Link>
              )}

              {/* Menu button — three thin lines */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={menuOpen}
                className="group flex h-10 w-10 flex-col items-end justify-center gap-[7px] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <span className="h-[1.5px] w-7 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-all duration-300" />
                <span className="h-[1.5px] w-7 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-all duration-300 group-hover:w-5" />
                <span className="h-[1.5px] w-7 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-all duration-300" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <NavMenu
        open={menuOpen}
        onClose={closeMenu}
        onNavigate={navigate}
        links={links}
        active={activeSection}
        image={siteConfig.navMenu?.image ?? ""}
        imagePosition={siteConfig.navMenu?.imagePosition ?? "center"}
        monogram={couple.monogram}
        date={siteConfig.navMenu?.showDate === false ? "" : wedding.date}
        names={siteConfig.navMenu?.showNames === false ? "" : names}
        venue={siteConfig.navMenu?.showVenue === false ? "" : ceremony.location || wedding.venue}
        time={siteConfig.navMenu?.showVenue === false ? "" : ceremony.time || wedding.time}
        footerDate={siteConfig.navMenu?.showVenue === false ? "" : wedding.date}
      />

      {/* Floating pill at the bottom while scrolling down (the top bar has slid away) */}
      <div
        className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4"
        style={{ bottom: "max(1rem, calc(env(safe-area-inset-bottom) + 0.5rem))" }}
      >
        <AnimatePresence>
          {topHidden && (
            <motion.div
              key="nav-pill"
              initial={{ y: 90, opacity: 0, scale: 0.92 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 90, opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
              className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-motif-deep/90 p-1 pl-1.5 text-white shadow-[0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => navigate("#home")}
                aria-label="Back to top"
                className="relative h-9 w-9 shrink-0 rounded-full transition-colors hover:bg-white/10"
              >
                <MonogramImage src={couple.monogram} sizes="36px" className="object-contain p-1.5" style={{ filter: "brightness(0) invert(1)" }} />
              </button>
              {currentLabel && (
                <span className={`${cormorant.className} max-w-[8.5rem] truncate px-1.5 text-[0.95rem] italic text-white/85`}>
                  {currentLabel}
                </span>
              )}
              {rsvp && (
                <button
                  type="button"
                  onClick={() => navigate(rsvp.href)}
                  className={`${cormorant.className} h-9 rounded-full bg-white px-4 text-[0.95rem] font-semibold italic tracking-[0.12em] text-motif-deep transition-transform active:scale-95`}
                >
                  RSVP
                </button>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] rounded-full transition-colors hover:bg-white/10"
              >
                <span className="h-[1.5px] w-5 rounded-full bg-white" />
                <span className="h-[1.5px] w-3.5 rounded-full bg-white" />
                <span className="h-[1.5px] w-5 rounded-full bg-white" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
