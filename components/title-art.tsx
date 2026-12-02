"use client"

import { useEffect, useState, type CSSProperties } from "react"
import localFont from "next/font/local"
import { Cinzel, Cormorant_Garamond, Great_Vibes } from "next/font/google"
import type { TitleArt as TitleArtContent, TitleFont } from "@/lib/intro-content"

/** A title drawn from an uploaded image (optionally tinted) or as text in one of the invitation fonts. */

const aboveTheBeyond = localFont({ src: "../Font/above-the-beyond-script.otf", display: "swap" })
const theSeasons = localFont({
  src: "../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: letters only — punctuation/digits fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  display: "swap",
})
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", display: "swap" })
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600"], display: "swap" })
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500"], style: ["italic"], display: "swap" })

/** Font class + extra styling per choice (labels live in the dashboard). */
export const FONT_STYLE: Record<TitleFont, { className: string; style?: CSSProperties }> = {
  script: { className: aboveTheBeyond.className, style: { lineHeight: 1.05 } },
  greatVibes: { className: greatVibes.className, style: { lineHeight: 1.1 } },
  seasons: { className: theSeasons.className, style: { textTransform: "uppercase", letterSpacing: "0.1em", lineHeight: 1 } },
  cinzel: { className: cinzel.className, style: { textTransform: "uppercase", letterSpacing: "0.14em", lineHeight: 1.1 } },
  cormorant: { className: cormorant.className, style: { fontStyle: "italic", lineHeight: 1.1 } },
  goudy: { className: "font-goudy-italic", style: { lineHeight: 1.15 } },
}

export function TitleArt({
  art,
  color,
  label,
  className = "",
  imageClassName = "",
  textClassName = "",
  textStyle,
  aspect,
  imageFilter,
}: {
  art: TitleArtContent
  /** Colour for text, and for the image when `tint` is on */
  color: string
  /** Accessible name */
  label: string
  className?: string
  imageClassName?: string
  textClassName?: string
  textStyle?: CSSProperties
  /** Aspect ratio of the image box until the image's own shape is known (keeps layout stable) */
  aspect?: number
  /** Extra CSS filter for untinted images (e.g. a shadow) */
  imageFilter?: string
}) {
  // the box follows the real artwork's shape, so any uploaded image fits without empty space
  const natural = useNaturalAspect(art.mode === "text" ? "" : art.image)
  if (natural) aspect = natural
  if (art.mode === "text") {
    const f = FONT_STYLE[art.font] ?? FONT_STYLE.script
    return (
      <p className={`${f.className} ${className} ${textClassName}`} style={{ color, ...f.style, ...textStyle }} aria-label={label}>
        {art.text}
      </p>
    )
  }
  if (!art.image) return null
  const url = `url("${art.image.replace(/"/g, "%22")}")`
  return art.tint ? (
    <div
      role="img"
      aria-label={label}
      className={`${className} ${imageClassName}`}
      style={{
        aspectRatio: aspect,
        backgroundColor: color,
        WebkitMask: `${url} center / contain no-repeat`,
        mask: `${url} center / contain no-repeat`,
        filter: imageFilter,
      }}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={art.image} alt={label} className={`object-contain ${className} ${imageClassName}`} style={{ aspectRatio: aspect, filter: imageFilter }} />
  )
}

/** Width ÷ height of an image once it has loaded (null until then or on error). */
function useNaturalAspect(src: string): number | null {
  const [ratio, setRatio] = useState<{ src: string; value: number } | null>(null)
  useEffect(() => {
    if (!src) return
    let cancelled = false
    const img = new window.Image()
    img.onload = () => {
      if (!cancelled && img.naturalWidth && img.naturalHeight) setRatio({ src, value: img.naturalWidth / img.naturalHeight })
    }
    img.src = src
    return () => {
      cancelled = true
    }
  }, [src])
  return ratio && ratio.src === src ? ratio.value : null
}
