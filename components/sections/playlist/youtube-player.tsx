"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ExternalLink, ListMusic, Pause, Play, SkipBack, SkipForward } from "lucide-react"
import { Cinzel } from "next/font/google"
import { useMediaSession } from "@/contexts/audio-context"
import { loadYouTubeApi } from "@/lib/youtube-api"
import { playableSongs, youTubeThumb } from "@/lib/playlist-content"

const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600", "700"] })

type Song = ReturnType<typeof playableSongs>[number]

const NAVY = "var(--color-welcome-navy)"
const GREEN = "var(--color-welcome-green)"
const MUTED = "color-mix(in srgb, var(--color-welcome-navy) 62%, transparent)"
const LINE = "color-mix(in srgb, var(--color-motif-deep) 12%, transparent)"
const ACTIVE_BG = "color-mix(in srgb, var(--color-welcome-green) 10%, transparent)"

/** Three bouncing bars shown next to the song that is playing. */
function Equalizer({ playing }: { playing: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-[3px] rounded-full"
          style={{
            background: GREEN,
            height: playing ? undefined : "35%",
            animation: playing ? `playlist-eq 0.9s ${i * 0.18}s ease-in-out infinite alternate` : "none",
          }}
        />
      ))}
      <style>{`@keyframes playlist-eq{0%{height:25%}100%{height:100%}}`}</style>
    </span>
  )
}

const ControlButton = ({ label, onClick, disabled, children, primary }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode; primary?: boolean }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className={`flex items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-30 ${primary ? "h-11 w-11 shadow-md sm:h-12 sm:w-12" : "h-9 w-9 hover:bg-black/5"}`}
    style={primary ? { background: GREEN, color: "var(--color-welcome-bg)" } : { color: NAVY }}
  >
    {children}
  </button>
)

export function YouTubePlayer({ songs, playlistUrl }: { songs: Song[]; playlistUrl: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null)
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const playingRef = useRef(false)
  const indexRef = useRef(0)
  // playing a song pauses the videos and the background music (and the other way round)
  const media = useMediaSession(() => {
    try {
      playerRef.current?.pauseVideo?.()
    } catch {
      // player not ready
    }
  })

  const current = songs[Math.min(index, songs.length - 1)]
  indexRef.current = index

  const markPlaying = useCallback(
    (on: boolean) => {
      setPlaying(on)
      if (on === playingRef.current) return
      playingRef.current = on
      if (on) media.started()
      else media.stopped()
    },
    [media],
  )

  const play = useCallback(
    async (i: number) => {
      const song = songs[i]
      if (!song) return
      setIndex(i)
      setStarted(true)
      if (playerRef.current?.loadVideoById) {
        playerRef.current.loadVideoById({ videoId: song.video.id, startSeconds: song.video.start })
        return
      }
      await loadYouTubeApi()
      const host = hostRef.current
      if (!host || !window.YT?.Player) return
      // YouTube replaces the element it is given, so give it one React doesn't manage
      const mount = document.createElement("div")
      host.replaceChildren(mount)
      playerRef.current = new window.YT.Player(mount, {
        width: "100%",
        height: "100%",
        videoId: song.video.id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, start: song.video.start, rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onStateChange: (e: any) => {
            const S = window.YT.PlayerState
            if (e.data === S.PLAYING) markPlaying(true)
            else if (e.data === S.PAUSED) markPlaying(false)
            else if (e.data === S.ENDED) {
              const next = indexRef.current + 1
              if (next < songs.length) void play(next)
              else markPlaying(false)
            }
          },
        },
      })
    },
    [songs, markPlaying],
  )

  // Clean up the player and give the background music back when leaving
  useEffect(() => {
    return () => {
      try {
        playerRef.current?.destroy?.()
      } catch {}
      playerRef.current = null
      if (playingRef.current) media.stopped()
      playingRef.current = false
    }
  }, [media])

  // Songs edited/removed: keep the index in range
  useEffect(() => {
    if (index >= songs.length) setIndex(0)
  }, [songs.length, index])

  const togglePlay = () => {
    if (!started || !playerRef.current?.getPlayerState) return void play(index)
    if (playing) playerRef.current.pauseVideo()
    else playerRef.current.playVideo()
  }

  if (!current) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center" style={{ color: MUTED }}>
        <ListMusic className="h-8 w-8 opacity-60" />
        <p className="font-goudy-italic text-sm sm:text-base">Our songs will be added soon.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-6">
      {/* Now playing */}
      <div>
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black shadow-lg ring-1 ring-black/5">
          <div ref={hostRef} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" />
          {!started && (
            <button type="button" onClick={() => play(index)} className="group absolute inset-0" aria-label={`Play ${current.title || "song"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" src={youTubeThumb(current.video.id).replace("mqdefault", "hqdefault")} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <span
                className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-xl transition-transform duration-300 group-hover:scale-110 sm:h-16 sm:w-16"
                style={{ background: "color-mix(in srgb, var(--color-welcome-bg) 92%, transparent)", color: GREEN }}
              >
                <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" />
              </span>
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className={`${cinzel.className} text-[0.6rem] font-semibold uppercase tracking-[0.22em]`} style={{ color: GREEN }}>
              {playing ? "Now playing" : started ? "Paused" : "Up first"}
            </p>
            <p className="truncate text-sm font-semibold sm:text-base" style={{ color: NAVY }}>{current.title || "Untitled song"}</p>
            {current.artist && <p className="truncate text-xs sm:text-sm" style={{ color: MUTED }}>{current.artist}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <ControlButton label="Previous song" onClick={() => play(index - 1)} disabled={index === 0}>
              <SkipBack className="h-4 w-4 fill-current" />
            </ControlButton>
            <ControlButton label={playing ? "Pause" : "Play"} onClick={togglePlay} primary>
              {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
            </ControlButton>
            <ControlButton label="Next song" onClick={() => play(index + 1)} disabled={index >= songs.length - 1}>
              <SkipForward className="h-4 w-4 fill-current" />
            </ControlButton>
          </div>
        </div>
      </div>

      {/* Track list */}
      <div className="flex min-h-0 flex-col">
        <div className="mb-2 flex items-center justify-between px-1">
          <p className={`${cinzel.className} text-[0.6rem] font-semibold uppercase tracking-[0.22em]`} style={{ color: NAVY }}>
            Tracklist
          </p>
          <p className="text-[11px]" style={{ color: MUTED }}>{songs.length} {songs.length === 1 ? "song" : "songs"}</p>
        </div>
        <ol className="max-h-[22rem] space-y-1 overflow-y-auto pr-1 [scrollbar-width:thin]">
          {songs.map((s, i) => {
            const active = i === index
            return (
              <li key={`${s.video.id}-${i}`}>
                <button
                  type="button"
                  onClick={() => (active && started ? togglePlay() : play(i))}
                  className="group flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-black/[0.04]"
                  style={active ? { background: ACTIVE_BG, boxShadow: `inset 0 0 0 1px ${LINE}` } : undefined}
                  aria-current={active ? "true" : undefined}
                >
                  <span className="flex w-5 shrink-0 justify-center text-xs font-semibold tabular-nums" style={{ color: active ? GREEN : MUTED }}>
                    {active && started ? <Equalizer playing={playing} /> : i + 1}
                  </span>
                  <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-black/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={youTubeThumb(s.video.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {active && playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold sm:text-sm" style={{ color: active ? GREEN : NAVY }}>{s.title || "Untitled song"}</span>
                    {(s.artist || s.note) && (
                      <span className="block truncate text-[11px] sm:text-xs" style={{ color: MUTED }}>
                        {s.artist}
                        {s.artist && s.note && " · "}
                        {s.note && <em>{s.note}</em>}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">
          <a
            href={`https://www.youtube.com/watch?v=${current.video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors hover:bg-black/5"
            style={{ color: MUTED, boxShadow: `inset 0 0 0 1px ${LINE}` }}
          >
            <ExternalLink className="h-3 w-3" /> Watch on YouTube
          </a>
          {playlistUrl && (
            <a
              href={playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors hover:bg-black/5"
              style={{ color: MUTED, boxShadow: `inset 0 0 0 1px ${LINE}` }}
            >
              <ListMusic className="h-3 w-3" /> Full playlist
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
