"use client"

import { useEffect, useRef, useState } from "react"
import { Music2 } from "lucide-react"
import { useMediaSession } from "@/contexts/audio-context"

/** Spotify embed that pauses the background music while it plays. */

interface SpotifyPlaybackUpdate {
  isPaused: boolean
}

interface SpotifyEmbedController {
  addListener: (event: "playback_update" | "playback_started" | "ready", cb: (e: { data: SpotifyPlaybackUpdate }) => void) => void
  destroy: () => void
  pause?: () => void
}

interface SpotifyIframeApi {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string; height?: string },
    callback: (controller: SpotifyEmbedController) => void,
  ) => void
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIframeApi) => void
  }
}

const SCRIPT_SRC = "https://open.spotify.com/embed/iframe-api/v1"
let cachedApi: SpotifyIframeApi | null = null
const readyQueue: Array<(api: SpotifyIframeApi) => void> = []

function loadSpotifyIframeApi(onReady: (api: SpotifyIframeApi) => void) {
  if (cachedApi) return onReady(cachedApi)
  readyQueue.push(onReady)
  if (readyQueue.length > 1) return

  const previousReady = window.onSpotifyIframeApiReady
  window.onSpotifyIframeApiReady = (api) => {
    cachedApi = api
    previousReady?.(api)
    readyQueue.splice(0).forEach((cb) => cb(api))
  }
  if (!document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
    const script = document.createElement("script")
    script.src = SCRIPT_SRC
    script.async = true
    document.body.appendChild(script)
  }
}

export function SpotifyPlayer({ uri, title }: { uri: string; title: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const playingRef = useRef(false)
  const controllerRef = useRef<SpotifyEmbedController | null>(null)
  // playing the playlist pauses the videos and the background music (and the other way round)
  const media = useMediaSession(() => controllerRef.current?.pause?.())

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let mounted = true
    let controller: SpotifyEmbedController | null = null
    setReady(false)

    // Spotify replaces the element it is given, so give it one React doesn't manage
    const mount = document.createElement("div")
    host.appendChild(mount)

    const setPlaying = (playing: boolean) => {
      if (playing === playingRef.current) return
      playingRef.current = playing
      if (playing) media.started()
      else media.stopped()
    }

    loadSpotifyIframeApi((api) => {
      if (!mounted) return
      api.createController(mount, { uri, width: "100%", height: "352" }, (c) => {
        if (!mounted) return c.destroy()
        controller = c
        controllerRef.current = c
        c.addListener("ready", () => mounted && setReady(true))
        c.addListener("playback_update", (e) => setPlaying(!e.data.isPaused))
        c.addListener("playback_started", () => setPlaying(true))
      })
    })

    // Show the embed even if the "ready" event never arrives
    const fallback = window.setTimeout(() => mounted && setReady(true), 4000)

    return () => {
      mounted = false
      window.clearTimeout(fallback)
      if (playingRef.current) media.stopped()
      playingRef.current = false
      controllerRef.current = null
      controller?.destroy()
      host.replaceChildren()
    }
  }, [uri, media])

  return (
    <div className="relative min-h-[352px] overflow-hidden rounded-xl" title={`${title} — Spotify playlist`}>
      {!ready && (
        <div className="absolute inset-0 flex animate-pulse flex-col gap-3 rounded-xl bg-black/5 p-4" aria-hidden>
          <div className="flex items-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-black/10">
              <Music2 className="h-6 w-6 opacity-40" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/3 rounded bg-black/10" />
              <div className="h-3 w-1/3 rounded bg-black/10" />
            </div>
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 rounded bg-black/[0.06]" />
          ))}
        </div>
      )}
      <div ref={hostRef} className={`transition-opacity duration-500 [&_iframe]:block [&_iframe]:border-0 ${ready ? "opacity-100" : "opacity-0"}`} />
    </div>
  )
}
