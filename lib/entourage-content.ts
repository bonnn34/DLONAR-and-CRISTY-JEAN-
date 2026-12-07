/**
 * Wedding Entourage — layout edited in dashboard → Page Content → Entourage.
 * The names come from the Entourage list (dashboard → Entourage & Sponsors); this decides the order
 * of the blocks, their titles, one or two columns, and which categories go together.
 * Category names are matched case-insensitively against each member's RoleCategory.
 */

export type BlockKind = "group" | "pair" | "sponsors" | "heading"
export type BlockLayout = "auto" | "one" | "two"

export interface EntourageBlock {
  kind: BlockKind
  /** Title of a group / heading / sponsors block */
  title: string
  /** group: its categories · pair: the left side's categories */
  left: string[]
  /** pair: the right side's categories */
  right: string[]
  leftTitle: string
  rightTitle: string
  /** group only: auto = one column for 1–2 names, two columns for more */
  layout: BlockLayout
  /** Show each person's role title under their name */
  showRoles: boolean
  hidden?: boolean
}

export interface EntourageContent {
  showCoupleLabel: boolean
  title: string
  script: string
  intro: string
  blocks: EntourageBlock[]
  /** Categories in the list that no block mentions are shown at the end */
  showOthers: boolean
}

const g = (title: string, cats: string[], layout: BlockLayout = "auto", showRoles = true): EntourageBlock => ({
  kind: "group",
  title,
  left: cats,
  right: [],
  leftTitle: "",
  rightTitle: "",
  layout,
  showRoles,
})
const p = (leftTitle: string, left: string[], rightTitle: string, right: string[], showRoles = true): EntourageBlock => ({
  kind: "pair",
  title: "",
  left,
  right,
  leftTitle,
  rightTitle,
  layout: "two",
  showRoles,
})

export const BLANK_BLOCK: EntourageBlock = g("New group", [])

export const DEFAULT_ENTOURAGE: EntourageContent = {
  showCoupleLabel: true,
  title: "Wedding Entourage",
  script: "standing with us",
  intro: "Honoring those who stand with us on our special day",
  blocks: [
    g("The Couple", ["The Couple"], "two"),
    p("Groom’s Parents", ["Parents of the Groom"], "Bride’s Parents", ["Parents of the Bride"]),
    g("Officiating Minister", ["Officiating Minister"], "one", false),
    { ...g("Principal Sponsors", [], "two", false), kind: "sponsors" },
    g("Peer Sponsors", ["Peer Sponsors"], "auto", false),
    p("Family of the Groom", ["Family of the Groom"], "Family of the Bride", ["Family of the Bride"]),
    g("Man of Honor", ["Man of Honor"], "one"),
    p("Best Man", ["Best Man"], "Maid of Honor", ["Maid of Honor", "Matron of Honor"]),
    p("Groomsmen", ["Groomsmen"], "Bridesmaids", ["Bridesmaids"]),
    { ...g("Secondary Sponsors", []), kind: "heading" },
    g("Candle Sponsors", ["Candle Sponsors"]),
    g("Veil Sponsors", ["Veil Sponsors"]),
    g("Cord Sponsors", ["Cord Sponsors"]),
    g("Ribbon Sponsors", ["Ribbon Sponsors"]),
    p("Little Groom", ["Little Groom"], "Little Bride", ["Little Bride"]),
    g("Ring Bearer", ["Ring Bearer"], "one"),
    g("Bible Bearer", ["Bible Bearer"], "one"),
    g("Coin Bearer", ["Coin Bearer"], "one"),
    g("Flower Ladies", ["Flower Ladies", "Flower Girls"], "one"),
  ],
  showOthers: true,
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d)
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : [])

export function normalizeEntourage(raw: unknown): EntourageContent {
  const r = isObject(raw) ? raw : {}
  const d = DEFAULT_ENTOURAGE
  return {
    showCoupleLabel: typeof r.showCoupleLabel === "boolean" ? r.showCoupleLabel : d.showCoupleLabel,
    title: str(r.title, d.title),
    script: str(r.script, d.script),
    intro: str(r.intro, d.intro),
    blocks: Array.isArray(r.blocks)
      ? r.blocks.filter(isObject).map((b) => ({
          kind: (["group", "pair", "sponsors", "heading"] as const).includes(b.kind as BlockKind) ? (b.kind as BlockKind) : "group",
          title: str(b.title),
          left: strs(b.left),
          right: strs(b.right),
          leftTitle: str(b.leftTitle),
          rightTitle: str(b.rightTitle),
          layout: (["auto", "one", "two"] as const).includes(b.layout as BlockLayout) ? (b.layout as BlockLayout) : "auto",
          showRoles: typeof b.showRoles === "boolean" ? b.showRoles : true,
          hidden: b.hidden === true,
        }))
      : d.blocks,
    showOthers: typeof r.showOthers === "boolean" ? r.showOthers : d.showOthers,
  }
}

/** Category key for matching ("Flower Girls" and "flower girls" are the same) */
export const catKey = (s: string) => {
  const key = s.trim().toLowerCase().replace(/\s+/g, " ")
  // Older saved blocks used this spelling; match the list without rewriting saved data.
  return key === "viel sponsors" ? "veil sponsors" : key
}
