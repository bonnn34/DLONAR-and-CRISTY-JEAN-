"use client"

import { useMemo } from "react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import { Music2, Youtube } from "lucide-react"
import { normalizePlaylist, playableSongs, spotifyUri } from "@/lib/playlist-content"
import { SpotifyPlayer } from "@/components/sections/playlist/spotify-player"
import { YouTubePlayer } from "@/components/sections/playlist/youtube-player"

/** Wedding Playlist — a Spotify embed or the couple's own YouTube songs (dashboard → Page Content → Playlist). */

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
})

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

const OUTSIDE_TEXT = "var(--color-on-silk, #FFFFFF)"
const OUTSIDE_TEXT_MUTED = "color-mix(in srgb, var(--color-on-silk, #FFFFFF) 88%, transparent)"
const OUTSIDE_TITLE_SHADOW =
  "0 2px 6px rgba(0, 0, 0, 0.28), 0 0 18px rgba(0, 0, 0, 0.12)"

const palette = {
  heading: "var(--color-welcome-navy)",
} as const

const outsideDividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.55), transparent)",
} as const

const ct = {
  body: "text-xs sm:text-sm md:text-base",
  bodyLg: "text-sm sm:text-base md:text-lg",
  btn: "text-[0.625rem] sm:text-[0.6875rem] md:text-xs",
} as const

const cardStyle = {
  background: "var(--color-welcome-bg)",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

function OutsideDivider() {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span className="h-px w-6 sm:w-10" style={outsideDividerLineStyle} />
      <span className="h-0.5 w-0.5 rounded-full bg-white/50 sm:h-1 sm:w-1" aria-hidden />
      <span
        className="h-px w-6 sm:w-10"
        style={{
          background:
            "linear-gradient(to left, transparent, rgba(255, 255, 255, 0.55), transparent)",
        }}
      />
    </div>
  )
}

function PlaylistTitle({ title, script }: { title: string; script: string }) {
  return (
    <h2
      className="relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": "clamp(2.15rem, 11vw, 4.5rem)",
          "--script-size": "clamp(1.1rem, 4.5vw, 2.25rem)",
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.15em] md:tracking-[0.18em] pb-1 sm:pb-1.5`}
        style={{
          fontSize: "var(--title-size)",
          color: OUTSIDE_TEXT,
          textShadow: OUTSIDE_TITLE_SHADOW,
        }}
      >
        {title}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
        style={{
          fontSize: "var(--script-size)",
          color: OUTSIDE_TEXT_MUTED,
          textShadow: OUTSIDE_TITLE_SHADOW,
        }}
      >
        {script}
      </span>
      <span className="sr-only">{script}</span>
    </h2>
  )
}

const safeLink = (url: string) => (/^https?:\/\//i.test(url.trim()) ? url.trim() : "")

export function WeddingPlaylist() {
  const siteConfig = useSiteConfig()
  const playlist = useMemo(() => normalizePlaylist(siteConfig.playlist), [siteConfig.playlist])
  const { title, subtitle, playlistName, source } = playlist
  const uri = spotifyUri(playlist.spotifyUrl)
  const songs = useMemo(() => playableSongs(playlist.songs), [playlist])
  const isYouTube = source === "youtube"
  const openUrl = isYouTube ? safeLink(playlist.youtubePlaylistUrl) : safeLink(playlist.spotifyUrl)

  return (
    <section
      id="playlist"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-10 bg-transparent pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14`}
    >
      <div className={`relative z-20 mx-auto px-4 sm:px-6 md:px-8 ${isYouTube ? "max-w-5xl" : "max-w-3xl"}`}>
        {/* Header — outside container, white on silk */}
        <div className="relative z-20 px-6 text-center sm:px-10 md:px-12">
          <div className="mx-auto mb-5 sm:mb-6 md:mb-7">
            <OutsideDivider />
          </div>
          <div className="mx-auto mt-2 sm:mt-3 md:mt-4">
            <PlaylistTitle title={title} script={playlistName} />
          </div>
          {subtitle && (
            <p
              className={`font-goudy-italic ${ct.bodyLg} mx-auto mt-4 max-w-lg leading-relaxed px-2 sm:mt-5 md:mt-6`}
              style={{ color: OUTSIDE_TEXT_MUTED }}
            >
              {subtitle}
            </p>
          )}
          <div className="flex items-center justify-center pt-3 sm:pt-4">
            <span className="h-px w-16 sm:w-24 md:w-32 bg-white/50" />
          </div>
        </div>

        {/* Playlist card */}
        <div
          className="relative mt-6 overflow-hidden rounded-xl border backdrop-blur-xl sm:mt-8 sm:rounded-2xl md:mt-10"
          style={cardStyle}
        >
          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white/35 via-white/8 to-transparent"
            aria-hidden
          />

          <div className="relative z-20 px-3 py-5 sm:px-6 sm:py-8 md:px-8 md:py-10">
            <div className="mb-4 flex items-center justify-center gap-2 sm:mb-6">
              <span className="h-px w-6 sm:w-10" style={{ background: "color-mix(in srgb, var(--color-motif-deep) 25%, transparent)" }} />
              {isYouTube ? (
                <Youtube className="h-3.5 w-3.5" style={{ color: palette.heading }} />
              ) : (
                <Music2 className="h-3.5 w-3.5" style={{ color: palette.heading }} />
              )}
              <p
                className={`${cinzel.className} text-center text-[0.625rem] font-semibold uppercase tracking-[0.2em] sm:text-[0.6875rem] sm:tracking-[0.24em] md:text-xs`}
                style={{ color: palette.heading }}
              >
                {playlistName}
              </p>
              <span className="h-px w-6 sm:w-10" style={{ background: "color-mix(in srgb, var(--color-motif-deep) 25%, transparent)" }} />
            </div>

            {isYouTube ? (
              <YouTubePlayer songs={songs} playlistUrl={openUrl} />
            ) : uri ? (
              <SpotifyPlayer uri={uri} title={playlistName} />
            ) : (
              <p className="py-10 text-center font-goudy-italic text-sm" style={{ color: palette.heading }}>
                Our playlist will be shared soon.
              </p>
            )}

            {!isYouTube && uri && openUrl && (
              <div className="mt-5 flex justify-center sm:mt-6">
                <a
                  href={openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cinzel.className} group relative inline-flex items-center justify-center gap-2 rounded-sm border px-6 py-2.5 font-semibold uppercase tracking-[0.2em] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:px-8 sm:py-3 sm:tracking-[0.24em] md:px-10 md:py-3.5 md:tracking-[0.28em] ${ct.btn}`}
                  style={{
                    backgroundColor: "var(--color-welcome-green)",
                    borderColor: "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)",
                    color: "var(--color-welcome-bg)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--color-welcome-navy)"
                    e.currentTarget.style.borderColor = "var(--color-welcome-green)"
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--color-welcome-green)"
                    e.currentTarget.style.borderColor = "color-mix(in srgb, var(--color-welcome-navy) 35%, transparent)"
                  }}
                >
                  <Music2 className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="relative z-10">Open in Spotify</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
