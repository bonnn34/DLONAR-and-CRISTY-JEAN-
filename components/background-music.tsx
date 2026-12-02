"use client"

import { useEffect, useRef } from "react"
import { useAudio, type MusicController } from "@/contexts/audio-context"
import { useSiteConfigState } from "@/hooks/use-site-config"
import { parseYouTube } from "@/lib/youtube"
import { loadYouTubeApi } from "@/lib/youtube-api"

/**
 * Background music from the dashboard (Couple → Background Music):
 * an MP3 (uploaded or in /public) or a YouTube link played by a hidden player.
 * Browsers block sound until the guest interacts, so playback starts on the first tap/click.
 */

const GESTURES = ["click", "touchend", "keydown"] as const

/** Try to play now; if blocked, try again on the guest's first tap, click or key press. */
function useStartOnInteraction(controller: MusicController | null) {
  useEffect(() => {
    if (!controller) return
    let done = false
    const attempt = () => {
      if (done) return
      if (controller.hasStarted?.()) return stop()
      Promise.resolve(controller.play())
        .then(() => {
          if (!controller.isPaused()) stop()
        })
        .catch(() => {})
    }
    const stop = () => {
      done = true
      GESTURES.forEach((g) => document.removeEventListener(g, attempt))
    }
    GESTURES.forEach((g) => document.addEventListener(g, attempt))
    attempt()
    return stop
  }, [controller])
}

function FileMusic({ src }: { src: string }) {
  const { controllerRef } = useAudio()
  const audioRef = useRef<HTMLAudioElement>(null)
  const controller = useRef<MusicController | null>(null)

  if (!controller.current) {
    controller.current = {
      play: () => audioRef.current?.play(),
      pause: () => audioRef.current?.pause(),
      isPaused: () => audioRef.current?.paused ?? true,
    }
  }

  useEffect(() => {
    controllerRef.current = controller.current
    const audio = audioRef.current
    return () => {
      audio?.pause()
      if (controllerRef.current === controller.current) controllerRef.current = null
    }
  }, [controllerRef])

  useStartOnInteraction(controller.current)

  return (
    <audio
      ref={audioRef}
      // Encoded so spaces/parentheses in file names work on mobile browsers
      src={src.startsWith("http") ? src : encodeURI(src)}
      loop
      // "auto" downloaded the whole song (≈5 MB) while the page was still loading; it starts on the
      // guest's first tap anyway, so only fetch its details now and stream the rest when it plays
      preload="metadata"
      playsInline
      style={{ display: "none" }}
    />
  )
}

/* ---------- YouTube ---------- */

interface YTPlayer {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (s: number, allowSeekAhead: boolean) => void
  getPlayerState: () => number
  destroy: () => void
}

function YouTubeMusic({ id, start }: { id: string; start: number }) {
  const { controllerRef } = useAudio()
  const hostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)
  const readyRef = useRef(false)
  const wantPlayRef = useRef(false)
  const startedRef = useRef(false)
  const controller = useRef<MusicController | null>(null)

  if (!controller.current) {
    controller.current = {
      play: () => {
        wantPlayRef.current = true
        if (readyRef.current) playerRef.current?.playVideo()
      },
      pause: () => {
        wantPlayRef.current = false
        playerRef.current?.pauseVideo()
      },
      isPaused: () => !readyRef.current || playerRef.current?.getPlayerState() !== window.YT?.PlayerState.PLAYING,
      hasStarted: () => startedRef.current,
    }
  }

  useEffect(() => {
    let cancelled = false
    controllerRef.current = controller.current
    const mount = document.createElement("div")
    hostRef.current?.appendChild(mount)

    loadYouTubeApi().then(() => {
      if (cancelled || !window.YT) return
      playerRef.current = new window.YT.Player(mount, {
        videoId: id,
        width: 1,
        height: 1,
        playerVars: { autoplay: 0, controls: 0, disablekb: 1, playsinline: 1, rel: 0, start, fs: 0, iv_load_policy: 3 },
        events: {
          onReady: () => {
            readyRef.current = true
            if (wantPlayRef.current) playerRef.current?.playVideo()
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === window.YT?.PlayerState.PLAYING) startedRef.current = true
            // loop back to the chosen start
            if (e.data === window.YT?.PlayerState.ENDED) {
              playerRef.current?.seekTo(start, true)
              playerRef.current?.playVideo()
            }
          },
        },
      })
    })

    return () => {
      cancelled = true
      readyRef.current = false
      playerRef.current?.destroy()
      playerRef.current = null
      mount.remove()
      if (controllerRef.current === controller.current) controllerRef.current = null
    }
  }, [id, start, controllerRef])

  useStartOnInteraction(controller.current)

  // Tiny and invisible, but not display:none (browsers won't play hidden iframes)
  return (
    <div
      ref={hostRef}
      aria-hidden
      className="pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-0"
    />
  )
}

const BackgroundMusic = () => {
  const { siteConfig, isLoading } = useSiteConfigState()
  // Wait for the saved settings so the default song doesn't start first
  if (isLoading) return null
  const src = siteConfig.couple.backgroundMusic?.trim()
  if (!src) return null
  const yt = parseYouTube(src)
  return yt ? <YouTubeMusic key={yt.id} id={yt.id} start={yt.start} /> : <FileMusic key={src} src={src} />
}

export default BackgroundMusic
