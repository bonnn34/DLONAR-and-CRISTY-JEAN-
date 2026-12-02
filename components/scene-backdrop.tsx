"use client"

import { useEffect, useMemo, useState, type CSSProperties } from "react"
import Image from "next/image"
import { plainColors, SPEED_SECONDS, type Backdrop } from "@/lib/backdrop"
import "./scene-backdrop.css"

/**
 * Background layer (absolute, behind everything) for the Loading Screen, Envelope and Hero.
 * Renders nothing for the "Site theme" plain template, so the screen keeps its own background.
 */

// Deterministic positions so server and client agree
const BOKEH = Array.from({ length: 9 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 60 + ((i * 53) % 110),
  dur: 14 + ((i * 7) % 10),
  delay: -((i * 3.1) % 14),
}))
const SPARKLES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 41) % 100,
  top: (i * 67) % 100,
  dur: 2.4 + ((i * 13) % 20) / 10,
  delay: -((i * 0.7) % 4),
}))

const useIsPhone = () => {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const update = () => setPhone(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return phone
}

export function SceneBackdrop({
  bg,
  className = "",
  onReady,
}: {
  bg: Backdrop
  className?: string
  /** Called once the first photo has loaded (or right away for plain/marquee) */
  onReady?: () => void
}) {
  const speed = SPEED_SECONDS[bg.type === "marquee" ? bg.marquee.speed : bg.plain.speed]
  const rootStyle = { "--sb-speed": speed } as CSSProperties

  useEffect(() => {
    if (bg.type !== "slideshow") onReady?.()
  }, [bg.type, onReady])

  if (bg.type === "plain") return <Plain bg={bg} className={className} style={rootStyle} />
  return (
    <div className={`scene-backdrop ${className}`} style={rootStyle} aria-hidden>
      {bg.type === "marquee" ? <Marquee m={bg.marquee} /> : <Slideshow s={bg.slideshow} onReady={onReady} />}
      {bg.overlay.strength > 0 && (
        <div className="scene-backdrop__overlay" style={{ background: bg.overlay.color, opacity: bg.overlay.strength / 100 }} />
      )}
    </div>
  )
}

function Plain({ bg, className, style }: { bg: Backdrop; className: string; style: CSSProperties }) {
  const colors = plainColors(bg.plain)
  const fx = bg.plain.effect
  if (!colors && fx === "none") return null
  return (
    <div
      className={`scene-backdrop ${fx === "drift" ? "scene-backdrop--drift" : ""} ${className}`}
      style={{ ...style, ...(colors ? { background: `linear-gradient(${bg.plain.angle}deg, ${colors[0]}, ${colors[1]})` } : {}) }}
      aria-hidden
    >
      {fx === "glow" && <div className="scene-backdrop__fx scene-backdrop__fx--glow" />}
      {fx === "shimmer" && <div className="scene-backdrop__fx scene-backdrop__fx--shimmer" />}
      {fx === "bokeh" &&
        BOKEH.map((b, i) => (
          <span
            key={i}
            className="scene-backdrop__bokeh"
            style={{ left: `${b.left}%`, width: b.size, height: b.size, "--dur": `${b.dur}s`, "--delay": `${b.delay}s` } as CSSProperties}
          />
        ))}
      {fx === "sparkles" &&
        SPARKLES.map((s, i) => (
          <span
            key={i}
            className="scene-backdrop__sparkle"
            style={{ left: `${s.left}%`, top: `${s.top}%`, "--dur": `${s.dur}s`, "--delay": `${s.delay}s` } as CSSProperties}
          />
        ))}
    </div>
  )
}

function Marquee({ m }: { m: Backdrop["marquee"] }) {
  const rows = useMemo(() => {
    if (m.images.length === 0) return []
    // spread the photos over the rows, each row starting at a different photo
    return Array.from({ length: m.rows }, (_, r) => {
      const list = m.images.map((_, i) => m.images[(i + r * 2) % m.images.length])
      // enough tiles to cover wide screens, then doubled for a seamless loop
      const filled = list.length >= 6 ? list : Array.from({ length: 6 }, (_, i) => list[i % list.length])
      return filled
    })
  }, [m.images, m.rows])

  return (
    <div
      className={`scene-backdrop__marquee ${m.tilt ? "scene-backdrop__marquee--tilt" : ""} ${m.rounded ? "scene-backdrop--rounded" : ""}`}
      style={{ "--sb-gap": `${m.gap}px`, padding: m.tilt ? 0 : `${m.gap}px 0` } as CSSProperties}
    >
      {rows.map((list, r) => (
        <div key={r} className={`scene-backdrop__row ${m.alternate && r % 2 === 1 ? "scene-backdrop__row--reverse" : ""}`}>
          <div className="scene-backdrop__track" style={{ "--sb-row-dur": `${list.length * 7 + r * 4}s` } as CSSProperties}>
            {[...list, ...list].map((src, i) => (
              <span key={i} className="scene-backdrop__tile relative block overflow-hidden">
                {/* resized by Next.js — the originals are large */}
                <Image src={src} alt="" fill sizes="(max-width: 768px) 45vw, 28vw" quality={70} className="object-cover" loading={i < 4 ? "eager" : "lazy"} draggable={false} />
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Slideshow({ s, onReady }: { s: Backdrop["slideshow"]; onReady?: () => void }) {
  const phone = useIsPhone()
  const all = phone && s.mobileImages.length ? s.mobileImages : s.images
  const images = s.single ? all.slice(0, 1) : all
  const [index, setIndex] = useState(0)
  // mount photos one ahead of the current one, so they load progressively
  const [mounted, setMounted] = useState(2)

  useEffect(() => {
    setIndex(0)
    setMounted(2)
  }, [images.length, phone])

  useEffect(() => {
    if (images.length <= 1) return
    const t = window.setInterval(() => {
      if (document.hidden) return
      setIndex((i) => (i + 1) % images.length)
    }, s.seconds * 1000)
    return () => window.clearInterval(t)
  }, [images.length, s.seconds])

  useEffect(() => setMounted((c) => Math.min(images.length, Math.max(c, index + 2))), [index, images.length])

  useEffect(() => {
    if (images.length === 0) onReady?.()
  }, [images.length, onReady])

  return (
    <div className={`absolute inset-0 scene-backdrop--${s.transition}`} style={{ "--sb-slide-dur": `${s.seconds + 1.5}s` } as CSSProperties}>
      {images.slice(0, mounted).map((src, i) => (
        <Image
          key={`${src}-${i}`}
          src={src}
          alt=""
          fill
          sizes="100vw"
          quality={80}
          priority={i === 0}
          className={`scene-backdrop__slide ${i === index ? "is-active" : ""}`}
          draggable={false}
          onLoad={i === 0 ? onReady : undefined}
        />
      ))}
    </div>
  )
}
