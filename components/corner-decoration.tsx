"use client"

import type { ImgHTMLAttributes } from "react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { cornerAppearanceStyle, normalizeDecorations, type Corner } from "@/lib/decorations"

/** Shared appearance controls for the invitation's corner ornaments. */
export function CornerDecoration({ corner, style, ...props }: ImgHTMLAttributes<HTMLImageElement> & { corner: Corner }) {
  const config = useSiteConfig()
  const { appearance } = normalizeDecorations(config.decorations)
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={props.alt ?? ""} data-corner={corner} style={{ ...style, ...cornerAppearanceStyle(appearance[corner], corner) }} />
}
