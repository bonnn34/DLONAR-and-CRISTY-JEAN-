/**
 * Video sections (Couple Video, Prewedding Film): a YouTube link or a video file.
 * Edit in dashboard → Page Content; show/hide and order in dashboard → Page Sections.
 */

export interface VideoSectionContent {
  eyebrow: string
  title: string
  subtitle: string
  intro: string
  /** YouTube link (youtu.be/…, youtube.com/watch?v=…, /shorts/…) or a video file (/videos/film.mp4, https://…/film.mp4) */
  video: string
  /** Picture shown before the video plays ("" = YouTube thumbnail / the film's first frame) */
  poster: string
  caption: string
}

export const DEFAULT_COUPLE_VIDEO: VideoSectionContent = {
  eyebrow: "",
  title: "A Glimpse of Our Love",
  subtitle: "Our Journey Together",
  intro: "Watch the journey that brought our hearts together",
  video: "https://youtu.be/nhzVs-HhId4",
  poster: "/images/video-d.webp",
  caption: "A glimpse into the moments that made our hearts one",
}

export const DEFAULT_PREWEDDING_FILM: VideoSectionContent = {
  eyebrow: "{coupleNames}",
  title: "Prewedding Film",
  subtitle: "Thirteen Years in the Making",
  intro: "From May 2013 to forever — press play and spend a few minutes with us before the big day.",
  video: "/background_music/PRE WEDDING FILM.mp4",
  poster: "",
  caption: "Made with love, for everyone who has been part of our story.",
}

/** YouTube video id from any common link (or a bare 11-character id), else null. */
export function youTubeId(input: string): string | null {
  const v = input.trim()
  if (/^[\w-]{11}$/.test(v)) return v
  const m = v.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/i)
  return m ? m[1] : null
}

export const youTubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/** Spaces etc. in a local file name must be encoded for the <video> src. */
export function videoSrc(path: string): string {
  return /[\s#?]/.test(path) && !/^https?:\/\//.test(path) ? encodeURI(path) : path
}
