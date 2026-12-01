"use client"

import { createContext, useContext, useRef, ReactNode, useCallback } from "react"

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

  return (
    <AudioContext.Provider value={{ controllerRef, pauseMusic, resumeMusic }}>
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
