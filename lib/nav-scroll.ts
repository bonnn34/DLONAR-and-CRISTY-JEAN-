"use client"

/**
 * Smooth jumps to page sections from the navbar / menu.
 * Always a smooth eased glide (no overlay). Respects "reduce motion".
 */

// soft start, long gentle landing
const easeInOutCubic = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2)

let frame: number | null = null

/** Instant jump — overrides the page's CSS `scroll-behavior: smooth`, which would fight the animation. */
const jump = (top: number) => window.scrollTo({ top, behavior: "instant" as ScrollBehavior })

/** Eased scroll to `top`, cancelling any scroll in progress. */
export function animateScrollTo(top: number, duration = 750): Promise<void> {
  if (frame != null) cancelAnimationFrame(frame)
  const start = window.scrollY
  const delta = top - start
  const t0 = performance.now()
  return new Promise((resolve) => {
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      jump(start + delta * easeInOutCubic(t))
      if (t < 1) frame = requestAnimationFrame(step)
      else {
        frame = null
        resolve()
      }
    }
    frame = requestAnimationFrame(step)
  })
}

/** Page offset of a section, leaving room for the fixed navbar (none for the hero). */
export function sectionTop(id: string): number | null {
  const el = document.getElementById(id)
  if (!el) return null
  const navHeight = id === "home" ? 0 : window.innerWidth >= 768 ? 64 : 56
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - navHeight)
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/**
 * Go to `#id` with a smooth glide — longer distances take a little longer (capped), with a soft
 * start and a gentle landing. Updates the address bar without adding a history entry per click.
 */
export async function goToSection(href: string): Promise<void> {
  const id = href.replace(/^#/, "")
  const top = sectionTop(id)
  if (top == null) return
  history.replaceState(null, "", `#${id}`)

  if (prefersReducedMotion()) {
    jump(top)
    return
  }

  const distance = Math.abs(top - window.scrollY)
  const duration = Math.min(1700, 650 + Math.sqrt(distance) * 14)
  await animateScrollTo(top, duration)
  // sections may resize as they animate in: settle exactly on the heading
  const settled = sectionTop(id)
  if (settled != null && Math.abs(settled - window.scrollY) > 2) await animateScrollTo(settled, 280)
}
