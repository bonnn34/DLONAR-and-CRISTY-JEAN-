"use client"

import React from "react"
import localFont from "next/font/local"
import { motion } from "motion/react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useCornerDecorations } from "@/hooks/use-corner-decorations"
import type { Corner as DecorationCorner } from "@/lib/decorations"
import { CornerDecoration } from "@/components/corner-decoration"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"
import { VideoPlayer } from "@/components/video-player"
import type { VideoSectionContent } from "@/lib/video-content"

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

const CORNER_DECO_CLASS = "block h-auto w-auto max-w-[120px] sm:max-w-[160px] md:max-w-[220px] lg:max-w-[260px]"

function OrnamentalDivider() {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span
        className="h-px w-6 sm:w-10"
        style={{ background: "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent))" }}
      />
      <span className="h-0.5 w-0.5 rounded-full bg-motif-deep/45 sm:h-1 sm:w-1" aria-hidden />
      <span
        className="h-px w-6 sm:w-10"
        style={{ background: "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent))" }}
      />
    </div>
  )
}

function Corner({ src, className, corner }: { src: string; className: string; corner: DecorationCorner }) {
  if (!src) return null
  return (
    <div className={`pointer-events-none absolute ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <CornerDecoration corner={corner} loading="lazy" decoding="async" src={src} alt="" className={CORNER_DECO_CLASS} />
    </div>
  )
}

/**
 * A video section (Couple Video, Prewedding Film): titles, the video and a caption,
 * all from the dashboard group `group` (Page Content), falling back to `defaults`.
 */
export function VideoSection({
  id,
  group,
  defaults,
  bottomCorners = true,
}: {
  id: string
  group: string
  defaults: VideoSectionContent
  bottomCorners?: boolean
}) {
  const siteConfig = useSiteConfig() as unknown as Record<string, Partial<VideoSectionContent> | undefined>
  const c: VideoSectionContent = { ...defaults, ...(siteConfig[group] ?? {}) }
  const corners = useCornerDecorations()

  if (!c.video.trim()) return null

  return (
    <section
      id={id}
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative overflow-hidden px-4 pb-12 pt-10 sm:pb-14 sm:pt-12 md:pb-20 md:pt-16`}
      style={{ background: "var(--color-welcome-bg)" }}
    >
      <Corner corner="topLeft" src={corners.topLeft} className="left-0 top-0 z-10" />
      <Corner corner="topRight" src={corners.topRight} className="right-0 top-0 z-10" />
      {bottomCorners && <Corner corner="bottomLeft" src={corners.bottomLeft} className="bottom-0 left-0 z-10" />}
      {bottomCorners && <Corner corner="bottomRight" src={corners.bottomRight} className="bottom-0 right-0 z-10" />}

      <div className="relative z-20 mx-auto max-w-5xl">
        {/* Header */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mx-auto mb-5 sm:mb-6">
            <OrnamentalDivider />
          </div>
          {c.eyebrow && (
            <p
              className="mb-3 text-[0.6rem] font-semibold uppercase tracking-[0.38em] sm:text-[0.66rem]"
              style={{ color: "var(--color-welcome-green)", fontFamily: '"Cinzel", serif' }}
            >
              {c.eyebrow}
            </p>
          )}
          <h2
            className="relative mx-auto w-full max-w-full text-center"
            style={
              {
                "--title-size": layeredSectionTitleSize.main,
                "--script-size": layeredSectionTitleSize.script,
              } as React.CSSProperties
            }
          >
            <span
              className={`${theSeasons.className} block uppercase leading-[0.85] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em]`}
              style={{ fontSize: "var(--title-size)", color: "var(--color-welcome-navy)" }}
            >
              {c.title}
            </span>
            {c.subtitle && (
              <span
                className={`${aboveTheBeyond.className} relative z-10 mx-auto mt-2 block w-fit max-w-full px-1 leading-[0.9] sm:mt-2.5`}
                style={{ fontSize: "var(--script-size)", color: "var(--color-welcome-green)" }}
              >
                {c.subtitle}
              </span>
            )}
          </h2>
          {c.intro && (
            <p
              className={`font-goudy-italic mx-auto mt-4 max-w-xl sm:mt-5 ${sectionType.textSnug}`}
              style={{ color: "var(--color-welcome-text)" }}
            >
              {c.intro}
            </p>
          )}
        </motion.div>

        {/* Film */}
        <motion.div
          className="mt-7 sm:mt-9 md:mt-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div
            className="relative overflow-hidden rounded-xl p-1.5 sm:rounded-2xl sm:p-2"
            style={{
              background: "var(--color-welcome-bg)",
              border: "1px solid color-mix(in srgb, var(--color-motif-deep) 16%, transparent)",
              boxShadow: "0 14px 40px color-mix(in srgb, var(--color-motif-deep) 12%, transparent)",
            }}
          >
            <VideoPlayer source={c.video.trim()} poster={c.poster.trim()} title={c.title || "Video"} />
          </div>
        </motion.div>

        {c.caption && (
          <motion.div
            className="mt-6 text-center sm:mt-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <div className="mx-auto mb-4">
              <OrnamentalDivider />
            </div>
            <p className={`font-goudy-italic mx-auto max-w-lg px-4 ${sectionType.textSnug}`} style={{ color: "var(--color-welcome-navy)" }}>
              {c.caption}
            </p>
          </motion.div>
        )}
      </div>
    </section>
  )
}
