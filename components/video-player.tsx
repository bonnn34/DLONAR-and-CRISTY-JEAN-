"use client"

import { useEffect, useRef, useState } from "react"
import { Play } from "lucide-react"
import { useMediaSession } from "@/contexts/audio-context"
import { loadYouTubeApi } from "@/lib/youtube-api"
import { videoSrc, youTubeId, youTubeThumb } from "@/lib/video-content"

/**
 * One player for the video sections: a YouTube link plays in YouTube's player, anything else in <video>.
 * Shows a cover with a play button first. Playing it pauses the other players (other video, playlist)
 * and the background music; the music comes back when it pauses or ends.
 */
export function VideoPlayer({ source, poster, title }: { source: string; poster: string; title: string }) {
  const ytId = youTubeId(source)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null)
  const media = useMediaSession(() => {
    videoRef.current?.pause()
    try {
      playerRef.current?.pauseVideo?.()
    } catch {
      // player not ready
    }
  })

  // a different video chosen in the dashboard starts from the cover again
  useEffect(() => {
    setStarted(false)
    setFailed(false)
  }, [source])

  // YouTube: pause/resume the background music with the player
  useEffect(() => {
    if (!ytId || !started) return
    let cancelled = false
    loadYouTubeApi().then(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const YT = (window as any).YT
      if (cancelled || !YT?.Player || !iframeRef.current) return
      playerRef.current = new YT.Player(iframeRef.current, {
        events: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onStateChange: (e: any) => {
            if (e.data === 1) media.started()
            else if (e.data === 2 || e.data === 0) media.stopped()
          },
        },
      })
    })
    return () => {
      cancelled = true
      try {
        playerRef.current?.destroy?.()
      } catch {
        // already gone
      }
      playerRef.current = null
      media.stopped()
    }
  }, [ytId, started, media])

  const start = () => {
    setStarted(true)
    media.started()
    if (!ytId) videoRef.current?.play().catch(() => {})
  }

  const cover = poster || (ytId ? youTubeThumb(ytId) : "")
  const fileSrc = ytId ? "" : videoSrc(source.trim())
  const origin = typeof window !== "undefined" ? window.location.origin : ""

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black sm:rounded-xl">
      {ytId ? (
        started && (
          <iframe
            ref={iframeRef}
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&controls=1&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`}
            className="absolute inset-0 h-full w-full"
            style={{ border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            title={title}
          />
        )
      ) : (
        <video
          ref={videoRef}
          // "#t=0.1" shows the first frame as the cover on phones when there is no poster
          src={cover ? fileSrc : `${fileSrc}#t=0.1`}
          poster={cover || undefined}
          controls={started}
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-contain"
          onPlay={media.started}
          onPause={media.stopped}
          onEnded={media.stopped}
          onError={() => setFailed(true)}
          aria-label={title}
        />
      )}

      {!started && !failed && (
        <button type="button" onClick={start} className="group absolute inset-0 z-10 flex items-center justify-center" aria-label={`Play ${title}`}>
          {ytId && cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          )}
          <span
            className="absolute inset-0 transition-opacity duration-300 group-hover:opacity-70"
            style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--color-welcome-navy) 45%, transparent), transparent 60%)" }}
          />
          <span className="relative">
            <span
              className="absolute inset-0 scale-150 rounded-full blur-2xl transition-transform duration-300 group-hover:scale-[1.75]"
              style={{ backgroundColor: "color-mix(in srgb, var(--color-welcome-green) 45%, transparent)" }}
            />
            <span
              className="relative flex h-16 w-16 items-center justify-center rounded-full shadow-md transition-transform duration-300 group-hover:scale-105 sm:h-20 sm:w-20 md:h-24 md:w-24"
              style={{
                backgroundColor: "var(--color-welcome-green)",
                border: "1px solid color-mix(in srgb, var(--color-motif-cream) 55%, transparent)",
              }}
            >
              <Play className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10 md:h-12 md:w-12" style={{ color: "var(--color-welcome-bg)" }} />
            </span>
          </span>
        </button>
      )}

      {failed && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/80">
          This video can&apos;t be played right now. Please try again later.
        </div>
      )}
    </div>
  )
}
