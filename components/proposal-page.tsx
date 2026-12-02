"use client"

import { useState, useEffect, useCallback, useMemo, useRef, useLayoutEffect, Suspense, type CSSProperties, type ReactNode } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "motion/react"
import {
  Heart,
  Check,
  X,
  Sparkles,
} from "lucide-react"
import localFont from "next/font/local"
import { Cinzel } from "next/font/google"
import { useSiteConfig } from "@/hooks/use-site-config"
import { LoadingScreen } from "@/components/loader/LoadingScreen"
import { getRoleSingular } from "@/lib/proposal-roles"
import { parseWeddingDate } from "@/lib/wedding-date"
import { sectionType, welcomeTitleSize } from "@/lib/section-typography"
import { siteConfig as defaultSiteConfig } from "@/content/site"
import type { ProposalRole, ProposalResponse } from "@/lib/proposal-types"
import { normalizeProposalPage, paragraphs, withRole, type ProposalPageContent } from "@/lib/proposal-page-content"

const Silk = dynamic(() => import("@/components/silk"), { ssr: false })

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
})

const theSeasons = localFont({
  src: "../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

const aboveTheBeyond = localFont({
  src: "../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

const palette = {
  body: "var(--color-welcome-text)",
  bodySoft: "var(--color-welcome-text-soft)",
  heading: "var(--color-welcome-navy)",
  label: "var(--color-welcome-heading)",
  accent: "var(--color-welcome-green)",
  script: "var(--color-welcome-script)",
} as const

const NAME_SHADOW =
  "0 1px 0 color-mix(in srgb, var(--color-welcome-bg) 95%, white), 0 0 10px color-mix(in srgb, var(--color-welcome-bg) 65%, white)"

const BORDER_SOFT = "color-mix(in srgb, var(--color-motif-deep) 10%, transparent)"
const INNER_SURFACE = "var(--color-welcome-bg-soft)"

const CORNER_DECO_CLASS =
  "block h-auto w-auto max-w-[120px] sm:max-w-[180px] md:max-w-[260px] lg:max-w-[320px] xl:max-w-[380px]"

const ambientGlowStyle = {
  background:
    "linear-gradient(135deg, color-mix(in srgb, var(--color-motif-deep) 18%, transparent) 0%, color-mix(in srgb, var(--color-welcome-green) 12%, transparent) 48%, color-mix(in srgb, var(--color-motif-deep) 10%, transparent) 100%)",
} as const

const dividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent), transparent)",
} as const

const coupleLabelLineStyle = {
  background:
    "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
} as const

const nameStyle: CSSProperties = {
  fontSize: "clamp(0.6875rem, 2.55vw, 1.0625rem)",
  lineHeight: 1.3,
}

const cardStyle: CSSProperties = {
  background: "var(--color-welcome-bg)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  borderWidth: "1px",
  borderStyle: "solid",
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
}

const primaryBtnStyle: CSSProperties = {
  fontWeight: 600,
  backgroundColor: "var(--color-welcome-green)",
  borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
  color: "var(--color-welcome-bg)",
  boxShadow: "0 6px 20px color-mix(in srgb, var(--color-motif-deep) 12%, transparent)",
}

const secondaryBtnStyle: CSSProperties = {
  fontWeight: 600,
  color: "var(--color-welcome-navy)",
  backgroundColor: "var(--color-welcome-bg-soft)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 18%, transparent)",
}

const labelStyle = (color: string, extra?: CSSProperties): CSSProperties => ({
  fontFamily: cinzel.style.fontFamily,
  fontWeight: 600,
  color,
  ...extra,
})

function OrnamentalDivider({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center justify-center ${compact ? "gap-1.5" : "gap-2"}`}>
      <span
        className={`h-px ${compact ? "w-6 sm:w-10" : "w-8 sm:w-12"}`}
        style={dividerLineStyle}
      />
      <span className="h-0.5 w-0.5 rounded-full bg-motif-deep/45 sm:h-1 sm:w-1" aria-hidden />
      <span
        className={`h-px ${compact ? "w-6 sm:w-10" : "w-8 sm:w-12"}`}
        style={{
          background:
            "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent))",
        }}
      />
    </div>
  )
}

function CoupleLabel({ groom, bride }: { groom: string; bride: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 pt-1 sm:gap-3.5 sm:pt-1.5">
      <span className="h-px w-5 sm:w-7 md:w-9" style={coupleLabelLineStyle} aria-hidden />
      <p
        className={`${cinzel.className} ${sectionType.label} shrink-0 py-0.5 font-semibold uppercase leading-normal tracking-[0.34em] min-[400px]:tracking-[0.38em] sm:tracking-[0.44em]`}
        style={{ color: palette.heading }}
      >
        {groom}
        <span
          className={`${aboveTheBeyond.className} mx-1.5 inline-block normal-case tracking-normal sm:mx-2`}
          style={{
            fontSize: "1.35em",
            color: palette.accent,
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

function LayeredProposalTitle({
  main,
  script,
  titleSize = welcomeTitleSize.main,
  scriptSize = welcomeTitleSize.script,
  scriptOverlap = welcomeTitleSize.overlap,
  scriptClassName = "",
}: {
  main: string
  script: string
  titleSize?: string
  scriptSize?: string
  scriptOverlap?: string
  scriptClassName?: string
}) {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--welcome-size": titleSize,
          "--script-size": scriptSize,
          "--script-overlap": scriptOverlap,
        } as CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em]`}
        style={{
          fontSize: "var(--welcome-size)",
          color: palette.heading,
        }}
      >
        {main}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} relative z-10 mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] ${scriptClassName}`}
        style={{
          marginTop: "var(--script-overlap)",
          fontSize: "var(--script-size)",
          color: palette.accent,
          textShadow: NAME_SHADOW,
        }}
      >
        {script}
      </span>
      <span className="sr-only">{script}</span>
    </h2>
  )
}

function ProposalPersonalInvitationTitle({ main, script }: { main: string; script: string }) {
  return <LayeredProposalTitle main={main} script={script} />
}

function ProposalFlowHeader({
  icon,
  main,
  script,
  iconClassName = "",
  iconStyle,
  animated = false,
}: {
  icon: ReactNode
  main: string
  script: string
  iconClassName?: string
  iconStyle?: CSSProperties
  animated?: boolean
}) {
  const iconNode = (
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-full shadow-sm backdrop-blur-sm ${iconClassName}`}
      style={iconStyle}
    >
      {icon}
    </div>
  )

  return (
    <>
      <div className="mb-6 flex justify-center">
        {animated ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ duration: 0.6 }}
          >
            {iconNode}
          </motion.div>
        ) : (
          iconNode
        )}
      </div>

      <div className="mb-4">
        <LayeredProposalTitle main={main} script={script} />
      </div>
    </>
  )
}

function ProposalFlowSubheader({ children }: { children: ReactNode }) {
  return (
    <p
      className={`${cinzel.className} ${sectionType.label} mx-auto mb-4 max-w-lg font-semibold uppercase tracking-[0.12em] sm:mb-5 sm:tracking-[0.16em] md:tracking-[0.18em]`}
      style={{ color: palette.label }}
    >
      {children}
    </p>
  )
}

function ProposalFlowBody({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={`font-goudy-italic mx-auto max-w-lg ${sectionType.textRelaxed} ${className}`}
      style={{ color: palette.body }}
    >
      {children}
    </p>
  )
}

function ProposalDateBlock({
  month,
  dayShort,
  dayNumber,
  time,
  year,
}: {
  month: string
  dayShort: string
  dayNumber: string
  time: string
  year: string
}) {
  const dateLineStyle = {
    background:
      "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 28%, transparent), transparent)",
  } as const

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 md:gap-3">
        <span
          className={`${cinzel.className} ${sectionType.label} font-light uppercase tracking-[0.4em] sm:tracking-[0.5em]`}
          style={{ color: palette.heading }}
        >
          {month}
        </span>

        <div className="flex w-full items-center gap-2 sm:gap-4 md:gap-5">
          <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2.5">
            <span className="h-[0.5px] flex-1" style={dateLineStyle} aria-hidden />
            <span
              className={`${cinzel.className} text-[0.6rem] font-light uppercase tracking-[0.3em] sm:text-[0.7rem] sm:tracking-[0.4em] md:text-xs`}
              style={{ color: palette.heading }}
            >
              {dayShort}
            </span>
            <span
              className="h-[0.5px] w-6 sm:w-8 md:w-10"
              style={dateLineStyle}
              aria-hidden
            />
          </div>

          <div className="relative flex items-center justify-center px-3 sm:px-4 md:px-5">
            <span
              aria-hidden
              className="absolute inset-0 mx-auto h-[70%] max-h-[180px] w-[100px] rounded-full opacity-80 blur-[28px] sm:w-[140px] md:w-[170px]"
              style={{
                background:
                  "linear-gradient(to bottom, color-mix(in srgb, var(--color-welcome-green) 35%, transparent), color-mix(in srgb, var(--color-welcome-green) 18%, transparent), transparent)",
              }}
            />
            <span
              className={`${cinzel.className} relative text-[4rem] font-light leading-none tracking-wider sm:text-[5.5rem] md:text-[6.5rem] lg:text-[7rem]`}
              style={{
                color: palette.accent,
                textShadow:
                  "0 0 18px color-mix(in srgb, var(--color-welcome-green) 45%, transparent), 0 2px 8px color-mix(in srgb, var(--color-motif-deep) 12%, transparent)",
              }}
            >
              {dayNumber}
            </span>
          </div>

          <div className="flex flex-1 items-center gap-1.5 sm:gap-2.5">
            <span
              className="h-[0.5px] w-6 sm:w-8 md:w-10"
              style={dateLineStyle}
              aria-hidden
            />
            <span
              className={`${cinzel.className} text-[0.6rem] font-light uppercase tracking-[0.3em] sm:text-[0.7rem] sm:tracking-[0.4em] md:text-xs`}
              style={{ color: palette.heading }}
            >
              {time.split(",")[0]}
            </span>
            <span className="h-[0.5px] flex-1" style={dateLineStyle} aria-hidden />
          </div>
        </div>

        <span
          className={`${cinzel.className} ${sectionType.label} font-light uppercase tracking-[0.4em] sm:tracking-[0.5em]`}
          style={{ color: palette.heading }}
        >
          {year}
        </span>
      </div>
    </div>
  )
}

function ProposalRoleTitle({ roleSingular }: { roleSingular: string }) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-3 text-center sm:space-y-4">
      {/* <p
        className={`${cinzel.className} ${sectionType.label} font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] md:tracking-[0.24em]`}
        style={{ color: palette.label }}
      >
        Will You Stand With Us As Our
      </p> */}

      {/* <div className="flex items-center justify-center gap-3">
       <InlineDivider compact />
        <span
          className={`${aboveTheBeyond.className} shrink-0 text-[clamp(1rem,3vw,1.35rem)] leading-none`}
          style={{ color: palette.accent }}
          aria-hidden
        >
          &
        </span>
        <InlineDivider compact /> 
      </div> */}

      <h2
        className={`${theSeasons.className} capitalize leading-[1.1] tracking-[0.06em] sm:tracking-[0.08em] [overflow-wrap:anywhere]`}
        style={{
          fontSize: "clamp(2rem, 8.5vw, 3.75rem)",
          color: palette.heading,
          textShadow: NAME_SHADOW,
        }}
      >
        {roleSingular}?
      </h2>
    </div>
  )
}

function CoupleNameImage({
  groom,
  bride,
  className = "",
}: {
  groom: string
  bride: string
  className?: string
}) {
  return (
    <div
      className={`relative mx-auto aspect-[528/473] w-full max-w-[min(88vw,18rem)] sm:max-w-xs md:max-w-sm ${className}`}
    >
      <Image
        src="/decoration/coupleNamenew.webp"
        alt={`${groom} and ${bride}`}
        fill
        className="object-contain drop-shadow-[0_10px_28px_rgba(45,67,79,0.14)]"
        sizes="(max-width: 640px) 88vw, 320px"
        priority
      />
    </div>
  )
}

function DividerLine({ className = "w-16 sm:w-24 md:w-32" }: { className?: string }) {
  return <span className={`h-px ${className}`} style={dividerLineStyle} aria-hidden />
}

type Decorations = ProposalPageContent["decorations"]

function ProposalCard({ children, className = "", deco }: { children: ReactNode; className?: string; deco: Decorations }) {
  const corners = deco.show
    ? ([
        ["left-0 top-0", deco.topLeft],
        ["right-0 top-0", deco.topRight],
        ["bottom-0 left-0", deco.bottomLeft],
        ["bottom-0 right-0", deco.bottomRight],
      ] as const)
    : []
  return (
    <div className={`relative w-full ${className}`}>
      <div className="relative">
        <div
          className="pointer-events-none absolute -inset-1 rounded-2xl opacity-50 blur-2xl sm:-inset-2"
          style={ambientGlowStyle}
          aria-hidden
        />
        <div
          className="relative overflow-hidden rounded-xl border backdrop-blur-xl sm:rounded-2xl"
          style={cardStyle}
        >
          {corners.map(([pos, src]) =>
            src ? (
              <div key={pos} className={`pointer-events-none absolute z-10 ${pos}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className={CORNER_DECO_CLASS} />
              </div>
            ) : null,
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/10 to-transparent"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, color-mix(in srgb, var(--color-motif-deep) 8%, transparent), transparent 45%)",
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/35 sm:rounded-2xl"
            aria-hidden
          />

          <div className="relative z-20 p-6 text-center sm:p-10 md:p-12 md:py-14 lg:p-14 lg:py-16">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProposalIntroSection({ c }: { c: ProposalPageContent["intro"] }) {
  const siteConfig = useSiteConfig()

  const groomNickname = siteConfig.couple.groomNickname || siteConfig.couple.groom
  const brideNickname = siteConfig.couple.brideNickname || siteConfig.couple.bride
  const ceremonyDate =
    siteConfig.ceremony.date ?? siteConfig.wedding.date ?? defaultSiteConfig.ceremony.date
  const parsedDate = useMemo(
    () => parseWeddingDate(ceremonyDate, parseWeddingDate(defaultSiteConfig.ceremony.date)),
    [ceremonyDate],
  )
  const ceremonyDayShort = (
    siteConfig.ceremony.day ?? parsedDate.dayOfWeek ?? defaultSiteConfig.ceremony.day
  )
    .slice(0, 3)
    .toUpperCase()
  const ceremonyTime =
    siteConfig.ceremony.time ?? siteConfig.wedding.time ?? defaultSiteConfig.ceremony.time
  const { month, day: dateNum, year } = parsedDate
  const venue =
    siteConfig.wedding.venue ?? siteConfig.ceremony.location ?? defaultSiteConfig.ceremony.location

  return (
    <div
      className="mx-auto w-full max-w-xl space-y-5 text-center sm:space-y-6 md:space-y-7"
      style={{ color: palette.body, WebkitFontSmoothing: "antialiased" }}
    >
      <header className="space-y-3 px-1 sm:space-y-3.5 sm:px-2 md:space-y-4">
        {c.showCoupleLabel && <CoupleLabel groom={groomNickname} bride={brideNickname} />}
        <ProposalPersonalInvitationTitle main={c.title} script={c.script} />
        <div className="pt-2 sm:pt-2.5">
          <OrnamentalDivider compact />
        </div>
      </header>

      <div
        className={`font-goudy-italic mx-auto max-w-xl space-y-3 px-1 text-pretty sm:space-y-3.5 sm:px-2 ${sectionType.textRelaxed}`}
        style={{ color: palette.body }}
      >
        {paragraphs(c.text).map((p, i) => (
          <p key={i} className="whitespace-pre-line">{p}</p>
        ))}
      </div>

      {c.showDate && c.dateLabel && (
      <p
        className={`${cinzel.className} ${sectionType.label} font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] md:tracking-[0.22em]`}
        style={{ color: palette.label }}
      >
        {c.dateLabel}
      </p>
      )}

      {/* <CoupleNameImage groom={groomNickname} bride={brideNickname} className="my-1 sm:my-2" /> */}

      {c.showDate && (
      <ProposalDateBlock
        month={month}
        dayShort={ceremonyDayShort}
        dayNumber={dateNum}
        time={ceremonyTime}
        year={year}
      />
      )}

      {c.showVenue && venue && (
      <p
        className={`${cinzel.className} ${sectionType.subheader} font-medium uppercase tracking-[0.22em] sm:tracking-[0.26em] md:tracking-[0.3em]`}
        style={{ color: palette.heading }}
      >
        {venue}
      </p>
      )}

      <div className="pt-1 sm:pt-2">
        <OrnamentalDivider compact />
      </div>
    </div>
  )
}

const primaryBtnClass =
  `${cinzel.className} cursor-pointer rounded-sm border px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 sm:px-7 sm:py-3.5 sm:text-xs sm:tracking-[0.24em] md:px-8 md:py-4 md:tracking-[0.28em]`

const secondaryBtnClass =
  `${cinzel.className} cursor-pointer rounded-sm border px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:px-7 sm:py-3.5 sm:text-xs sm:tracking-[0.24em] md:px-8 md:py-4 md:tracking-[0.28em]`

function ProposalAskSection({
  q,
  roleSingular,
  description,
  coAttendants,
  onYes,
  onNo,
}: {
  q: ProposalPageContent["question"]
  roleSingular: string
  description: string
  coAttendants: string[]
  onYes: () => void
  onNo: () => void
}) {
  const questionRef = useRef<HTMLDivElement>(null)
  const [questionHeight, setQuestionHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    const node = questionRef.current
    if (!node) return

    const syncHeight = () => {
      setQuestionHeight(node.getBoundingClientRect().height)
    }

    syncHeight()
    const observer = new ResizeObserver(syncHeight)
    observer.observe(node)

    return () => observer.disconnect()
  }, [roleSingular, description])

  return (
    <div className="relative mx-auto mt-0 w-full sm:mt-10">
      {/* {coAttendants.length > 0 && (
        <div
          className="mx-auto mb-8 max-w-lg space-y-3 rounded-xl px-5 py-4 text-center sm:px-6 sm:py-5"
          style={{ border: `1px solid ${BORDER_SOFT}`, backgroundColor: INNER_SURFACE }}
        >
          <div
            className={`${cinzel.className} flex items-center justify-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase sm:text-xs`}
            style={labelStyle(palette.label)}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Co-members standing in this position</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {coAttendants.map((name, idx) => (
              <span
                key={idx}
                className="font-goudy-italic rounded-full px-3 py-1 text-xs shadow-sm"
                style={{ color: palette.body, border: `1px solid ${BORDER_SOFT}`, backgroundColor: "var(--color-welcome-bg)" }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )} */}

      <div
        className="relative pt-2 sm:pt-12"
      >
        <div className="mb-6 flex items-center justify-center sm:mb-8">
          <DividerLine className="w-full max-w-md" />
        </div>
        <div className="relative mt-8 flex flex-col gap-5 sm:mt-10 sm:flex-row sm:items-end sm:justify-between sm:gap-8 md:gap-10">
          {/* Question + quote — text wraps around floated image on mobile */}
          <div className="relative z-10 min-w-0 flex-1 text-center sm:text-left">
            {/* <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden
              className="pointer-events-none relative float-right ml-3 mb-2 h-[clamp(240px,62vw,340px)] w-[44%] max-w-[190px] shrink-0 sm:hidden"
              style={{ shapeOutside: "margin-box" }}
            >
              <Image
                src="/weddingTimeline/coupleImage-removebg.png"
                alt=""
                fill
                className="object-contain object-bottom drop-shadow-[0_20px_48px_rgba(42,37,32,0.12)]"
                sizes="44vw"
                priority
              />
            </motion.div> */}

            <div ref={questionRef} className="mx-auto w-full max-w-xl space-y-5 sm:space-y-6">
              <ProposalRoleTitle roleSingular={roleSingular} />

              <p
                className={`font-goudy-italic mx-auto max-w-lg ${sectionType.textRelaxed} sm:text-left`}
                style={{ color: palette.body }}
              >
                {q.showQuotes ? <>&ldquo;{description}&rdquo;</> : description}
              </p>
            </div>

            <div className="clear-both mt-10 hidden w-full flex-row gap-3 sm:mt-12 sm:flex sm:max-w-md md:mt-14">
              <button
                onClick={onYes}
                className={`${primaryBtnClass} min-w-0 flex-1`}
                style={primaryBtnStyle}
              >
                {q.yesLabel}
              </button>
              <button
                onClick={onNo}
                className={`${secondaryBtnClass} min-w-0 flex-1`}
                style={secondaryBtnStyle}
              >
                {q.noLabel}
              </button>
            </div>
          </div>

          {/* Couple illustration — desktop */}
          {q.showImage && q.image && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
            style={
              questionHeight
                ? ({ "--ask-image-h": `${questionHeight}px` } as CSSProperties)
                : undefined
            }
            className="pointer-events-none relative hidden shrink-0 sm:block sm:w-[min(36vw,240px)] md:w-[min(32vw,280px)] lg:w-[300px]"
          >
            <div
              className="relative w-full sm:aspect-[3/4] sm:translate-y-4 md:translate-y-6"
              style={questionHeight ? { minHeight: "var(--ask-image-h)" } : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={q.image}
                alt=""
                className="absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_20px_48px_rgba(42,37,32,0.12)]"
              />
            </div>
          </motion.div>
          )}

          <div className="flex w-full flex-row gap-2.5 sm:hidden">
            <button
              onClick={onYes}
              className={`${primaryBtnClass} min-h-11 min-w-0 flex-1 px-4 py-3.5`}
              style={primaryBtnStyle}
            >
              {q.yesLabelPhone}
            </button>
            <button
              onClick={onNo}
              className={`${secondaryBtnClass} min-h-11 min-w-0 flex-1 px-4 py-3.5`}
              style={secondaryBtnStyle}
            >
              {q.noLabelPhone}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

type ProposalFlowState =
  | "question"
  | "yes_details"
  | "yes_submitted"
  | "no_clicked"
  | "no_submitted"

interface ProposalPageProps {
  role: ProposalRole
}

export function ProposalPage({ role }: ProposalPageProps) {
  const siteConfig = useSiteConfig()
  const c = useMemo(
    () => normalizeProposalPage((siteConfig as { proposalPage?: unknown }).proposalPage),
    [siteConfig],
  )
  const [isReady, setIsReady] = useState(false)
  const [flowState, setFlowState] = useState<ProposalFlowState>("question")
  const [preferredName, setPreferredName] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [validationError, setValidationError] = useState("")
  const [responses, setResponses] = useState<ProposalResponse[]>([])

  const handleLoadingComplete = useCallback(() => {
    setIsReady(true)
  }, [])

  useEffect(() => {
    fetch("/api/proposal-responses", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setResponses(Array.isArray(data) ? data : []))
      .catch(() => setResponses([]))
  }, [])

  const coAttendants = responses
    .filter((r) => r.role === role.id && r.status === "Confirmed")
    .map((r) => r.name || "A Secret Supporter")

  const submitResponse = async (status: "Confirmed" | "Declined", name: string) => {
    const response = await fetch("/api/proposal-responses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: role.id,
        name,
        status,
        submittedAt: new Date().toISOString(),
      }),
    })

    if (!response.ok) {
      throw new Error("Failed to submit response")
    }

    window.dispatchEvent(new Event("entourageUpdated"))
  }

  const handleYesSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!preferredName.trim()) {
      setValidationError(
        "Please type your preferred name so we can add it to our invitation."
      )
      return
    }
    setValidationError("")
    setSubmitting(true)

    try {
      await submitResponse("Confirmed", preferredName.trim())
      setFlowState("yes_submitted")
    } catch (err) {
      console.error("Failed to submit confirmation:", err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleNoSubmit = async () => {
    setSubmitting(true)
    try {
      await submitResponse("Declined", "Declined Entourage Offer")
      setFlowState("no_submitted")
    } catch (err) {
      console.error("Failed to submit decline:", err)
    } finally {
      setSubmitting(false)
    }
  }

  const roleSingular = getRoleSingular(role.title)
  const r = (text: string) => withRole(text, role.title)
  const showLoading = c.background.showLoadingScreen && !isReady

  return (
    <div className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative min-h-screen select-none overflow-x-hidden px-3 py-10 sm:px-6 sm:py-16 md:py-20`}>
      {process.env.NEXT_PUBLIC_ENABLE_DECOR !== "false" && c.background.showSilk && (
        <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
          <Suspense fallback={<div className="h-full w-full bg-gradient-to-b from-primary/10 to-secondary/5" />}>
            <Silk speed={5} scale={1.1} color={c.background.silkColor || "#FA9A84"} noiseIntensity={0.8} rotation={0.3} />
          </Suspense>
        </div>
      )}

      {showLoading && <LoadingScreen onComplete={handleLoadingComplete} />}

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={isReady || !c.background.showLoadingScreen ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center justify-center lg:max-w-4xl min-h-[calc(100dvh-5rem)] sm:min-h-[calc(100dvh-8rem)]"
        style={{ color: palette.body }}
      >
        <AnimatePresence mode="wait">
          {flowState === "question" && (
            <motion.div
              key="question-box"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <ProposalCard deco={c.decorations}>
              <div className="relative z-10 w-full space-y-6 pt-2 sm:space-y-9 sm:pt-3">
                <ProposalIntroSection c={c.intro} />

                {c.letter.show && (
                <div className="mx-auto max-w-xl space-y-4 px-1 py-6 sm:space-y-5 sm:px-2 sm:py-9">
                  {c.letter.quote && (
                  <figure
                    className="rounded-md border px-4 py-3.5 sm:rounded-lg sm:px-5 sm:py-4"
                    style={{
                      background: INNER_SURFACE,
                      borderColor: BORDER_SOFT,
                    }}
                  >
                    <blockquote>
                      <p className={`font-goudy-italic whitespace-pre-line ${sectionType.textSnug}`} style={{ color: palette.body }}>
                        {r(c.letter.quote)}
                      </p>
                    </blockquote>
                  </figure>
                  )}

                  <div
                    className={`font-goudy-italic space-y-3 text-pretty sm:space-y-3.5 ${sectionType.textRelaxed}`}
                    style={{ color: palette.body }}
                  >
                    {paragraphs(r(c.letter.text)).map((p, i) => (
                      <p key={i} className="whitespace-pre-line">{p}</p>
                    ))}
                    {c.letter.ask && (
                    <p
                      className={`${cinzel.className} ${sectionType.label} font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] md:tracking-[0.16em]`}
                      style={{ color: palette.heading }}
                    >
                      {r(c.letter.ask)}
                    </p>
                    )}
                  </div>
                </div>
                )}

                <ProposalAskSection
                  q={c.question}
                  roleSingular={roleSingular}
                  description={role.description}
                  coAttendants={coAttendants}
                  onYes={() => setFlowState("yes_details")}
                  onNo={() => setFlowState("no_clicked")}
                />
              </div>
              </ProposalCard>
            </motion.div>
          )}

          {flowState === "yes_details" && (
            <motion.form
              key="yes-form"
              onSubmit={handleYesSubmit}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
            >
              <ProposalCard deco={c.decorations}>
              <div className="relative z-10 w-full space-y-4 py-1 sm:space-y-6 sm:py-3">
                <ProposalFlowHeader
                  icon={<Check className="h-6 w-6 text-emerald-600" />}
                  iconClassName="border border-emerald-200/80 bg-emerald-50/90"
                  main={r(c.accepted.title)}
                  script={r(c.accepted.script)}
                />

                {c.accepted.subheader && <ProposalFlowSubheader>{r(c.accepted.subheader)}</ProposalFlowSubheader>}

                <ProposalFlowBody className="mb-2 max-w-md text-center sm:mb-3">
                  {r(c.accepted.text)}
                </ProposalFlowBody>

                <p
                  className={`font-goudy-italic mx-auto mb-1 max-w-md text-center ${sectionType.textSnug}`}
                  style={{ color: palette.bodySoft }}
                >
                  {r(c.accepted.nameHint)}
                </p>

                <div className="mx-auto max-w-md text-left">
                  <label className={`${cinzel.className} mb-2 block text-[10px] font-semibold tracking-[0.16em] uppercase sm:text-[12px]`} style={labelStyle(palette.label)}>
                    {c.accepted.nameLabel} <span style={{ color: palette.accent }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={c.accepted.namePlaceholder}
                    value={preferredName}
                    onChange={(e) => setPreferredName(e.target.value)}
                    className="font-goudy-italic w-full rounded-xl px-4 py-2.5 text-xs transition-all focus:outline-none focus:ring-2 sm:py-3 sm:text-sm"
                    style={{
                      color: palette.body,
                      backgroundColor: INNER_SURFACE,
                      border: `1px solid ${BORDER_SOFT}`,
                      boxShadow: "inset 0 1px 2px color-mix(in srgb, var(--color-motif-deep) 6%, transparent)",
                    }}
                  />
                  {validationError && (
                    <p className="mt-2 flex items-center gap-1 text-xs font-medium text-rose-500">
                      <span>⚠️</span> {validationError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-center pt-4">
                  <DividerLine className="w-full max-w-md" />
                </div>
                <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`${primaryBtnClass} flex-1`}
                    style={primaryBtnStyle}
                  >
                    {submitting ? "Saving..." : c.accepted.submitLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlowState("question")}
                    className={secondaryBtnClass}
                    style={secondaryBtnStyle}
                  >
                    {c.accepted.cancelLabel}
                  </button>
                </div>
              </div>
              </ProposalCard>
            </motion.form>
          )}

          {flowState === "yes_submitted" && (
            <motion.div
              key="yes-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <ProposalCard deco={c.decorations}>
              <div className="relative z-10 space-y-4">
                <ProposalFlowHeader
                  animated
                  icon={<Sparkles className="h-8 w-8" style={{ color: palette.heading }} />}
                  iconClassName=""
                  iconStyle={{
                    color: palette.heading,
                    border: `1px solid ${BORDER_SOFT}`,
                    backgroundColor: INNER_SURFACE,
                    boxShadow: "0 8px 24px rgba(45, 67, 79, 0.08)",
                  }}
                  main={r(c.acceptedDone.title)}
                  script={r(c.acceptedDone.script)}
                />

                {c.acceptedDone.subheader && <ProposalFlowSubheader>{r(c.acceptedDone.subheader)}</ProposalFlowSubheader>}

                <div
                  className="mx-auto mb-2 max-w-sm rounded-2xl px-6 py-4 shadow-sm backdrop-blur-sm sm:mb-4"
                  style={{ border: `1px solid ${BORDER_SOFT}`, backgroundColor: INNER_SURFACE }}
                >
                  <span
                    className={`${cinzel.className} mb-1 block text-[10px] font-semibold tracking-[0.16em] uppercase sm:text-[12px]`}
                    style={labelStyle(palette.label)}
                  >
                    {c.acceptedDone.nameLabel}
                  </span>
                  <p
                    className={`font-goudy-italic ${sectionType.text} font-medium`}
                    style={{ ...nameStyle, color: palette.heading }}
                  >
                    {preferredName}
                  </p>
                  <span
                    className={`${cinzel.className} mt-2 block text-[10px] font-semibold tracking-[0.14em] uppercase sm:text-[11px]`}
                    style={{ color: palette.bodySoft }}
                  >
                    {r(c.acceptedDone.roleLine)}
                  </span>
                </div>

                <ProposalFlowBody className="mb-8 max-w-md text-center sm:mb-10">
                  {r(c.acceptedDone.text)}
                </ProposalFlowBody>

                <div className="flex items-center justify-center pb-2 sm:pb-3">
                  <DividerLine className="w-full max-w-md" />
                </div>

                <Link
                  href="/"
                  className={`${primaryBtnClass} mx-auto inline-block w-full max-w-sm`}
                  style={primaryBtnStyle}
                >
                  {c.acceptedDone.buttonLabel}
                </Link>
              </div>
              </ProposalCard>
            </motion.div>
          )}

          {flowState === "no_clicked" && (
            <motion.div
              key="no-confirm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <ProposalCard deco={c.decorations}>
              <div className="relative z-10 space-y-4">
                <ProposalFlowHeader
                  icon={<X className="h-6 w-6 text-rose-500" />}
                  iconClassName="border border-rose-200/80 bg-rose-50/90"
                  main={r(c.declined.title)}
                  script={r(c.declined.script)}
                />

                {c.declined.subheader && <ProposalFlowSubheader>{r(c.declined.subheader)}</ProposalFlowSubheader>}

                <ProposalFlowBody className="mb-8 max-w-lg text-center sm:mb-10">
                  {r(c.declined.text)}
                </ProposalFlowBody>

                <div className="flex items-center justify-center pt-4">
                  <DividerLine className="w-full max-w-md" />
                </div>
                <div className="mx-auto flex max-w-xs flex-col gap-3 sm:max-w-md sm:flex-row">
                  <button
                    onClick={handleNoSubmit}
                    disabled={submitting}
                    className={`${cinzel.className} flex-1 cursor-pointer rounded-sm border border-rose-500 bg-rose-500 px-8 py-4 text-[11px] font-semibold tracking-[0.18em] text-white uppercase shadow-md transition-all duration-300 hover:border-rose-600 hover:bg-rose-600 disabled:opacity-50`}
                  >
                    {submitting ? "Sending..." : c.declined.submitLabel}
                  </button>
                  <button
                    onClick={() => setFlowState("question")}
                    className={secondaryBtnClass}
                    style={secondaryBtnStyle}
                  >
                    {c.declined.backLabel}
                  </button>
                </div>
              </div>
              </ProposalCard>
            </motion.div>
          )}

          {flowState === "no_submitted" && (
            <motion.div
              key="no-submitted-box"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <ProposalCard deco={c.decorations}>
              <div className="relative z-10 space-y-4">
                <ProposalFlowHeader
                  icon={<Heart className="h-6 w-6" style={{ color: palette.heading }} />}
                  iconStyle={{
                    color: palette.heading,
                    border: `1px solid ${BORDER_SOFT}`,
                    backgroundColor: INNER_SURFACE,
                  }}
                  main={r(c.declinedDone.title)}
                  script={r(c.declinedDone.script)}
                />

                {c.declinedDone.subheader && <ProposalFlowSubheader>{r(c.declinedDone.subheader)}</ProposalFlowSubheader>}

                <ProposalFlowBody className="mb-6 max-w-md text-center sm:mb-8">
                  {r(c.declinedDone.text)}
                </ProposalFlowBody>

                <div className="flex items-center justify-center pb-2 sm:pb-3">
                  <DividerLine className="w-full max-w-md" />
                </div>

                <Link
                  href="/"
                  className={`${secondaryBtnClass} mx-auto inline-block w-full max-w-sm`}
                  style={secondaryBtnStyle}
                >
                  {c.declinedDone.buttonLabel}
                </Link>
              </div>
              </ProposalCard>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
