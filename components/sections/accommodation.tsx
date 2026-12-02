"use client"

import type React from "react"
import { useMemo } from "react"
import { motion } from "motion/react"
import { MessageCircle, Phone } from "lucide-react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"
import { normalizeAccommodation } from "@/lib/accommodation-content"
import {
  Block,
  OrnamentalDivider,
  aboveTheBeyond,
  blockId,
  cardStyle,
  cinzel,
  palette,
  theSeasons,
} from "@/components/sections/accommodation-parts"

/** Accommodation & Travel — all content from dashboard → Page Content → Accommodation. */

function Eyebrow({ text }: { text: string }) {
  const line = (dir: "right" | "left") => ({
    background: `linear-gradient(to ${dir}, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))`,
  })
  return (
    <div className="flex items-center justify-center gap-2.5 pt-1 sm:gap-3.5 sm:pt-1.5">
      <span className="h-px w-5 sm:w-7 md:w-9" style={line("right")} aria-hidden />
      <p
        className={`${cinzel.className} ${sectionType.label} shrink-0 py-0.5 font-semibold uppercase leading-normal tracking-[0.28em] min-[400px]:tracking-[0.32em] sm:tracking-[0.38em]`}
        style={{ color: palette.heading }}
      >
        {text}
      </p>
      <span className="h-px w-5 sm:w-7 md:w-9" style={line("left")} aria-hidden />
    </div>
  )
}

/**
 * The title always fits its card: the size is capped by the card's width (container units)
 * and by its longest word, so a long word like "ACCOMMODATION" never runs past the edges.
 */
function fitSize(text: string, base: string, perChar: number, room = 94) {
  const longest = Math.max(4, ...text.split(/\s+/).map((w) => w.length))
  return `min(${base}, ${(room / (longest * perChar)).toFixed(2)}cqi)`
}

function Title({ title, script }: { title: string; script: string }) {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center [overflow-wrap:anywhere]"
      style={
        {
          "--title-size": layeredSectionTitleSize.main,
          "--script-size": layeredSectionTitleSize.script,
          "--script-overlap": layeredSectionTitleSize.overlap,
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em]`}
        // caps + wide tracking ≈ 0.86em per letter
        style={{ fontSize: fitSize(title, "var(--title-size)", 0.86), color: palette.heading }}
      >
        {title}
      </span>
      {script && (
        <>
          <span
            aria-hidden
            className={`${aboveTheBeyond.className} relative z-10 mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9]`}
            style={{
              marginTop: "var(--script-overlap)",
              // the script line is read as a whole, so fit its full length (≈ 0.42em per letter)
              fontSize: `min(var(--script-size), ${(94 / (Math.max(10, script.length) * 0.42)).toFixed(2)}cqi)`,
              color: palette.accent,
              textShadow:
                "0 1px 0 color-mix(in srgb, var(--color-welcome-bg) 95%, white), 0 0 10px color-mix(in srgb, var(--color-welcome-bg) 65%, white)",
            }}
          >
            {script}
          </span>
          <span className="sr-only">{script}</span>
        </>
      )}
    </h2>
  )
}

export function Accommodation() {
  const siteConfig = useSiteConfig()
  const c = useMemo(() => normalizeAccommodation(siteConfig.accommodation), [siteConfig.accommodation])
  // keep each block's position so jump links and numbers match what's shown
  const blocks = c.blocks.map((b, i) => ({ b, i })).filter(({ b }) => !b.hidden && b.title.trim())
  const tel = c.contact.phone.trim() ? `tel:${c.contact.phone.replace(/[^\d+]/g, "")}` : ""

  return (
    <section
      id="accommodation"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative px-3 py-5 sm:px-5 sm:py-7 md:px-6 md:py-9`}
    >
      <div className="relative mx-auto w-full max-w-xl sm:max-w-2xl md:max-w-3xl">
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.65, ease: [0.22, 0.61, 0.36, 1] }}
          className="relative min-w-0 overflow-hidden rounded-lg border pb-10 sm:rounded-xl sm:pb-12 md:rounded-2xl md:pb-14"
          style={cardStyle}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-5 top-0 z-10 h-px sm:inset-x-8"
            style={{ background: "linear-gradient(to right, transparent, var(--color-motif-yellow), transparent)" }}
          />

          {/* Cover photo */}
          {c.coverImage && (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" src={c.coverImage} alt="" className="aspect-[16/7] w-full object-cover sm:aspect-[16/6]" />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--color-welcome-bg)] to-transparent" aria-hidden />
            </div>
          )}

          <div className="px-4 pt-6 sm:px-7 sm:pt-7 md:px-8 md:pt-8">
            {/* Header */}
            {/* @container: the title sizes itself to this header's width */}
            <header className="@container relative space-y-3 px-1 pt-2 pb-2 text-center sm:space-y-3.5 sm:px-2 sm:pt-3 md:space-y-4 md:pt-4">
              {c.eyebrow && <Eyebrow text={c.eyebrow} />}
              <Title title={c.title} script={c.script} />
              {c.intro && (
                <p className={`font-goudy-italic mx-auto max-w-lg whitespace-pre-line px-1 pt-1 sm:px-2 sm:pt-2 ${sectionType.textRelaxed}`} style={{ color: palette.body }}>
                  {c.intro}
                </p>
              )}

              {/* Jump links to each chapter */}
              {c.showJumpLinks && blocks.length > 1 && (
                <nav aria-label="Accommodation chapters" className="flex flex-wrap justify-center gap-1.5 pt-2 sm:gap-2">
                  {blocks.map(({ b, i }, n) => (
                    <a
                      key={i}
                      href={`#${blockId(i)}`}
                      className={`${cinzel.className} inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-white/70 sm:text-[0.65rem]`}
                      style={{ color: palette.heading, borderColor: "color-mix(in srgb, var(--color-motif-deep) 18%, transparent)" }}
                    >
                      {c.numbered && <span style={{ color: palette.accent }}>{String(n + 1).padStart(2, "0")}</span>}
                      {b.title}
                    </a>
                  ))}
                </nav>
              )}

              <div className="pt-2 sm:pt-2.5">
                <OrnamentalDivider />
              </div>
            </header>

            {/* Chapters */}
            <div className="relative mx-0 pt-6 sm:mx-4 sm:pt-8 md:mx-6 md:pt-10">
              {blocks.map(({ b, i }, n) => (
                <div key={i}>
                  {n > 0 && (
                    <div className="py-6 sm:py-7 md:py-8">
                      <OrnamentalDivider />
                    </div>
                  )}
                  <Block block={b} index={i} number={c.numbered ? String(n + 1).padStart(2, "0") : undefined} />
                </div>
              ))}

              {/* Contact */}
              {c.contact.show && (c.contact.name || c.contact.phone) && (
                <div
                  className="mt-8 flex flex-col items-center gap-3 rounded-lg border px-4 py-4 text-center sm:mt-10 sm:flex-row sm:text-left"
                  style={{
                    background: "color-mix(in srgb, var(--color-welcome-green) 7%, var(--color-welcome-bg-soft))",
                    borderColor: "color-mix(in srgb, var(--color-welcome-green) 22%, transparent)",
                  }}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: palette.accent, color: "var(--color-welcome-bg)" }}>
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    {c.contact.label && (
                      <p className={`${cinzel.className} ${sectionType.label} font-semibold uppercase tracking-[0.16em]`} style={{ color: palette.label }}>
                        {c.contact.label}
                      </p>
                    )}
                    <p className={`${cinzel.className} font-semibold`} style={{ color: palette.heading }}>{c.contact.name}</p>
                    {c.contact.note && <p className={`font-goudy-italic ${sectionType.textSnug}`} style={{ color: palette.body }}>{c.contact.note}</p>}
                  </div>
                  {tel && (
                    <a
                      href={tel}
                      className={`${cinzel.className} ${sectionType.label} inline-flex shrink-0 items-center gap-1.5 rounded-sm px-4 py-2 font-semibold uppercase tracking-[0.14em] shadow-sm transition-transform hover:-translate-y-0.5`}
                      style={{ background: palette.accent, color: "var(--color-welcome-bg)" }}
                    >
                      <Phone className="h-3.5 w-3.5" /> {c.contact.phone}
                    </a>
                  )}
                </div>
              )}

              {/* Sign-off */}
              {c.closing.show && (c.closing.script || c.closing.line) && (
                <footer className="mt-8 space-y-2 px-1 pt-6 text-center sm:mt-10 sm:space-y-2.5 sm:px-2 sm:pt-7 md:mt-12 md:pt-8">
                  <div className="pb-4 sm:pb-5">
                    <OrnamentalDivider />
                  </div>
                  {c.closing.script && (
                    <p
                      className={`${aboveTheBeyond.className} ${sectionType.script}`}
                      style={{ color: palette.accent, textShadow: "0 1px 0 color-mix(in srgb, var(--color-welcome-bg) 90%, white)" }}
                    >
                      {c.closing.script}
                    </p>
                  )}
                  {c.closing.line && (
                    <p className={`${cinzel.className} ${sectionType.label} font-semibold uppercase tracking-[0.2em] sm:tracking-[0.24em]`} style={{ color: palette.label }}>
                      {c.closing.line}
                    </p>
                  )}
                </footer>
              )}
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  )
}
