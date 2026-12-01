"use client"

import { useState } from "react"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import { useSiteConfig } from "@/hooks/use-site-config"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"
import Image from "next/image"
import { Check, Copy, Download, ExternalLink } from "lucide-react"
import { normalizeRegistry } from "@/lib/registry-content"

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
const READABLE_SHADOW = "0 1px 3px rgba(0,0,0,0.55), 0 2px 10px rgba(0,0,0,0.35)"

const outsideDividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.55), transparent)",
} as const

const ct = {
  body: sectionType.text,
  bodyLg: sectionType.textRelaxed,
  label: sectionType.label,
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

function RegistryTitle({ title, script }: { title: string; script: string }) {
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

const pillBase = `${cinzel.className} inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 ${sectionType.label} font-semibold uppercase tracking-[0.14em] transition-all duration-300`
const pillStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.12)",
  borderColor: "rgba(255, 255, 255, 0.45)",
  color: OUTSIDE_TEXT,
  textShadow: READABLE_SHADOW,
} as const

export function Registry() {
  const siteConfig = useSiteConfig()
  const content = normalizeRegistry(siteConfig.registry)
  const methods = content.methods.filter((m) => !m.hidden && (m.label || m.image || m.accountNumber))
  const [activeIndex, setActiveIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const active = methods[Math.min(activeIndex, methods.length - 1)]
  const { brideNickname, groomNickname } = siteConfig.couple
  const names = content.closing.names.trim() || `${groomNickname} and ${brideNickname}`

  const copyNumber = async () => {
    if (!active?.accountNumber) return
    try {
      await navigator.clipboard.writeText(active.accountNumber.replace(/\s+/g, ""))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <section
      id="registry"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-10 bg-transparent pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14`}
    >
      <div className="relative z-20 mx-auto max-w-3xl px-4 @container/registry sm:px-6 md:px-8">
        <div className="relative z-20 px-6 text-center sm:px-10 md:px-12">
          <div className="mx-auto mb-5 sm:mb-6 md:mb-7">
            <OutsideDivider />
          </div>
          <div className="mx-auto mt-2 sm:mt-3 md:mt-4">
            <RegistryTitle title={content.title} script={content.script} />
          </div>
          {content.intro && (
            <p
              className={`font-goudy-italic mx-auto mt-4 max-w-2xl whitespace-pre-line px-2 sm:mt-5 md:mt-6 ${ct.bodyLg}`}
              style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}
            >
              {content.intro}
            </p>
          )}
          <div className="flex items-center justify-center pt-3 sm:pt-4">
            <span className="h-px w-16 sm:w-24 md:w-32 bg-white/50" />
          </div>
        </div>

        {active && (
          <div className="mt-6 text-center sm:mt-8 md:mt-10">
            {methods.length > 1 && (
              <div className="mb-5 flex flex-wrap items-center justify-center gap-2 sm:mb-6" role="tablist">
                {methods.map((item, i) => {
                  const isActive = item === active
                  return (
                    <button
                      key={`${item.label}-${i}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveIndex(i)
                        setCopied(false)
                      }}
                      className={`${cinzel.className} rounded-sm border px-4 py-2 ${sectionType.label} font-semibold uppercase tracking-[0.16em] transition-all duration-300 sm:px-5 sm:py-2.5 sm:tracking-[0.2em]`}
                      style={
                        isActive
                          ? {
                              backgroundColor: "rgba(255, 255, 255, 0.92)",
                              borderColor: "rgba(255, 255, 255, 0.95)",
                              color: "var(--color-welcome-navy)",
                            }
                          : pillStyle
                      }
                    >
                      {item.label || `Option ${i + 1}`}
                    </button>
                  )
                })}
              </div>
            )}

            {active.label && (
              <p
                className={`${cinzel.className} ${ct.label} mb-4 font-semibold uppercase tracking-[0.18em] sm:mb-5`}
                style={{ color: OUTSIDE_TEXT, textShadow: READABLE_SHADOW }}
              >
                {active.label}
              </p>
            )}

            {active.image && (
              <div className="mx-auto mb-4 inline-flex sm:mb-5">
                <div className="relative h-44 w-44 rounded-xl bg-white p-2 shadow-lg sm:h-52 sm:w-52 md:h-56 md:w-56">
                  <Image
                    src={active.image}
                    alt={`${active.label} QR code`}
                    fill
                    className="rounded-lg object-contain p-2"
                    sizes="(max-width: 640px) 176px, 224px"
                  />
                </div>
              </div>
            )}

            {(active.accountName || active.accountNumber) && (
              <div className="mx-auto max-w-sm">
                {content.accountLabel && (
                  <p
                    className={`${cinzel.className} ${ct.label} mb-1 font-semibold uppercase tracking-[0.14em]`}
                    style={{ color: OUTSIDE_TEXT, textShadow: READABLE_SHADOW }}
                  >
                    {content.accountLabel}
                  </p>
                )}
                {active.accountName && (
                  <p className={`font-goudy-italic ${ct.bodyLg}`} style={{ color: OUTSIDE_TEXT, textShadow: READABLE_SHADOW }}>
                    {active.accountName}
                  </p>
                )}
                {active.accountNumber && (
                  <p className={`font-goudy-italic ${ct.bodyLg} tracking-wide`} style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}>
                    {active.accountNumber}
                  </p>
                )}
              </div>
            )}

            {((content.showCopyButton && active.accountNumber) || (content.showSaveQr && active.image) || active.link) && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {content.showCopyButton && active.accountNumber && (
                  <button type="button" onClick={copyNumber} className={pillBase} style={pillStyle}>
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy number"}
                  </button>
                )}
                {content.showSaveQr && active.image && (
                  <a href={active.image} download={`${active.label || "gift"}-qr`} target="_blank" rel="noopener noreferrer" className={pillBase} style={pillStyle}>
                    <Download className="h-3.5 w-3.5" /> Save QR
                  </a>
                )}
                {active.link && (
                  <a href={active.link} target="_blank" rel="noopener noreferrer" className={pillBase} style={pillStyle}>
                    <ExternalLink className="h-3.5 w-3.5" /> {active.linkLabel || "Open"}
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {content.closing.show && (
          <div className="mt-6 space-y-2 text-center sm:mt-8">
            {content.closing.thanks && (
              <p className={`font-goudy-italic ${ct.body}`} style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}>
                {content.closing.thanks}
              </p>
            )}
            <p className={`font-goudy-italic ${ct.body} italic`} style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}>
              {content.closing.signoff}
              {content.closing.signoff && <br />}
              {names}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
