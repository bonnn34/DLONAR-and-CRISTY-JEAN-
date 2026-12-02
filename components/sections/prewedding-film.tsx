"use client"

import { VideoSection } from "@/components/sections/video-section"
import { DEFAULT_PREWEDDING_FILM } from "@/lib/video-content"

/** Prewedding Film — edit in dashboard → Page Content → Prewedding Film. */
export function PreweddingFilm() {
  return <VideoSection id="prewedding-film" group="preweddingFilm" defaults={DEFAULT_PREWEDDING_FILM} />
}
