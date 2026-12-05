"use client"

import React from "react"
import localFont from "next/font/local"
import { motion } from "motion/react"
import { StorySection } from "@/components/StorySection"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useCornerDecorations } from "@/hooks/use-corner-decorations"
import type { Corner as DecorationCorner } from "@/lib/decorations"
import { CornerDecoration } from "@/components/corner-decoration"
import { DEFAULT_LOVE_STORY, imageSide, storyPhotoAspect, type LoveStoryContent, type StoryChapter } from "@/lib/love-story-content"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"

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
  "block h-auto w-auto max-w-[120px] sm:max-w-[160px] md:max-w-[220px] lg:max-w-[260px]"

function OrnamentalDivider() {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span
        className="h-px w-6 sm:w-10"
        style={{
          background:
            "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent))",
        }}
      />
      <span className="h-0.5 w-0.5 rounded-full bg-motif-deep/45 sm:h-1 sm:w-1" aria-hidden />
      <span
        className="h-px w-6 sm:w-10"
        style={{
          background:
            "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent))",
        }}
      />
    </div>
  )
}

function LoveStoryTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <h1
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center mt-8 sm:mt-10 md:mt-12"
      style={
        {
          "--title-size": layeredSectionTitleSize.main,
          "--script-size": layeredSectionTitleSize.script,
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em] mt-4 pb-1 sm:mt-5 sm:pb-1.5 md:mt-6`}
        style={{
          fontSize: "var(--title-size)",
          color: "var(--color-welcome-navy)",
        }}
      >
        {title}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
        style={{
          fontSize: "var(--script-size)",
          color: "var(--color-welcome-green)",
        }}
      >
        {subtitle}
      </span>
      <span className="sr-only">{subtitle}</span>
    </h1>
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

/** Chapter background as StorySection expects it ("auto" keeps the light/dark alternation). */
function chapterBackground(c: StoryChapter) {
  if (c.background === "color" && c.backgroundColor) return { kind: "color" as const, color: c.backgroundColor }
  if (c.background === "image" && c.backgroundImage) return { kind: "image" as const, image: c.backgroundImage, overlay: Number(c.overlay) || 0 }
  return undefined
}

export function LoveStory() {
  const siteConfig = useSiteConfig()
  const story: LoveStoryContent = (siteConfig.loveStory as LoveStoryContent) ?? DEFAULT_LOVE_STORY
  const chapters = story.chapters.filter((c) => !c.hidden && (c.image || c.text.trim()))
  // this section's own corner images, hidden when corner decorations are switched off
  const deco = useCornerDecorations(story.decorations)

  return (
    <div id="love-story" className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative min-h-screen scroll-mt-14 overflow-x-hidden md:scroll-mt-16`}>
      <div
        className="relative px-4 pb-2 pt-8 text-center sm:pt-10 md:pt-12"
        style={{ background: "var(--color-welcome-bg)" }}
      >
        <Corner corner="topRight" src={deco.topRight} className="right-0 top-0 z-10" />
        <Corner corner="topLeft" src={deco.topLeft} className="left-0 top-0 z-10" />
        <motion.div
          className="relative z-20 mx-auto max-w-5xl @container/love-story"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mx-auto mb-5 sm:mb-6 md:mb-7">
            <OrnamentalDivider />
          </div>
          <div className="mx-auto">
            <LoveStoryTitle title={story.title} subtitle={story.subtitle} />
          </div>
        </motion.div>
{/* 
        <p
          className="font-goudy-italic mx-auto mt-4 max-w-xl text-[0.75rem] leading-snug sm:mt-5 sm:text-[0.8125rem] md:mt-6 md:text-[0.84375rem]"
          style={{ color: "var(--color-welcome-text)" }}
        >
          &ldquo;11 Years of Love, Now Forever&rdquo;
        </p> */}
      </div>

      {chapters.map((c, i) => (
        <StorySection
          key={`${c.image}-${i}`}
          theme={i % 2 === 0 ? "light" : "dark"}
          layout={imageSide(story.layout, i) === "left" ? "image-left" : "image-right"}
          isFirst={i === 0}
          isLast={i === chapters.length - 1}
          title={c.title || undefined}
          subtitle={c.subtitle || undefined}
          imageSrc={c.image}
          imageAspect={storyPhotoAspect(c.imageAspect)}
          background={chapterBackground(c)}
          textColor={c.textColor || undefined}
          text={c.text
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p, pi) => (
              <p key={pi}>{p}</p>
            ))}
        />
      ))}

      <div
        className="relative px-4 pb-16 pt-8 text-center sm:pb-20 sm:pt-10 md:pb-24 md:pt-12"
        style={{ background: "var(--color-welcome-bg)" }}
      >
        <Corner corner="bottomLeft" src={deco.bottomLeft} className="bottom-0 left-0 z-20" />
        <Corner corner="bottomRight" src={deco.bottomRight} className="bottom-0 right-0 z-20" />
        <motion.div
          className="relative z-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mx-auto mb-5 sm:mb-6">
            <OrnamentalDivider />
          </div>
          {story.quote.show && story.quote.text && (
          <blockquote className="mx-auto max-w-xl px-2">
            <p
              className={`font-goudy-italic ${sectionType.textRelaxed} italic leading-relaxed`}
              style={{ color: "var(--color-welcome-text)" }}
            >
              &ldquo;{story.quote.text}&rdquo;
            </p>
            <footer
              className={`font-goudy-italic mt-2 sm:mt-3 ${sectionType.label} not-italic tracking-wide`}
              style={{ color: "var(--color-welcome-green)" }}
            >
              {story.quote.source && <>— {story.quote.source}</>}
            </footer>
          </blockquote>
          )}
        </motion.div>
      </div>
    </div>
  )
}
