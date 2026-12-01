"use client"

import { useSiteConfig } from "@/hooks/use-site-config"
import { cornerImages, type Corner, type DecorationsContent } from "@/lib/decorations"

/** Corner flower images for a section ("" = don't show that corner). */
export function useCornerDecorations(own?: Partial<Record<Corner, string>>) {
  const siteConfig = useSiteConfig()
  return cornerImages(siteConfig.decorations as Partial<DecorationsContent> | undefined, own)
}
