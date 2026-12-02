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
  topLeft: "/decoration/deco/top-left.webp",
  topRight: "/decoration/deco/top-right.webp",
  bottomLeft: "/decoration/deco/left-bottom.webp",
  bottomRight: "/decoration/deco/right-bottom.webp",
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
