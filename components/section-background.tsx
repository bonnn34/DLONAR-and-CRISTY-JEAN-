"use client"

import type { ReactNode } from "react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { normalizeSectionBg, sectionBgStyle } from "@/lib/section-background"

/**
 * Wraps one page section with the background chosen in dashboard → Page Content → Section Backgrounds.
 * "As designed" renders the section untouched; anything else clears the section's own background
 * (see .section-bg in globals.css) and draws the chosen one behind it.
 */
export function SectionBackground({ id, children }: { id: string; children: ReactNode }) {
  const siteConfig = useSiteConfig()
  const all = (siteConfig as { sectionBackgrounds?: Record<string, unknown> }).sectionBackgrounds
  const bg = normalizeSectionBg(all?.[id])
  const style = sectionBgStyle(bg, siteConfig.couple.monogram)
  if (!style) return <>{children}</>
  return (
    <div className="section-bg" data-bg={bg.kind}>
      <div className="section-bg__layer" style={{ ...style, WebkitBackdropFilter: style.backdropFilter }} aria-hidden />
      {children}
    </div>
  )
}
