"use client"

import type { CSSProperties, ReactNode } from "react"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"

/** Shared look for the Snap & Share and Guest Gallery sections. */

export const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
})

export const theSeasons = localFont({
  src: "../../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

export const aboveTheBeyond = localFont({
  src: "../../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

export const OUTSIDE_TEXT = "var(--color-on-silk, #FFFFFF)"
export const OUTSIDE_TEXT_MUTED = "color-mix(in srgb, var(--color-on-silk, #FFFFFF) 88%, transparent)"
const OUTSIDE_TITLE_SHADOW = "0 2px 6px rgba(0, 0, 0, 0.28), 0 0 18px rgba(0, 0, 0, 0.12)"
export const READABLE_SHADOW = "0 1px 3px rgba(0,0,0,0.55), 0 2px 10px rgba(0,0,0,0.35)"

export const palette = {
  body: "var(--color-welcome-text)",
  heading: "var(--color-welcome-navy)",
  label: "var(--color-welcome-heading)",
  accent: "var(--color-welcome-green)",
} as const

export const ct = {
  body: sectionType.text,
  bodyLg: sectionType.textRelaxed,
  label: sectionType.label,
  cardTitle: `${sectionType.subheader} lg:text-xl`,
  btn: sectionType.label,
} as const

const cardStyle = {
  background: "var(--color-welcome-bg)",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

const outsideLine = "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.55), transparent)"
const insideLine =
  "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent), transparent)"

export function Divider({ inside = false }: { inside?: boolean }) {
  const line = { background: inside ? insideLine : outsideLine }
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span className="h-px w-6 sm:w-10" style={line} />
      <span
        className={`h-0.5 w-0.5 rounded-full sm:h-1 sm:w-1 ${inside ? "bg-motif-deep/45" : "bg-white/50"}`}
        aria-hidden
      />
      <span className="h-px w-6 rotate-180 sm:w-10" style={line} />
    </div>
  )
}

export function SectionTitle({ main, script }: { main: string; script: string }) {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": layeredSectionTitleSize.main,
          "--script-size": layeredSectionTitleSize.script,
        } as CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em] pb-1 sm:pb-1.5`}
        style={{ fontSize: "var(--title-size)", color: OUTSIDE_TEXT, textShadow: OUTSIDE_TITLE_SHADOW }}
      >
        {main}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
        style={{ fontSize: "var(--script-size)", color: OUTSIDE_TEXT_MUTED, textShadow: OUTSIDE_TITLE_SHADOW }}
      >
        {script}
      </span>
      <span className="sr-only">{script}</span>
    </h2>
  )
}

export function SectionHeader({ main, script, intro }: { main: string; script: string; intro?: ReactNode }) {
  return (
    <div className="relative z-20 px-6 text-center sm:px-10 md:px-12">
      <div className="mx-auto mb-5 sm:mb-6 md:mb-7">
        <Divider />
      </div>
      <div className="mx-auto mt-2 sm:mt-3 md:mt-4">
        <SectionTitle main={main} script={script} />
      </div>
      {intro && (
        <p
          className={`font-goudy-italic mx-auto mt-4 max-w-2xl px-2 sm:mt-5 md:mt-6 ${ct.bodyLg}`}
          style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}
        >
          {intro}
        </p>
      )}
      <div className="flex items-center justify-center pt-3 sm:pt-4">
        <span className="h-px w-16 bg-white/50 sm:w-24 md:w-32" />
      </div>
    </div>
  )
}

export function ContentCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border backdrop-blur-xl sm:rounded-2xl ${className}`}
      style={cardStyle}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white/35 via-white/8 to-transparent"
        aria-hidden
      />
      <div className="relative z-20 flex flex-col gap-2.5 px-4 py-4 sm:gap-3 sm:px-5 sm:py-5">
        {children}
      </div>
    </div>
  )
}

export function CardTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h3
      className={`${cinzel.className} ${ct.cardTitle} text-center font-semibold uppercase tracking-[0.08em] ${className}`}
      style={{ color: palette.heading }}
    >
      {children}
    </h3>
  )
}

export function CardText({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-goudy-italic ${ct.body} text-center ${className}`} style={{ color: palette.body }}>
      {children}
    </p>
  )
}

const buttonBase = `${cinzel.className} inline-flex items-center justify-center gap-1.5 rounded-sm border px-5 py-2.5 font-semibold uppercase tracking-[0.18em] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 sm:px-6 sm:py-3 sm:tracking-[0.2em] md:tracking-[0.22em] ${ct.btn}`

/** Filled button (green → navy on hover). `variant="outline"` is the light secondary style. */
export function PrimaryButton({
  onClick,
  children,
  className = "",
  variant = "solid",
  disabled = false,
  type = "button",
}: {
  onClick?: () => void
  children: ReactNode
  className?: string
  variant?: "solid" | "outline"
  disabled?: boolean
  type?: "button" | "submit"
}) {
  const solid = variant === "solid"
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${buttonBase} ${
        solid
          ? "border-[color-mix(in_srgb,var(--color-welcome-navy)_35%,transparent)] bg-[var(--color-welcome-green)] text-[var(--color-welcome-bg)] hover:border-[var(--color-welcome-green)] hover:bg-[var(--color-welcome-navy)]"
          : "border-[color-mix(in_srgb,var(--color-welcome-navy)_35%,transparent)] bg-[var(--color-welcome-bg)] text-[var(--color-welcome-navy)] hover:border-[var(--color-welcome-green)] hover:bg-[color-mix(in_srgb,var(--color-welcome-green)_12%,white)]"
      } ${className}`}
    >
      {children}
    </button>
  )
}

/** Fired after a guest uploads photos so the Guest Gallery refreshes. */
export const GUEST_PHOTOS_EVENT = "guest-photos:updated"
