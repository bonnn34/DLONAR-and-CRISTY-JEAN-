"use client"

import { useCallback, useState, useMemo, type CSSProperties } from "react"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import { useSiteConfig } from "@/hooks/use-site-config"
import { parseWeddingDate } from "@/lib/wedding-date"
import { splitVenueLines } from "@/lib/utils"
import { TitleArt } from "@/components/title-art"
import { SceneBackdrop } from "@/components/scene-backdrop"
import { normalizeHero } from "@/lib/intro-content"

const HERO_TEXT = "var(--color-motif-cream)"
const HERO_TEXT_MUTED = "rgba(255, 246, 233, 0.9)"
const HERO_TITLE_SHADOW = "0 2px 10px rgba(0, 0, 0, 0.65)"
const COUPLE_NAME_ASPECT = 1708 / 920 // public/decoration/coupleNamenew — corrected from the image once loaded

const cinzel = Cinzel({
  subsets: ["latin"],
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

const heroDividerLineStyle: CSSProperties = {
  background:
    "linear-gradient(to right, transparent, rgba(255, 246, 233, 0.45), transparent)",
}

function HeroDivider() {
  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2">
      <span className="h-px w-6 sm:w-10 md:w-12" style={heroDividerLineStyle} />
      <span className="h-0.5 w-0.5 rounded-full bg-motif-cream/50 sm:h-1 sm:w-1" aria-hidden />
      <span
        className="h-px w-6 sm:w-10 md:w-12"
        style={{
          background:
            "linear-gradient(to left, transparent, rgba(255, 246, 233, 0.45), transparent)",
        }}
      />
    </div>
  )
}

function HeroCoupleLabel({ groom, bride }: { groom: string; bride: string }) {
  const lineStyle: CSSProperties = {
    background: "linear-gradient(to right, transparent, rgba(255, 246, 233, 0.4))",
  }

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
      <span className="h-px w-5 sm:w-7 md:w-9" style={lineStyle} aria-hidden />
      <p
        className={`${cinzel.className} shrink-0 py-0.5 text-[0.525rem] font-semibold uppercase leading-normal tracking-[0.34em] min-[400px]:text-[0.55rem] min-[400px]:tracking-[0.38em] sm:text-[0.575rem] sm:tracking-[0.44em]`}
        style={{ color: HERO_TEXT, textShadow: HERO_TITLE_SHADOW }}
      >
        {groom}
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
            "linear-gradient(to left, transparent, rgba(255, 246, 233, 0.4))",
        }}
        aria-hidden
      />
    </div>
  )
}

export function Hero() {
  const siteConfig = useSiteConfig()
  const c = useMemo(() => normalizeHero(siteConfig.hero), [siteConfig.hero])
  // Content fades in once the first background photo is ready (immediately for plain/marquee)
  const [bgReady, setBgReady] = useState(false)
  const markReady = useCallback(() => setBgReady(true), [])
  const isVisible = bgReady

  const groomName = siteConfig.couple.groomNickname || siteConfig.couple.groom
  const brideName = siteConfig.couple.brideNickname || siteConfig.couple.bride

  const parsedDate = useMemo(
    () => parseWeddingDate(siteConfig.ceremony.date ?? siteConfig.wedding.date),
    [siteConfig.ceremony.date, siteConfig.wedding.date],
  )
  const weddingMonth = parsedDate.month
  const weddingDayNumber = parsedDate.day
  const weddingYear = parsedDate.year
  const ceremonyDayShort = (
    siteConfig.ceremony.day ?? parsedDate.dayOfWeek
  ).slice(0, 3).toUpperCase()
  const ceremonyTime = siteConfig.ceremony.time ?? siteConfig.wedding.time
  const venueLines = useMemo(
    () => splitVenueLines(siteConfig.wedding.venue),
    [siteConfig.wedding.venue],
  )

  return (
    <section
      id="home"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative min-h-screen flex items-center justify-center overflow-hidden bg-motif-deep`}
    >
      <div className="absolute inset-0 w-full h-full">
        {/* Background: marquee photos, plain colours or a slideshow (dashboard → Page Content → Hero) */}
        <SceneBackdrop bg={c.backdrop} onReady={markReady} />
        {/* Linear gradient overlays — improve text readability across the hero */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/50 to-black/55 z-0"
          style={{ opacity: c.overlay === "light" ? 0.45 : c.overlay === "dark" ? 1 : 0.8 }}
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent z-0"
          style={{ opacity: c.overlay === "light" ? 0.6 : c.overlay === "dark" ? 1.25 : 1 }}
        />
        <div className="absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-black/50 to-transparent z-0" />
      </div>


      <div className="relative z-10 w-full container mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex flex-col items-center justify-center min-h-screen pt-14 sm:pt-16 pb-12 sm:pb-16">
        <div
          className={`w-full max-w-4xl flex flex-col items-center gap-3 sm:gap-4 md:gap-5 transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* tagline sits a little lower, clear of the navbar */}
          <div className="w-full space-y-1.5 sm:space-y-2 mt-8 sm:mt-10 md:mt-12">
            <HeroDivider />

            {/* Tagline */}
            {c.showTagline && c.tagline && (
            <p
              className="font-goudy-italic text-sm sm:text-base md:text-lg lg:text-xl leading-snug sm:leading-relaxed text-center max-w-lg mx-auto"
              style={{ color: HERO_TEXT_MUTED, textShadow: HERO_TITLE_SHADOW }}
            >
              {c.tagline}
            </p>
            )}
          </div>


          {/* Couple Names — uploaded image (tinted cream) or text in a chosen font */}
          <div className="relative w-full max-w-[min(90vw,22rem)] sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto flex justify-center">
            <TitleArt
              art={c.names}
              color="var(--color-motif-cream)"
              label={`${brideName} and ${groomName}`}
              aspect={COUPLE_NAME_ASPECT}
              className="w-full"
              imageFilter="drop-shadow(0 2px 28px rgba(0,0,0,0.75))"
              textClassName="text-center text-[clamp(3rem,13vw,6.5rem)]"
              textStyle={{ textShadow: "0 2px 24px rgba(0,0,0,0.7)" }}
            />
          </div>

          {/* Date & Time block */}
          {c.showDate && (
          <div className="w-full max-w-2xl mx-auto">
            <div
              className="flex flex-col items-center gap-1.5 sm:gap-2.5 md:gap-3"
              style={{ color: HERO_TEXT_MUTED, textShadow: "0 4px 16px rgba(0,0,0,0.6)" }}
            >
              <span
                className={`${cinzel.className} text-[0.65rem] sm:text-xs md:text-sm uppercase tracking-[0.4em] sm:tracking-[0.5em] font-light text-motif-cream`}
                style={{ textShadow: "0 2px 14px color-mix(in srgb, var(--color-motif-deep) 65%, transparent)" }}
              >
                {weddingMonth}
              </span>

              <div className="flex w-full items-center gap-2 sm:gap-4 md:gap-5">
                {/* Day of week & divider */}
              <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2.5">
                  <span className="h-[0.5px] flex-1 bg-motif-cream/45" />
                  <span
                    className={`${cinzel.className} text-[0.6rem] sm:text-[0.7rem] md:text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] font-light text-motif-cream`}
                    style={{ textShadow: "0 2px 14px color-mix(in srgb, var(--color-motif-deep) 65%, transparent)" }}
                  >
                    {ceremonyDayShort}
                  </span>
                  <span className="h-[0.5px] w-6 sm:w-8 md:w-10 bg-motif-cream/45" />
                </div>

                {/* Day number */}
                <div className="relative flex items-center justify-center px-3 sm:px-4 md:px-5">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 mx-auto h-[70%] max-h-[180px] w-[100px] sm:w-[140px] md:w-[170px] rounded-full bg-gradient-to-b from-motif-soft/40 via-motif-soft/30 to-transparent blur-[28px] opacity-80"
                  />
                  <span
                    className={`${cinzel.className} relative text-[4rem] sm:text-[5.5rem] md:text-[6.5rem] lg:text-[7rem] font-light leading-none tracking-wider text-motif-cream`}
                    style={{
                      textShadow: "0 0 22px var(--color-motif-cream), 0 0 40px color-mix(in srgb, var(--color-motif-cream) 70%, transparent)",
                      filter: "drop-shadow(0 0 26px color-mix(in srgb, var(--color-motif-cream) 65%, transparent))",
                    }}
                  >
                    {weddingDayNumber}
                  </span>
                </div>

                {/* Time */}
                <div className="flex flex-1 items-center gap-1.5 sm:gap-2.5">
                  <span className="h-[0.5px] w-6 sm:w-8 md:w-10 bg-motif-cream/45" />
                  <span
                    className={`${cinzel.className} text-[0.6rem] sm:text-[0.7rem] md:text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] font-light text-motif-cream`}
                    style={{ textShadow: "0 2px 14px color-mix(in srgb, var(--color-motif-deep) 65%, transparent)" }}
                  >
                    {ceremonyTime.split(",")[0]}
                  </span>
                  <span className="h-[0.5px] flex-1 bg-motif-cream/45" />
                </div>
              </div>

              <span
                className={`${cinzel.className} text-[0.65rem] sm:text-xs md:text-sm uppercase tracking-[0.4em] sm:tracking-[0.5em] font-light text-motif-cream`}
                style={{ textShadow: "0 2px 14px color-mix(in srgb, var(--color-motif-deep) 65%, transparent)" }}
              >
                {weddingYear}
              </span>
            </div>
          </div>

          )}

          {/* Venue */}
          {c.showVenue && (
          <div className="flex flex-col items-center gap-0.5 sm:gap-1 text-center">
            {venueLines[0] ? (
              <p
                className={`${cinzel.className} text-xs sm:text-sm md:text-base lg:text-lg uppercase tracking-[0.22em] sm:tracking-[0.26em] md:tracking-[0.3em] text-motif-cream font-medium`}
                style={{ textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}
              >
                {venueLines[0]}
              </p>
            ) : null}
            {venueLines.slice(1).map((line) => (
              <p
                key={line}
                className="font-goudy-italic text-sm sm:text-base md:text-lg italic normal-case tracking-normal text-motif-cream/95 font-normal"
                style={{ textShadow: "0 2px 14px rgba(0,0,0,0.85)" }}
              >
                {line}
              </p>
            ))}
          </div>

          )}

          <div className="w-full pt-1 sm:pt-2">
            <HeroDivider />
          </div>

          {/* Call-to-action section */}
          <div className="flex flex-col gap-3 sm:gap-4 items-center max-w-2xl mx-auto w-full px-4">
            {c.showClosing && c.closing && (
            <p
              className="font-goudy-italic text-sm sm:text-base md:text-lg leading-relaxed text-center px-2"
              style={{ color: HERO_TEXT_MUTED, textShadow: HERO_TITLE_SHADOW }}
            >
              {c.closing}
            </p>
            )}

            {c.showButton && c.buttonLabel && (
            <div className="w-full flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch">
              <a
                href={/^(#[\w-]+|https?:\/\/)/.test(c.buttonLink) ? c.buttonLink : "#guest-list"}
                className={`${cinzel.className} group relative flex-1 sm:min-w-[200px] md:min-w-[220px] rounded-sm border overflow-hidden transition-all duration-300 hover:-translate-y-0.5 focus-visible:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
                style={{
                  backgroundColor: "var(--color-welcome-green)",
                  borderColor:
                    "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
                  color: "var(--color-welcome-bg)",
                  boxShadow:
                    "0 10px 24px color-mix(in srgb, var(--color-motif-deep) 25%, transparent)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--color-welcome-navy)"
                  e.currentTarget.style.borderColor = "var(--color-welcome-green)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--color-welcome-green)"
                  e.currentTarget.style.borderColor =
                    "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)"
                }}
              >
                <span
                  className="relative z-10 inline-flex h-full min-h-[3rem] sm:min-h-[3.25rem] w-full items-center justify-center px-6 sm:px-8 text-[0.625rem] sm:text-[0.6875rem] md:text-xs font-semibold uppercase tracking-[0.24em] sm:tracking-[0.28em] md:tracking-[0.32em]"
                >
                  {c.buttonLabel}
                </span>
              </a>
            </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}