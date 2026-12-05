/**
 * Flower corners shown in the corners of most sections (Hero, Gallery, Entourage, FAQ, …).
 * Edit in dashboard → Page Content → Corner Decorations: switch them off, or upload new images.
 */

import type { CSSProperties } from "react"

export type Corner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
export const CORNERS: readonly Corner[] = ["topLeft", "topRight", "bottomLeft", "bottomRight"]
export const CORNER_LABELS: Record<Corner, string> = { topLeft: "Top left", topRight: "Top right", bottomLeft: "Bottom left", bottomRight: "Bottom right" }

export interface CornerAppearance {
  /** null keeps the original opacity of each section. */
  opacity: number | null
  /** Percentage of the section's responsive ornament size. */
  size: number
  /** Offset in pixels: positive x = right, positive y = down. */
  x: number
  y: number
}

export const DEFAULT_CORNER_APPEARANCE: CornerAppearance = { opacity: null, size: 100, x: 0, y: 0 }

export interface DecorationsContent {
  /** Off = no corner flowers anywhere on the invitation */
  show: boolean
  topLeft: string
  topRight: string
  bottomLeft: string
  bottomRight: string
  appearance: Record<Corner, CornerAppearance>
}

export const DEFAULT_DECORATIONS: DecorationsContent = {
  show: true,
  topLeft: "/decoration/deco/top-left.webp",
  topRight: "/decoration/deco/top-right.webp",
  bottomLeft: "/decoration/deco/left-bottom.webp",
  bottomRight: "/decoration/deco/right-bottom.webp",
  appearance: Object.fromEntries(CORNERS.map((corner) => [corner, { ...DEFAULT_CORNER_APPEARANCE }])) as Record<Corner, CornerAppearance>,
}

const object = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}
const number = (value: unknown, fallback: number, min: number, max: number) => typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback

/** Keep old image-only saves and fill partial appearance settings safely. */
export function normalizeDecorations(value: unknown): DecorationsContent {
  const raw = object(value)
  const appearance = object(raw.appearance)
  return {
    show: typeof raw.show === "boolean" ? raw.show : true,
    ...Object.fromEntries(CORNERS.map((corner) => [corner, typeof raw[corner] === "string" ? raw[corner] : DEFAULT_DECORATIONS[corner]])) as Record<Corner, string>,
    appearance: Object.fromEntries(CORNERS.map((corner) => {
      const a = object(appearance[corner])
      return [corner, {
        opacity: typeof a.opacity === "number" && Number.isFinite(a.opacity) ? number(a.opacity, 100, 0, 100) : null,
        size: number(a.size, 100, 25, 200),
        x: number(a.x, 0, -300, 300),
        y: number(a.y, 0, -300, 300),
      }]
    })) as Record<Corner, CornerAppearance>,
  }
}

/** Individual transforms preserve section sizing and any existing image transforms. */
export function cornerAppearanceStyle(a: CornerAppearance, corner: Corner): CSSProperties {
  return {
    ...(a.opacity === null ? {} : { opacity: a.opacity / 100 }),
    scale: String(a.size / 100),
    translate: `${a.x}px ${a.y}px`,
    transformOrigin: `${corner.endsWith("Left") ? "left" : "right"} ${corner.startsWith("top") ? "top" : "bottom"}`,
  }
}

/**
 * Image for each corner, or "" when it should not be shown
 * (switched off, or left empty). `own` lets a section use its own images.
 */
export function cornerImages(
  value: Partial<DecorationsContent> | undefined,
  own?: Partial<Record<Corner, string>>,
): Record<Corner, string> {
  const d = normalizeDecorations(value)
  const out = {} as Record<Corner, string>
  for (const c of CORNERS) {
    if (d.show === false) {
      out[c] = ""
      continue
    }
    const mine = own?.[c]
    // A section's own corner that is still the built-in default follows Corner Decorations,
    // so changing the corners in the dashboard updates every section (Love Story, Details…).
    // An image chosen for the section stays; "" hides that corner.
    out[c] = (own === undefined || mine === undefined || mine === DEFAULT_DECORATIONS[c] ? d[c] : mine) ?? ""
  }
  return out
}
