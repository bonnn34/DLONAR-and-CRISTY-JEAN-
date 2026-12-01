/**
 * Flower corners shown in the corners of most sections (Hero, Gallery, Entourage, FAQ, …).
 * Edit in dashboard → Page Content → Corner Decorations: switch them off, or upload new images.
 */

export type Corner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight"

export interface DecorationsContent {
  /** Off = no corner flowers anywhere on the invitation */
  show: boolean
  topLeft: string
  topRight: string
  bottomLeft: string
  bottomRight: string
}

export const DEFAULT_DECORATIONS: DecorationsContent = {
  show: true,
  topLeft: "/decoration/deco/left-top-corner.webp",
  topRight: "/decoration/deco/right-top-corner.webp",
  bottomLeft: "/decoration/deco/left-bottom-corner.webp",
  bottomRight: "/decoration/deco/right-bottom-corner.webp",
}

const CORNERS: Corner[] = ["topLeft", "topRight", "bottomLeft", "bottomRight"]

/**
 * Image for each corner, or "" when it should not be shown
 * (switched off, or left empty). `own` lets a section use its own images.
 */
export function cornerImages(
  value: Partial<DecorationsContent> | undefined,
  own?: Partial<Record<Corner, string>>,
): Record<Corner, string> {
  const d = { ...DEFAULT_DECORATIONS, ...(value ?? {}) }
  const out = {} as Record<Corner, string>
  for (const c of CORNERS) out[c] = d.show === false ? "" : ((own ? own[c] : d[c]) ?? "")
  return out
}
