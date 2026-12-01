"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import {
  Camera,
  Check,
  Clock,
  Copy,
  Download,
  Facebook,
  Gift,
  Heart,
  Instagram,
  Music,
  QrCode,
  Share2,
  Smile,
  Sparkles,
  Star,
  Sun,
  Twitter,
  Users,
  type LucideIcon,
} from "lucide-react"
import { QRCodeCanvas } from "qrcode.react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { GuestPhotoUploader } from "@/components/sections/guest-photo-uploader"
import { normalizeSnapShare, type TipIcon } from "@/lib/snap-share-content"
import {
  CardText,
  CardTitle,
  ContentCard,
  OUTSIDE_TEXT,
  OUTSIDE_TEXT_MUTED,
  PrimaryButton,
  READABLE_SHADOW,
  SectionHeader,
  aboveTheBeyond,
  cinzel,
  ct,
  palette,
  theSeasons,
} from "@/components/sections/snap-share-ui"

/** Snap & Share — every text and card is edited in dashboard → Page Content → Snap & Share. */

const QR_FG = "#1a1a1a"

const TIP_ICON: Record<TipIcon, LucideIcon> = {
  heart: Heart,
  users: Users,
  sparkles: Sparkles,
  clock: Clock,
  camera: Camera,
  sun: Sun,
  music: Music,
  star: Star,
  smile: Smile,
  gift: Gift,
}

const SOCIALS = [
  { platform: "facebook", Icon: Facebook, label: "Facebook" },
  { platform: "twitter", Icon: Twitter, label: "X" },
  { platform: "instagram", Icon: Instagram, label: "Instagram" },
  { platform: "tiktok", Icon: Share2, label: "TikTok" },
] as const

type Platform = (typeof SOCIALS)[number]["platform"]

/** One column of the info card. */
const INFO_COL = "flex min-w-0 flex-col gap-2 py-2.5 first:pt-0 last:pb-0 md:px-6 md:py-0 md:first:pl-0 md:last:pr-0"

/** Small square button: label under the icon on phones, icon only on desktop. */
const ICON_BTN =
  "flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border border-motif-deep/20 bg-white px-1 py-2 shadow-sm transition-all hover:-translate-y-0.5 hover:border-motif-accent/50 hover:bg-motif-accent/5 md:h-9 md:w-9 md:p-0"

/** Static class names so Tailwind keeps them: columns for 1–3 info blocks on desktop. */
const INFO_COLS = ["", "", "md:grid-cols-2", "md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.2fr)]"]

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000)
    } catch (err) {
      console.error("Failed to copy: ", err)
    }
  }
  return { copied, copy }
}

const HAIRLINE = "color-mix(in srgb, var(--color-motif-deep) 30%, transparent)"

/** Elegant heading: fine spaced capitals between hairlines (left-aligned, no lines, on desktop) */
function InfoHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center justify-center gap-2.5 md:justify-start">
      <span className="h-px w-6 md:hidden" style={{ background: `linear-gradient(to right, transparent, ${HAIRLINE})` }} aria-hidden />
      <span className={`${cinzel.className} text-[0.62rem] font-semibold uppercase tracking-[0.24em] sm:text-[0.66rem]`} style={{ color: palette.heading }}>
        {children}
      </span>
      <span className="h-px w-6 md:hidden" style={{ background: `linear-gradient(to left, transparent, ${HAIRLINE})` }} aria-hidden />
    </h3>
  )
}

/** Hairline · diamond · hairline, between the blocks on phones */
function Ornament() {
  return (
    <span className="mb-1 flex items-center justify-center gap-2 md:hidden" aria-hidden>
      <span className="h-px w-8" style={{ background: `linear-gradient(to right, transparent, ${HAIRLINE})` }} />
      <span className="h-1.5 w-1.5 rotate-45 border" style={{ borderColor: palette.accent }} />
      <span className="h-px w-8" style={{ background: `linear-gradient(to left, transparent, ${HAIRLINE})` }} />
    </span>
  )
}

function downloadQR(canvasId: string, fileName: string) {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null
  if (!canvas) return
  const link = document.createElement("a")
  link.download = fileName.replace(/\s+/g, "").toLowerCase()
  link.href = canvas.toDataURL("image/png")
  link.click()
}

export function SnapShare() {
  const siteConfig = useSiteConfig()
  const c = useMemo(() => normalizeSnapShare(siteConfig.snapShare), [siteConfig.snapShare])
  const { copied, copy } = useCopy()
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [canShare, setCanShare] = useState(false)
  const [showMobileQr, setShowMobileQr] = useState(false)

  const { groomNickname, brideNickname } = siteConfig.couple
  const filePrefix = `${groomNickname}-${brideNickname}`
  const hashtags = c.hashtag
  const allHashtagsText = hashtags.join(" ")

  useEffect(() => {
    setWebsiteUrl(`${window.location.origin}${window.location.pathname}`)
    setCanShare(typeof navigator.share === "function")
  }, [])

  const shareText = [c.invite.shareText, websiteUrl, allHashtagsText].filter(Boolean).join(" ")
  const uploadUrl = websiteUrl ? `${websiteUrl}#snap-share` : ""

  const nativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: c.invite.title, text: [c.invite.shareText, allHashtagsText].filter(Boolean).join(" "), url: websiteUrl }).catch(() => {})
    } else {
      await copy("caption", shareText)
    }
  }

  const shareOnSocial = async (platform: Platform) => {
    const encodedUrl = encodeURIComponent(websiteUrl)
    if (platform === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, "_blank", "noopener,width=600,height=500")
    } else if (platform === "twitter") {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,width=600,height=500")
    } else {
      // Instagram/TikTok have no web share link: use the phone's share menu, or copy the caption
      await nativeShare()
    }
  }

  const socials = SOCIALS.filter((s) => c.invite[s.platform])
  const infoCount = [c.hashtagCard.show, c.steps.show && c.steps.items.length > 0, c.tips.show && c.tips.items.length > 0].filter(Boolean).length

  return (
    <section
      id="snap-share"
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-10 bg-transparent pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14`}
    >
      <div className="relative z-20 mx-auto max-w-6xl px-3 sm:px-6 md:px-8">
        <SectionHeader main={c.header.title} script={c.header.script} intro={c.header.intro || undefined} />

        {/* Upload (+ scan-to-upload QR on wider screens) */}
        <div className="mt-5 sm:mt-6">
          <GuestPhotoUploader
            title={c.upload.title}
            text={c.upload.text}
            aside={
              c.upload.showQr ? (
                <div className="flex h-full w-52 flex-col items-center justify-center gap-2.5 text-center">
                  <span
                    className={`${cinzel.className} inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-motif-deep/10 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em]`}
                    style={{ color: palette.label }}
                  >
                    <QrCode className="h-3.5 w-3.5 shrink-0" /> {c.upload.qrLabel}
                  </span>
                  <div className="rounded-lg border border-motif-deep/15 bg-white p-1.5 shadow-sm">
                    {uploadUrl ? (
                      <QRCodeCanvas id="upload-qr" value={uploadUrl} size={112} level="H" includeMargin fgColor={QR_FG} className="h-auto max-w-full" />
                    ) : (
                      <div className="h-[112px] w-[112px] animate-pulse rounded-lg bg-motif-deep/5" />
                    )}
                  </div>
                  {c.upload.qrText && <CardText className="max-w-[12rem] !text-[0.72rem] !leading-snug">{c.upload.qrText}</CardText>}
                  <div className={`${cinzel.className} flex items-center gap-3 text-[0.6rem] font-semibold uppercase tracking-[0.1em]`} style={{ color: palette.accent }}>
                    <button type="button" onClick={() => downloadQR("upload-qr", `${filePrefix}-upload-photos-qr.png`)} className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                      <Download className="h-3 w-3" /> Save QR
                    </button>
                    <span className="h-3 w-px bg-motif-deep/20" aria-hidden />
                    <button type="button" onClick={() => copy("upload", uploadUrl)} className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                      {copied === "upload" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied === "upload" ? "Copied" : "Copy link"}
                    </button>
                  </div>
                </div>
              ) : undefined
            }
          />
        </div>

        {/* Hashtag · how it works · tips — one card; columns on desktop, stacked on phones */}
        {infoCount > 0 && (
          <ContentCard className="mt-3 sm:mt-4">
            <div className={`grid grid-cols-1 md:divide-x md:divide-motif-deep/10 ${INFO_COLS[infoCount]}`}>
              {c.hashtagCard.show && (
                <div className={INFO_COL}>
                  <InfoHeading>{c.hashtagCard.title}</InfoHeading>
                  {hashtags.length > 0 ? (
                    <>
                      <div className="flex flex-wrap justify-center gap-1.5 md:justify-start">
                        {hashtags.map((hashtag, index) => {
                          const isCopied = copied === `tag-${index}`
                          return (
                            <button
                              key={`${hashtag}-${index}`}
                              type="button"
                              onClick={() => copy(`tag-${index}`, hashtag)}
                              className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 transition-colors active:scale-[0.98] ${
                                isCopied ? "border-motif-accent bg-motif-accent/10" : "border-motif-deep/20 bg-white hover:border-motif-accent/50"
                              }`}
                              aria-label={`Copy ${hashtag}`}
                            >
                              <span className={`font-goudy-italic ${ct.body} break-all font-semibold`} style={{ color: isCopied ? palette.accent : palette.heading }}>
                                {hashtag}
                              </span>
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent }} />
                              ) : (
                                <Copy className="h-3 w-3 shrink-0" style={{ color: palette.label }} />
                              )}
                            </button>
                          )
                        })}
                      </div>
                      <CardText className="!text-xs md:text-left">
                        {copied?.startsWith("tag-") ? "Copied! Add it to your caption." : c.hashtagCard.hint}
                        {hashtags.length > 1 && (
                          <button
                            type="button"
                            onClick={() => copy("all-tags", allHashtagsText)}
                            className="ml-1.5 font-semibold underline underline-offset-2"
                            style={{ color: palette.accent }}
                          >
                            {copied === "all-tags" ? "All copied!" : "Copy all"}
                          </button>
                        )}
                      </CardText>
                    </>
                  ) : (
                    <CardText className="md:text-left">Share your posts and tag us so we can see them!</CardText>
                  )}
                </div>
              )}

              {c.steps.show && c.steps.items.length > 0 && (
                <div className={INFO_COL}>
                  {c.hashtagCard.show && <Ornament />}
                  <InfoHeading>{c.steps.title}</InfoHeading>
                  <ol className="mx-auto w-full max-w-sm space-y-1.5 md:max-w-none">
                    {c.steps.items.map((step, i) => (
                      <li key={`${step}-${i}`} className="flex items-start gap-2.5">
                        <span
                          className="font-goudy-italic mt-px flex h-[1.15rem] w-[1.15rem] shrink-0 items-center justify-center rounded-full border text-[0.7rem] leading-none"
                          style={{ borderColor: "color-mix(in srgb, var(--color-welcome-green) 55%, transparent)", color: palette.accent }}
                        >
                          {i + 1}
                        </span>
                        <span className={`font-goudy-italic ${ct.body} text-left leading-snug`} style={{ color: palette.body }}>
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {c.tips.show && c.tips.items.length > 0 && (
                <div className={INFO_COL}>
                  {(c.hashtagCard.show || (c.steps.show && c.steps.items.length > 0)) && <Ornament />}
                  <InfoHeading>{c.tips.title}</InfoHeading>
                  {/* a compact list on every screen */}
                  <ul className="mx-auto w-full max-w-sm space-y-1.5 md:max-w-none">
                    {c.tips.items.map(({ icon, text }, i) => {
                      const Icon = TIP_ICON[icon] ?? Heart
                      return (
                        <li key={`${text}-${i}`} className="flex items-start gap-2.5 text-left">
                          <Icon className="mt-[0.2rem] h-3.5 w-3.5 shrink-0" strokeWidth={1.5} style={{ color: palette.accent }} />
                          <span className={`font-goudy-italic ${ct.body} leading-snug`} style={{ color: palette.body }}>
                            {text}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </div>
          </ContentCard>
        )}

        {/* Invite others — one slim row on desktop */}
        {c.invite.show && (
          <ContentCard className="mt-3 sm:mt-4">
            <div className="flex flex-col items-center gap-3 md:flex-row md:gap-5">
              {/* QR: always on desktop (small), on request on phones */}
              <div className={`shrink-0 rounded-lg border border-motif-deep/15 bg-white p-1.5 shadow-sm ${showMobileQr ? "block" : "hidden md:block"}`}>
                {websiteUrl ? (
                  <QRCodeCanvas id="snapshare-qr" value={websiteUrl} size={160} includeMargin fgColor={QR_FG} className="!h-[120px] !w-[120px] md:!h-[76px] md:!w-[76px]" />
                ) : (
                  <div className="h-[120px] w-[120px] animate-pulse rounded bg-motif-deep/5 md:h-[76px] md:w-[76px]" />
                )}
              </div>

              <div className="w-full min-w-0 flex-1 text-center md:text-left">
                <CardTitle className="md:text-left">{c.invite.title}</CardTitle>
                {c.invite.text && <CardText className="mt-0.5 md:text-left">{c.invite.text}</CardText>}
              </div>

              {/* Phones: one big Share button that opens the phone's share menu */}
              {canShare && (
                <PrimaryButton onClick={nativeShare} className="w-full md:hidden">
                  <Share2 className="h-4 w-4" /> Share invitation
                </PrimaryButton>
              )}

              <div className="flex w-full flex-col items-center gap-2 md:w-auto md:flex-row md:gap-1.5">
                {socials.length > 0 && (
                  <div className={`grid w-full gap-2 md:flex md:w-auto md:gap-1.5 ${socials.length >= 4 ? "grid-cols-4" : socials.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                    {socials.map(({ platform, Icon, label }) => (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => shareOnSocial(platform)}
                        aria-label={`Share on ${label}`}
                        title={`Share on ${label}`}
                        className={ICON_BTN}
                      >
                        <Icon className="h-4 w-4 shrink-0" style={{ color: palette.accent }} />
                        <span className={`${cinzel.className} truncate text-[0.55rem] font-semibold uppercase tracking-[0.06em] md:sr-only`} style={{ color: palette.heading }}>
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <span className="mx-1 hidden h-6 w-px bg-motif-deep/15 md:block" aria-hidden />

                <div className="flex gap-2 md:gap-1.5">
                  <button
                    type="button"
                    onClick={() => copy("site", websiteUrl)}
                    title="Copy invitation link"
                    aria-label={copied === "site" ? "Link copied" : "Copy invitation link"}
                    className={`${ICON_BTN} !h-9 !w-9 !p-0`}
                  >
                    {copied === "site" ? <Check className="h-4 w-4" style={{ color: palette.accent }} /> : <Copy className="h-4 w-4" style={{ color: palette.accent }} />}
                  </button>
                  <button type="button" onClick={() => downloadQR("snapshare-qr", `${filePrefix}-wedding-qr.png`)} title="Save QR" aria-label="Save QR" className={`${ICON_BTN} hidden md:flex`}>
                    <Download className="h-4 w-4" style={{ color: palette.accent }} />
                  </button>
                  <button type="button" onClick={() => setShowMobileQr((v) => !v)} className={`${ICON_BTN} !h-9 !flex-row !gap-1.5 !py-0 px-3 md:hidden`}>
                    <QrCode className="h-4 w-4" style={{ color: palette.accent }} />
                    <span className={`${cinzel.className} text-[0.6rem] font-semibold uppercase tracking-[0.08em]`} style={{ color: palette.heading }}>
                      {showMobileQr ? "Hide QR" : "Show QR"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            {copied === "caption" && <CardText className="!text-xs">Caption copied — paste it in your post.</CardText>}
            {copied === "site" && <CardText className="!text-xs md:text-right">Link copied ✓</CardText>}
          </ContentCard>
        )}

        {c.closing.show && (c.closing.thanks || c.closing.signoff) && (
          <div className="mt-5 space-y-1.5 px-2 text-center sm:mt-6 md:mt-8">
            {c.closing.thanks && (
              <p className={`font-goudy-italic ${ct.bodyLg}`} style={{ color: OUTSIDE_TEXT_MUTED, textShadow: READABLE_SHADOW }}>
                {c.closing.thanks}
              </p>
            )}
            {c.closing.signoff && (
              <p
                className={`${cinzel.className} ${ct.label} uppercase tracking-[0.18em] sm:tracking-[0.2em]`}
                style={{ color: OUTSIDE_TEXT, textShadow: READABLE_SHADOW }}
              >
                {c.closing.signoff}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
