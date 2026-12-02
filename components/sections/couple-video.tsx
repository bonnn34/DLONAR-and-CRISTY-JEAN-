"use client"

import { VideoSection } from "@/components/sections/video-section"
import { DEFAULT_COUPLE_VIDEO } from "@/lib/video-content"

/** Couple Video — edit in dashboard → Page Content → Couple Video (YouTube link or video file). */
export function CoupleVideo() {
  return <VideoSection id="couple-video" group="coupleVideo" defaults={DEFAULT_COUPLE_VIDEO} bottomCorners={false} />
}
