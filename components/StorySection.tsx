"use client"

import React, { useRef } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react"
import localFont from "next/font/local"
import { sectionType, storyChapterTitleSize } from "@/lib/section-typography"
import Image from "next/image"
import { TornPaperEdge } from "./TornPaperEdge"
import { isDarkColor } from "@/lib/love-story-content"

const theSeasons = localFont({
  src: "../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

const lightBg = "var(--color-welcome-bg)"
const darkBg = "var(--color-welcome-green)"
const isDarkTheme = (theme: "dark" | "light") => theme === "dark"

interface StorySectionProps {
  imageSrc: string
  title?: string
  /** Small line under the title (date, place…) */
  subtitle?: string
  text: React.ReactNode
  layout: "image-left" | "image-right"
  theme: "dark" | "light"
  isFirst?: boolean
  isLast?: boolean
  /** Custom background instead of the light/dark theme */
  background?: { kind: "color"; color: string } | { kind: "image"; image: string; overlay: number }
  /** Text colour override ("" = automatic contrast) */
  textColor?: string
  /** Photo frame shape as CSS aspect-ratio (width/height), e.g. "2/3" */
  imageAspect?: string
}

export const StorySection: React.FC<StorySectionProps> = ({
  imageSrc,
  title,
  subtitle,
  text,
  layout,
  theme,
  isFirst = false,
  isLast = false,
  background,
  textColor,
  imageAspect = "2/3",
}) => {
  // Background: chosen colour, photo (with darkening overlay), or the alternating light/dark theme
  const bgColor = background?.kind === "color" ? background.color : isDarkTheme(theme) ? darkBg : lightBg
  const isDark =
    background?.kind === "color" ? isDarkColor(background.color) : background?.kind === "image" ? background.overlay >= 25 : theme === "dark"
  // torn paper edges only on solid light/colour backgrounds
  const edgeColor = background?.kind === "image" ? null : background?.kind === "color" ? background.color : theme === "light" ? lightBg : null
  const bodyColor = textColor || (isDark ? "var(--color-welcome-bg)" : "var(--color-welcome-text)")
  const titleColor = textColor || (isDark ? "var(--color-welcome-bg)" : "var(--color-welcome-navy)")

  /*
    Scroll reveal, tied to the scroll position (and smoothed with a spring):
    as the chapter rises into view the photo glides in from its own side, straightening from a tilt,
    and the title + text glide in from the other side a beat later. Scrolling back up reverses it.
  */
  const sectionRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 95%", "center 55%"] })
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.6 })
  const imageFromLeft = layout === "image-left"
  const side = imageFromLeft ? -1 : 1
  const finalTilt = imageFromLeft ? 1.5 : -1.5

  const imgX = useTransform(progress, [0, 0.75], [`${side * 55}%`, "0%"])
  const imgRotate = useTransform(progress, [0, 0.75], [side * 9, finalTilt])
  const imgScale = useTransform(progress, [0, 0.75], [0.9, 1])
  const imgOpacity = useTransform(progress, [0, 0.4], [0, 1])

  const titleX = useTransform(progress, [0.15, 0.85], [`${-side * 30}%`, "0%"])
  const titleOpacity = useTransform(progress, [0.15, 0.6], [0, 1])
  const textX = useTransform(progress, [0.25, 1], [`${-side * 22}%`, "0%"])
  const textOpacity = useTransform(progress, [0.25, 0.75], [0, 1])

  const still = { x: 0, opacity: 1 }

  const imageFrameStyle = isDark
    ? {
        background: "color-mix(in srgb, var(--color-welcome-bg-soft) 12%, var(--color-welcome-bg-soft))",
        boxShadow:
          "0 10px 28px color-mix(in srgb, var(--color-motif-accent) 35%, transparent)",
      }
    : {
        background: "var(--color-welcome-bg-soft)",
        border: "1px solid color-mix(in srgb, var(--color-motif-deep) 10%, transparent)",
        boxShadow:
          "0 8px 24px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
      }

  const rotation = layout === "image-left" ? "rotate-1 md:rotate-2" : "-rotate-1 md:-rotate-2"
  const flexDirection = layout === "image-left" ? "flex-row" : "flex-row-reverse"

  return (
    <div
      className={`${theSeasons.variable} relative`}
      style={{ background: bgColor }}
    >
      {background?.kind === "image" && background.image && (
        <>
          <Image src={background.image} alt="" fill sizes="100vw" className="object-cover" quality={75} />
          <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${Math.min(0.8, Math.max(0, background.overlay / 100))})` }} />
        </>
      )}
      {edgeColor && (
        <>
          {!isFirst && (
            <div className="pointer-events-none absolute left-0 top-0 z-20 -mt-[8px] w-full md:-mt-[20px]">
              <TornPaperEdge flipped={true} color={edgeColor} />
            </div>
          )}
          <div className="pointer-events-none absolute bottom-0 left-0 z-20 -mb-[8px] w-full md:-mb-[20px]">
            <TornPaperEdge flipped={false} color={edgeColor} />
          </div>
        </>
      )}
      <div
        ref={sectionRef}
        className={`container relative z-10 mx-auto px-2 py-12 md:px-12 md:py-32 ${isFirst ? "pt-16 md:pt-36" : ""} ${isLast ? "pb-16 md:pb-36" : ""}`}
      >
        <div className={`flex ${flexDirection} items-center justify-between gap-3 md:gap-16`}>
          <div className="flex w-[45%] shrink-0 justify-center md:w-5/12">
            <motion.div
              className={`relative w-full md:max-w-md ${reduceMotion ? rotation : ""}`}
              style={reduceMotion ? undefined : { x: imgX, rotate: imgRotate, scale: imgScale, opacity: imgOpacity }}
            >
              <div className="w-full p-1.5 md:p-3" style={imageFrameStyle}>
                <div className="group relative w-full overflow-hidden" style={{ aspectRatio: imageAspect }}>
                  <Image
                    src={imageSrc}
                    alt="Story Moment"
                    fill
                    sizes="(max-width: 768px) 45vw, (max-width: 1024px) 40vw, 33vw"
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    quality={80}
                    priority={false}
                  />
                  {isDark && (
                    <div className="pointer-events-none absolute inset-0 z-10 bg-black/5 mix-blend-multiply" />
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          <div
            className="w-[55%] @container/story md:w-5/12"
            style={{ color: bodyColor }}
          >
            {title && (
              <motion.h2
                className={`${theSeasons.className} mb-3 uppercase leading-tight tracking-[0.08em] sm:mb-4 sm:tracking-[0.1em] md:mb-6 md:tracking-[0.12em]`}
                style={{
                  fontSize: storyChapterTitleSize,
                  color: titleColor,
                  ...(reduceMotion ? still : { x: titleX, opacity: titleOpacity }),
                }}
              >
                {title}
              </motion.h2>
            )}
            {subtitle && (
              <motion.p
                className="font-goudy-italic -mt-1 mb-3 text-[0.8rem] tracking-[0.06em] sm:-mt-2 sm:mb-4 sm:text-[0.9rem] md:-mt-4 md:mb-6 md:text-base"
                style={{
                  color: textColor || (isDark ? "color-mix(in srgb, var(--color-welcome-bg) 85%, transparent)" : "var(--color-welcome-script)"),
                  ...(reduceMotion ? still : { x: titleX, opacity: titleOpacity }),
                }}
              >
                {subtitle}
              </motion.p>
            )}

            <motion.div
              className={`font-goudy-italic space-y-3 sm:space-y-4 md:space-y-6 lg:leading-[1.7] ${sectionType.textRelaxed}`}
              style={reduceMotion ? still : { x: textX, opacity: textOpacity }}
            >
              {text}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
