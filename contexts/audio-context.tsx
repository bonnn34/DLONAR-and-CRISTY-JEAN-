"use client"

import { createContext, useContext, useEffect, useId, useMemo, useRef, ReactNode, useCallback } from "react"

/** Whatever is playing the background music (an <audio> file or a hidden YouTube player). */
export interface MusicController {
  play: () => Promise<void> | void
  pause: () => void
  isPaused: () => boolean
  /** True once music has actually started (stops the "start on first tap" listener) */
  hasStarted?: () => boolean
}

interface AudioContextType {
  controllerRef: React.MutableRefObject<MusicController | null>
  pauseMusic: () => void
  resumeMusic: () => void
  /** A section's player started: pause every other player and the background music */
  mediaStarted: (id: string, stop: () => void) => void
  /** A section's player paused/ended: the background music comes back once nothing else plays */
  mediaStopped: (id: string) => void
}

const AudioContext = createContext<AudioContextType | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const controllerRef = useRef<MusicController | null>(null)
  const interruptedByExternalRef = useRef(false)

  // Used by sections that play their own media (couple video, playlist)
  const pauseMusic = useCallback(() => {
    const c = controllerRef.current
    if (c && !c.isPaused()) {
      interruptedByExternalRef.current = true
      c.pause()
    }
  }, [])

  const resumeMusic = useCallback(() => {
    const c = controllerRef.current
    if (interruptedByExternalRef.current && c?.isPaused()) {
      Promise.resolve(c.play()).catch((error) => console.log("Resume playback blocked:", error))
    }
    interruptedByExternalRef.current = false
  }, [])

  // One section player at a time (couple video, prewedding film, playlist…)
  const playingRef = useRef(new Map<string, () => void>())

  const mediaStarted = useCallback(
    (id: string, stop: () => void) => {
      const playing = playingRef.current
      for (const [other, stopOther] of [...playing]) {
        if (other === id) continue
        playing.delete(other) // before stopping, so its own "paused" event doesn't bring the music back
        try {
          stopOther()
        } catch {
          // player already gone
        }
      }
      playing.set(id, stop)
      pauseMusic()
    },
    [pauseMusic],
  )

  const mediaStopped = useCallback(
    (id: string) => {
      const playing = playingRef.current
      if (!playing.delete(id)) return
      if (playing.size === 0) resumeMusic()
    },
    [resumeMusic],
  )

  return (
    <AudioContext.Provider value={{ controllerRef, pauseMusic, resumeMusic, mediaStarted, mediaStopped }}>
      {children}
    </AudioContext.Provider>
  )
}

export function useAudio() {
  const context = useContext(AudioContext)
  if (!context) {
    throw new Error("useAudio must be used within an AudioProvider")
  }
  return context
}

/**
 * For a section's own player: call `started()` when it plays and `stopped()` when it pauses or ends.
 * Starting one pauses the others (via their `stop`) and the background music; the music resumes
 * when the last one stops. Unmounting counts as stopped.
 */
export function useMediaSession(stop: () => void) {
  const id = useId()
  const { mediaStarted, mediaStopped } = useAudio()
  const stopRef = useRef(stop)
  stopRef.current = stop

  useEffect(() => () => mediaStopped(id), [id, mediaStopped])

  return useMemo(
    () => ({
      started: () => mediaStarted(id, () => stopRef.current()),
      stopped: () => mediaStopped(id),
    }),
    [id, mediaStarted, mediaStopped],
  )
}
