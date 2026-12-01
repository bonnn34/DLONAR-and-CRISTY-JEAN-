"use client"

import type React from "react"
import { motion } from "motion/react"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import { ExternalLink, MapPin, Phone, Tag } from "lucide-react"
import { sectionType } from "@/lib/section-typography"
import { mapsHref, safeHref, type AccBlock, type AccHighlight, type AccPlace } from "@/lib/accommodation-content"

/** Building blocks of the Accommodation section (look only — content comes from the dashboard). */

export const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600", "700"] })

export const theSeasons = localFont({
  src: "../../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

export const aboveTheBeyond = localFont({
  src: "../../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

export const palette = {
  body: "var(--color-welcome-text)",
  heading: "var(--color-welcome-navy)",
  label: "var(--color-welcome-heading)",
  accent: "var(--color-welcome-green)",
} as const

export const cardStyle = {
  background: "var(--color-welcome-bg)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

const softPanelStyle = {
  background: "var(--color-welcome-bg-soft)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 10%, transparent)",
} as const

const accentPanelStyle = {
  background:
    "linear-gradient(135deg, color-mix(in srgb, var(--color-welcome-green) 8%, var(--color-welcome-bg-soft)) 0%, var(--color-welcome-bg-soft) 100%)",
  borderColor: "color-mix(in srgb, var(--color-welcome-green) 22%, transparent)",
} as const

const hairline = "color-mix(in srgb, var(--color-motif-deep) 10%, transparent)"

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] as const },
  }),
}

/** "Blank line = new paragraph", single newlines kept. */
export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <>
      {paras.map((p, i) => (
        <p key={i} className={`whitespace-pre-line ${className}`}>
          {p}
        </p>
      ))}
    </>
  )
}

export function OrnamentalDivider() {
  const line = (dir: "right" | "left") => ({
    background: `linear-gradient(to ${dir}, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent))`,
  })
  return (
    <div className="flex items-center justify-center gap-1.5">
      <span className="h-px w-6 sm:w-10" style={line("right")} />
      <span className="h-0.5 w-0.5 rounded-full bg-motif-deep/45 sm:h-1 sm:w-1" aria-hidden />
      <span className="h-px w-6 sm:w-10" style={line("left")} />
    </div>
  )
}

const labelClass = `${cinzel.className} ${sectionType.label} font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em]`

function SoftPanel({ children, className = "", accent = false }: { children: React.ReactNode; className?: string; accent?: boolean }) {
  return (
    <div className={`rounded-md border px-4 py-3.5 sm:rounded-lg sm:px-5 sm:py-4 ${className}`} style={accent ? accentPanelStyle : softPanelStyle}>
      {children}
    </div>
  )
}

function Highlight({ h }: { h: AccHighlight }) {
  const href = safeHref(h.link)
  return (
    <SoftPanel accent>
      {h.label && (
        <p className={`${labelClass} mb-2`} style={{ color: palette.label }}>
          {h.label}
        </p>
      )}
      {h.title && (
        <p className={`${cinzel.className} ${sectionType.subheader} font-semibold leading-snug`} style={{ color: palette.heading }}>
          {h.title}
        </p>
      )}
      {h.text && (
        <div className={`font-goudy-italic space-y-2 ${h.title ? "mt-2" : ""} ${sectionType.textSnug}`} style={{ color: palette.body }}>
          <Paragraphs text={h.text} />
        </div>
      )}
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${cinzel.className} ${sectionType.label} mt-3 inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-white/60`}
          style={{ color: palette.accent, borderColor: "color-mix(in srgb, var(--color-welcome-green) 35%, transparent)" }}
        >
          <ExternalLink className="h-3 w-3" /> {h.linkLabel || "Open link"}
        </a>
      )}
    </SoftPanel>
  )
}

/** Small icon links under a place: map, phone, website. */
function PlaceLinks({ p }: { p: AccPlace }) {
  const map = mapsHref(p)
  const link = safeHref(p.link)
  const tel = p.phone.trim() ? `tel:${p.phone.replace(/[^\d+]/g, "")}` : ""
  if (!map && !link && !tel) return null
  const chip = `${cinzel.className} inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-white/70`
  const chipStyle = { color: palette.accent, borderColor: "color-mix(in srgb, var(--color-welcome-green) 30%, transparent)" }
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {map && (
        <a href={map} target="_blank" rel="noopener noreferrer" className={chip} style={chipStyle}>
          <MapPin className="h-3 w-3" /> Map
        </a>
      )}
      {tel && (
        <a href={tel} className={chip} style={chipStyle}>
          <Phone className="h-3 w-3" /> {p.phone}
        </a>
      )}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className={chip} style={chipStyle}>
          <ExternalLink className="h-3 w-3" /> {/facebook\.com/i.test(link) ? "Facebook" : "Website"}
        </a>
      )}
    </div>
  )
}

function PlaceBody({ p }: { p: AccPlace }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={`${cinzel.className} font-semibold leading-snug`} style={{ color: palette.heading }}>
          {p.name}
        </span>
        {p.badge && (
          <span
            className={`${cinzel.className} inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em]`}
            style={{ background: "color-mix(in srgb, var(--color-welcome-green) 14%, transparent)", color: palette.accent }}
          >
            <Tag className="h-2.5 w-2.5" /> {p.badge}
          </span>
        )}
      </div>
      {p.address && <p className={`font-goudy-italic mt-0.5 text-[0.85em] leading-snug opacity-80`} style={{ color: palette.body }}>{p.address}</p>}
      {p.note && <p className="mt-1 leading-[1.6]" style={{ color: palette.body }}>{p.note}</p>}
      <PlaceLinks p={p} />
    </div>
  )
}

function PlaceRow({ p }: { p: AccPlace }) {
  return (
    <li className="flex items-start gap-3 rounded-md border px-3 py-2.5 sm:rounded-lg sm:px-4 sm:py-3" style={softPanelStyle}>
      {p.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-md object-cover sm:h-16 sm:w-16" />
      )}
      <PlaceBody p={p} />
    </li>
  )
}

function PlaceCard({ p }: { p: AccPlace }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border" style={softPanelStyle}>
      {p.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
      )}
      <div className="px-3.5 py-3 sm:px-4">
        <PlaceBody p={p} />
      </div>
    </li>
  )
}

/** Places grouped by their category (in the order categories first appear). */
function Places({ places, layout }: { places: AccPlace[]; layout: AccBlock["placesLayout"] }) {
  const groups: { name: string; items: AccPlace[] }[] = []
  for (const p of places) {
    const g = groups.find((x) => x.name === p.category.trim())
    if (g) g.items.push(p)
    else groups.push({ name: p.category.trim(), items: [p] })
  }
  const grouped = groups.some((g) => g.name)

  if (layout === "cards" && grouped) {
    // one panel per category, two columns on wider screens
    return (
      <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 sm:gap-4">
        {groups.map((g) => (
          <SoftPanel key={g.name || "other"} className="h-full">
            {g.name && (
              <p className={`${labelClass} mb-3 border-b pb-2.5`} style={{ color: palette.label, borderColor: hairline }}>
                {g.name}
              </p>
            )}
            <ul className="list-none space-y-3 pl-0">
              {g.items.map((p, i) => (
                <li key={`${p.name}-${i}`} className="flex items-start gap-3">
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-md object-cover" />
                  )}
                  <PlaceBody p={p} />
                </li>
              ))}
            </ul>
          </SoftPanel>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g.name || "other"}>
          {g.name && (
            <p className={`${labelClass} mb-2`} style={{ color: palette.label }}>
              {g.name}
            </p>
          )}
          <ul className={layout === "cards" ? "grid list-none grid-cols-1 gap-3 pl-0 sm:grid-cols-2" : "list-none space-y-2 pl-0"}>
            {g.items.map((p, i) => (layout === "cards" ? <PlaceCard key={`${p.name}-${i}`} p={p} /> : <PlaceRow key={`${p.name}-${i}`} p={p} />))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export const blockId = (index: number) => `accommodation-${index + 1}`

export function Block({ block, index, number }: { block: AccBlock; index: number; number?: string }) {
  const places = block.places.filter((p) => !p.hidden && p.name.trim())
  return (
    <motion.article
      id={blockId(index)}
      className="scroll-mt-24"
      custom={Math.min(index, 4) * 0.06}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-30px" }}
      variants={fadeUp}
    >
      <header className="mb-4 sm:mb-5">
        <div className="flex items-baseline gap-3 sm:gap-3.5">
          {number && (
            <span className={`${cinzel.className} ${sectionType.label} shrink-0 font-semibold tabular-nums tracking-[0.12em]`} style={{ color: palette.accent }}>
              {number}
            </span>
          )}
          <h3
            className={`${theSeasons.className} text-lg font-semibold uppercase leading-tight tracking-[0.1em] sm:text-xl md:text-2xl md:tracking-[0.12em]`}
            style={{ color: palette.heading }}
          >
            {block.title}
          </h3>
        </div>
        <div
          className="mt-3 h-px w-full max-w-[10rem] sm:mt-3.5 sm:max-w-[12rem]"
          style={{ background: "linear-gradient(to right, color-mix(in srgb, var(--color-welcome-green) 55%, transparent), transparent)" }}
          aria-hidden
        />
      </header>

      <div className={`font-goudy-italic space-y-3 sm:space-y-3.5 ${sectionType.textRelaxed}`} style={{ color: palette.body }}>
        {block.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={block.image} alt="" loading="lazy" className="aspect-[16/9] w-full rounded-lg object-cover shadow-sm" />
        )}
        {block.text && <Paragraphs text={block.text} />}
        {block.highlight.show && (block.highlight.title || block.highlight.text || block.highlight.label) && <Highlight h={block.highlight} />}
        {places.length > 0 && (
          <>
            {block.placesIntro && <Paragraphs text={block.placesIntro} />}
            <Places places={places} layout={block.placesLayout} />
            {block.placesOutro && <Paragraphs text={block.placesOutro} />}
          </>
        )}
      </div>
    </motion.article>
  )
}
