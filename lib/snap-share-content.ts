/**
 * Snap & Share section — edit in dashboard → Page Content → Snap & Share.
 * Texts may use placeholders such as {coupleNames} or {brideNickname} (see lib/placeholders.ts).
 */

export const TIP_ICONS = ["heart", "users", "sparkles", "clock", "camera", "sun", "music", "star", "smile", "gift"] as const
export type TipIcon = (typeof TIP_ICONS)[number]

export interface SnapTip {
  icon: TipIcon
  text: string
}

export interface SnapShareContent {
  hashtag: string[]
  header: { title: string; script: string; intro: string }
  upload: { title: string; text: string; showQr: boolean; qrLabel: string; qrText: string }
  hashtagCard: { show: boolean; title: string; hint: string }
  steps: { show: boolean; title: string; items: string[] }
  tips: { show: boolean; title: string; items: SnapTip[] }
  invite: {
    show: boolean
    title: string
    text: string
    /** Message used when guests share; the invitation link and hashtags are added after it */
    shareText: string
    facebook: boolean
    twitter: boolean
    instagram: boolean
    tiktok: boolean
  }
  closing: { show: boolean; thanks: string; signoff: string }
}

export const DEFAULT_SNAP_SHARE: SnapShareContent = {
  hashtag: [],
  header: {
    title: "Snap and Share",
    script: "Share your memories",
    intro:
      "Help us remember the little moments of {coupleNames}'s day — every smile, embrace, and candid laugh. Your photos complete our love story.",
  },
  upload: {
    title: "Share Your Photos",
    text: "Your photos appear in our Guest Gallery below.",
    showQr: true,
    qrLabel: "Scan to upload",
    qrText: "Open your phone camera and point it here to upload from your gallery.",
  },
  hashtagCard: { show: true, title: "Our Hashtag", hint: "Tap to copy, then use it on Facebook, Instagram & TikTok." },
  steps: {
    show: true,
    title: "How It Works",
    items: [
      "Scan the QR or scroll to the upload card.",
      "Type your name and choose your photos.",
      "Tap upload — they appear in the Guest Gallery.",
    ],
  },
  tips: {
    show: true,
    title: "Photo Tips",
    items: [
      { icon: "heart", text: "Candid smiles, hugs and happy tears are our favourites." },
      { icon: "users", text: "Snap your table, your squad and the dance floor." },
      { icon: "sparkles", text: "Hold steady and use natural light when you can." },
      { icon: "clock", text: "Upload anytime — during or after the celebration." },
    ],
  },
  invite: {
    show: true,
    title: "Invite Others to Join",
    text: "Share the invitation so friends and family can celebrate with us too.",
    shareText: "Celebrate {coupleNames}'s wedding!",
    facebook: true,
    twitter: true,
    instagram: true,
    tiktok: true,
  },
  closing: {
    show: true,
    thanks: "Thank you for helping make {coupleNames}'s celebration memorable.",
    signoff: "Thank you for sharing the joy",
  },
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
const str = (v: unknown, d: string) => (typeof v === "string" ? v : d)
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d)

/** Fill in missing content; keep blank list entries while editing so newly added fields remain editable. */
export function normalizeSnapShare(raw: unknown, options: { preserveEmpty?: boolean } = {}): SnapShareContent {
  const r = isObject(raw) ? raw : {}
  const d = DEFAULT_SNAP_SHARE
  const part = <K extends keyof SnapShareContent>(k: K) => (isObject(r[k]) ? (r[k] as Record<string, unknown>) : {})
  const h = part("header"), u = part("upload"), hc = part("hashtagCard"), s = part("steps"), t = part("tips"), i = part("invite"), c = part("closing")

  return {
    hashtag: Array.isArray(r.hashtag) ? r.hashtag.filter((x): x is string => typeof x === "string" && (options.preserveEmpty || x.trim() !== "")) : d.hashtag,
    header: { title: str(h.title, d.header.title), script: str(h.script, d.header.script), intro: str(h.intro, d.header.intro) },
    upload: {
      title: str(u.title, d.upload.title),
      text: str(u.text, d.upload.text),
      showQr: bool(u.showQr, d.upload.showQr),
      qrLabel: str(u.qrLabel, d.upload.qrLabel),
      qrText: str(u.qrText, d.upload.qrText),
    },
    hashtagCard: { show: bool(hc.show, true), title: str(hc.title, d.hashtagCard.title), hint: str(hc.hint, d.hashtagCard.hint) },
    steps: {
      show: bool(s.show, true),
      title: str(s.title, d.steps.title),
      items: Array.isArray(s.items) ? s.items.filter((x): x is string => typeof x === "string" && (options.preserveEmpty || x.trim() !== "")) : d.steps.items,
    },
    tips: {
      show: bool(t.show, true),
      title: str(t.title, d.tips.title),
      items: Array.isArray(t.items)
        ? t.items.filter(isObject).map((x) => ({
            icon: (TIP_ICONS as readonly string[]).includes(x.icon as string) ? (x.icon as TipIcon) : "heart",
            text: str(x.text, ""),
          })).filter((x) => options.preserveEmpty || x.text.trim())
        : d.tips.items,
    },
    invite: {
      show: bool(i.show, true),
      title: str(i.title, d.invite.title),
      text: str(i.text, d.invite.text),
      shareText: str(i.shareText, d.invite.shareText),
      facebook: bool(i.facebook, true),
      twitter: bool(i.twitter, true),
      instagram: bool(i.instagram, true),
      tiktok: bool(i.tiktok, true),
    },
    closing: { show: bool(c.show, true), thanks: str(c.thanks, d.closing.thanks), signoff: str(c.signoff, d.closing.signoff) },
  }
}
