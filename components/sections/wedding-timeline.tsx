"use client"

import type React from "react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useRef } from "react"
import { normalizeTimeline, type TimelineEvent } from "@/lib/timeline-content"
import { TimelineIcon } from "@/components/timeline-icons"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import Image from "next/image"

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

const OUTSIDE_TEXT = "var(--color-on-silk, #FFFFFF)"
const OUTSIDE_TEXT_MUTED = "color-mix(in srgb, var(--color-on-silk, #FFFFFF) 88%, transparent)"
const OUTSIDE_TITLE_SHADOW =
  "0 2px 6px rgba(0, 0, 0, 0.28), 0 0 18px rgba(0, 0, 0, 0.12)"

const TIMELINE_TEXT = OUTSIDE_TEXT
const READABLE_SHADOW = "0 1px 3px rgba(0,0,0,0.55), 0 2px 10px rgba(0,0,0,0.35)"
const ICON_SHADOW = "drop-shadow(0 2px 6px rgba(0,0,0,0.55)) drop-shadow(0 0 10px rgba(0,0,0,0.35))"

const SECTION_GRADIENT =
  "linear-gradient(180deg, transparent 0%, color-mix(in srgb, #1a1510 18%, transparent) 18%, color-mix(in srgb, #1a1510 38%, transparent) 50%, color-mix(in srgb, #1a1510 18%, transparent) 82%, transparent 100%)"

const outsideDividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.55), transparent)",
} as const

function OutsideDivider() {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span className="h-px w-6 sm:w-10" style={outsideDividerLineStyle} />
      <span className="h-0.5 w-0.5 rounded-full bg-white/50 sm:h-1 sm:w-1" aria-hidden />
      <span
        className="h-px w-6 sm:w-10"
        style={{
          background:
            "linear-gradient(to left, transparent, rgba(255, 255, 255, 0.55), transparent)",
        }}
      />
    </div>
  )
}

function TimelineTitle({ title, script }: { title: string; script: string }) {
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
          color: OUTSIDE_TEXT,
          textShadow: OUTSIDE_TITLE_SHADOW,
        }}
      >
        {title}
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
        {script}
      </span>
      <span className="sr-only">{script}</span>
    </h2>
  )
}

/** Warm light for the lit line and dots */
const GLOW = "color-mix(in srgb, var(--color-motif-cream) 85%, #ffe9b8)"

export function WeddingTimeline() {
  const siteConfig = useSiteConfig()
  const c = normalizeTimeline((siteConfig as { timeline?: unknown }).timeline)
  const events = c.events.filter((e) => !e.hidden && (e.title.trim() || e.time.trim()))
  const reduceMotion = useReducedMotion()

  // the centre line lights up as you scroll through the timeline
  const listRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 55%"] })
  const lit = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 })

  return (
    <section
      id="wedding-timeline"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-10 overflow-hidden bg-transparent py-10 sm:py-12 md:py-16 lg:py-20`}
    >
      {/* Soft dark veil for white text readability over silk */}
      <div
        className="pointer-events-none absolute inset-y-0 left-1/2 z-[2] w-screen -translate-x-1/2"
        aria-hidden
        style={{ background: SECTION_GRADIENT }}
      />

      {/* Header */}
      <div className="relative z-10 mx-auto mb-8 max-w-5xl px-3 text-center @container/timeline sm:mb-10 sm:px-4 md:mb-12">
        <div className="mx-auto mb-5 sm:mb-6 md:mb-7">
          <OutsideDivider />
        </div>
        <div className="mx-auto mt-2 sm:mt-3 md:mt-4">
          <TimelineTitle title={c.title} script={c.script} />
        </div>
        {c.intro && (
          <p
            className={`font-goudy-italic mx-auto mt-4 max-w-xl px-2 sm:mt-5 md:mt-6 ${sectionType.textRelaxed}`}
            style={{ color: OUTSIDE_TEXT_MUTED }}
          >
            {c.intro}
          </p>
        )}
        <div className="mt-4 flex items-center justify-center sm:mt-5">
          <span className="h-px w-16 sm:w-24 md:w-32 bg-white/50" />
        </div>
      </div>

      {/* Timeline */}
      <div ref={listRef} className="relative z-10 mx-auto max-w-6xl px-3 sm:px-5 lg:px-8">
        {/* the line: faint track, and the lit part growing down as you scroll */}
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-px -translate-x-1/2 opacity-40"
          style={{ background: "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--color-motif-cream) 60%, transparent) 8%, color-mix(in srgb, var(--color-motif-cream) 60%, transparent) 92%, transparent)" }}
        />
        <motion.div
          className="pointer-events-none absolute inset-y-0 left-1/2 z-0 w-[2px] -translate-x-1/2 origin-top rounded-full"
          style={{
            scaleY: reduceMotion ? 1 : lit,
            background: `linear-gradient(to bottom, transparent, ${GLOW} 6%, ${GLOW} 94%, transparent)`,
            boxShadow: "0 0 10px 1px rgba(255, 233, 184, 0.55)",
          }}
        />

        <div className="space-y-7 sm:space-y-8 md:space-y-10 lg:space-y-12">
          {events.map((event, index) => (
            <TimelineItem key={`${event.title}-${event.time}-${index}`} event={event} index={index} reduceMotion={!!reduceMotion} />
          ))}
        </div>
      </div>

      {/* Closing words (dashboard → Wedding Timeline) */}
      {c.closing.show && (c.closing.text || c.closing.signoff) && (
        <motion.div
          className="relative z-10 mx-auto mt-10 max-w-xl px-6 text-center sm:mt-14"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <OutsideDivider />
          {c.closing.text && (
            <p className={`font-goudy-italic mt-5 ${sectionType.textRelaxed}`} style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}>
              {c.closing.text}
            </p>
          )}
          {c.closing.signoff && (
            <p
              className={`${aboveTheBeyond.className} mt-3 text-[clamp(1.4rem,5vw,2rem)] leading-tight`}
              style={{ color: OUTSIDE_TEXT, textShadow: OUTSIDE_TITLE_SHADOW }}
            >
              {c.closing.signoff}
            </p>
          )}
        </motion.div>
      )}
    </section>
  )
}

/** One moment: lights up (dot, connectors) and slides in from its side as the scroll reaches it. */
function TimelineItem({ event, index, reduceMotion }: { event: TimelineEvent; index: number; reduceMotion: boolean }) {
  const isEven = index % 2 === 0
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 78%", "start 50%"] })
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.5 })

  const dotScale = useTransform(p, [0.4, 1], [1, 1.6])
  const dotGlow = useTransform(p, [0.4, 1], [0, 1])
  const lineScale = useTransform(p, [0.3, 1], [0, 1])
  const textX = useTransform(p, [0, 1], [isEven ? 36 : -36, 0])
  const iconX = useTransform(p, [0, 1], [isEven ? -36 : 36, 0])
  const fade = useTransform(p, [0, 0.7], [0, 1])

  const text = <TimelineText event={event} align={isEven ? "left" : "right"} />
  const icon = <IconMark event={event} />
  const textSide = reduceMotion ? text : <motion.div style={{ x: textX, opacity: fade }}>{text}</motion.div>
  const iconSide = reduceMotion ? icon : <motion.div style={{ x: iconX, opacity: fade }}>{icon}</motion.div>

  const connector = (from: "left" | "right") => (
    <div className="relative h-px w-6 md:w-10">
      <div className="absolute inset-0 opacity-40" style={{ backgroundColor: "color-mix(in srgb, var(--color-motif-cream) 65%, transparent)" }} />
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundColor: GLOW,
          boxShadow: "0 0 6px rgba(255, 233, 184, 0.7)",
          scaleX: reduceMotion ? 1 : lineScale,
          transformOrigin: from === "left" ? "right center" : "left center",
        }}
      />
    </div>
  )

  return (
    <div ref={ref} className="relative z-10">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 sm:gap-x-6 md:gap-x-10 lg:gap-x-14">
        <div className="flex items-center justify-end gap-3 md:gap-4">
          {isEven ? iconSide : textSide}
          {connector("left")}
        </div>

        {/* the dot on the line: glows once the line reaches it */}
        <div className="relative flex items-center justify-center">
          <motion.span
            className="absolute h-5 w-5 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,233,184,0.7), rgba(255,233,184,0) 70%)", opacity: reduceMotion ? 1 : dotGlow, scale: reduceMotion ? 1.6 : dotScale }}
            aria-hidden
          />
          <motion.span
            className="relative h-2 w-2 rounded-full"
            style={{ backgroundColor: TIMELINE_TEXT, scale: reduceMotion ? 1 : dotScale, boxShadow: "0 0 0 2px rgba(255,255,255,0.25)" }}
          />
        </div>

        <div className="flex items-center justify-start gap-3 md:gap-4">
          {connector("right")}
          {isEven ? textSide : iconSide}
        </div>
      </div>
    </div>
  )
}

function TimelineText({ event, align }: { event: TimelineEvent; align: "left" | "right" }) {
  const textAlign = align === "right" ? "text-right" : "text-left"
  return (
    <div className={`max-w-md ${textAlign} ${align === "right" ? "ml-auto" : "mr-auto"}`}>
      <p className={`${cinzel.className} ${sectionType.label} tracking-[0.22em] uppercase`} style={{ color: TIMELINE_TEXT, textShadow: READABLE_SHADOW }}>
        {event.title}
      </p>
      {event.time && (
        <p className={`font-goudy-italic ${sectionType.textSnug} mt-0.5 opacity-95`} style={{ color: TIMELINE_TEXT, textShadow: READABLE_SHADOW }}>
          at {event.time}
        </p>
      )}
      {event.description && (
        <p className={`font-goudy-italic ${sectionType.textRelaxed} mt-1.5 opacity-90`} style={{ color: TIMELINE_TEXT, textShadow: READABLE_SHADOW }}>
          {event.description}
        </p>
      )}
      {event.location && (
        <p className={`font-goudy-italic ${sectionType.text} mt-1.5 leading-relaxed opacity-90`} style={{ color: TIMELINE_TEXT, textShadow: READABLE_SHADOW }}>
          {event.location}
        </p>
      )}
    </div>
  )
}

/** Uploaded icon (drawn white) or a built-in line icon in a soft ring */
function IconMark({ event }: { event: TimelineEvent }) {
  if (event.iconImage) {
    return (
      <Image
        src={event.iconImage}
        alt=""
        width={96}
        height={96}
        className="h-16 w-16 object-contain md:h-[4.5rem] md:w-[4.5rem] lg:h-[5.5rem] lg:w-[5.5rem]"
        style={{ filter: `${ICON_SHADOW} brightness(0) invert(1)` }}
      />
    )
  }
  return (
    <div
      className="flex h-14 w-14 items-center justify-center rounded-full border bg-white/15 md:h-16 md:w-16 lg:h-[4.5rem] lg:w-[4.5rem]"
      style={{ borderColor: "color-mix(in srgb, var(--color-motif-cream) 45%, transparent)", filter: ICON_SHADOW }}
    >
      <TimelineIcon name={event.icon} className="h-7 w-7 md:h-8 md:w-8 lg:h-9 lg:w-9" style={{ color: TIMELINE_TEXT }} />
    </div>
  )
}
