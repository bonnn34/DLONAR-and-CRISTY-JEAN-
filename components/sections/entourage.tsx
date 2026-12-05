"use client"

import React from "react"
import { useState, useEffect, useMemo } from "react"
import { motion } from "motion/react"
import { catKey, normalizeEntourage, type EntourageBlock } from "@/lib/entourage-content"
import localFont from "next/font/local"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useCornerDecorations } from "@/hooks/use-corner-decorations"
import { CornerDecoration } from "@/components/corner-decoration"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"
import { cinzel } from "@/lib/fonts"


const theSeasons = localFont({
  src: "../../Font/Fontspring-DEMO-theseasons-reg.otf",
  // Demo font: only use it for letters — punctuation/digits render as a demo glyph, so let them fall back
  declarations: [{ prop: "unicode-range", value: "U+0020, U+0041-005A, U+0061-007A" }],
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-the-seasons",
})

const aboveTheBeyond = localFont({
  src: "../../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

const CORNER_DECO_CLASS =
  "block h-auto w-auto max-w-[200px] sm:max-w-[240px] md:max-w-[280px] lg:max-w-[320px] xl:max-w-[380px]"

const cardStyle = {
  background: "var(--color-welcome-bg)",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 14%, transparent)",
  borderWidth: "1px",
  borderStyle: "solid",
  boxShadow:
    "0 8px 28px color-mix(in srgb, var(--color-motif-deep) 7%, transparent), inset 0 1px 0 color-mix(in srgb, white 70%, transparent)",
} as const

const ambientGlowStyle = {
  background:
    "linear-gradient(135deg, color-mix(in srgb, var(--color-motif-deep) 18%, transparent) 0%, color-mix(in srgb, var(--color-welcome-green) 12%, transparent) 48%, color-mix(in srgb, var(--color-motif-deep) 10%, transparent) 100%)",
} as const

const dividerLineStyle = {
  background:
    "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-motif-deep) 38%, transparent), transparent)",
} as const

const palette = {
  body: "var(--color-welcome-text)",
  heading: "var(--color-welcome-navy)",
  label: "var(--color-welcome-heading)",
  accent: "var(--color-welcome-green)",
} as const

const nameStyle: React.CSSProperties = {
  fontSize: "clamp(0.75rem, min(2.55vw, 9cqi), 1.125rem)",
  lineHeight: 1.3,
}

function EntourageCoupleLabel({ groom, bride }: { groom: string; bride: string }) {
  const lineStyle = {
    background:
      "linear-gradient(to right, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
  }

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mt-8 sm:mt-10 md:mt-12">
      <span className="h-px w-5 sm:w-7 md:w-9" style={lineStyle} aria-hidden />
      <p
        className={`${cinzel.className} ${sectionType.label} shrink-0 py-0.5 font-semibold uppercase leading-normal tracking-[0.34em] min-[400px]:tracking-[0.38em] sm:tracking-[0.44em]`}
        style={{ color: "var(--color-welcome-navy)" }}
      >
        With {groom}
        <span
          className={`${aboveTheBeyond.className} mx-1.5 inline-block normal-case tracking-normal sm:mx-2`}
          style={{
            fontSize: "1.35em",
            color: "var(--color-welcome-green)",
            verticalAlign: "middle",
          }}
          aria-hidden
        >
          &
        </span>
        {bride}
      </p>
      <span
        className="h-px w-5 sm:w-7 md:w-9"
        style={{
          background:
            "linear-gradient(to left, transparent, color-mix(in srgb, var(--color-welcome-navy) 35%, transparent))",
        }}
        aria-hidden
      />
    </div>
  )
}

function EntourageTitle({ title, script }: { title: string; script: string }) {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": layeredSectionTitleSize.main,
          "--script-size": layeredSectionTitleSize.script,
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em] pb-1 sm:pb-1.5`}
        style={{
          fontSize: "var(--title-size)",
          color: "var(--color-welcome-navy)",
        }}
      >
        {title}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] mt-2 sm:mt-2.5 md:mt-3`}
        style={{
          fontSize: "var(--script-size)",
          color: "var(--color-welcome-green)",
        }}
      >
        {script}
      </span>
      <span className="sr-only">{script}</span>
    </h2>
  )
}

interface EntourageMember {
  name: string
  roleCategory: string
  roleTitle: string
  email: string
}

interface PrincipalSponsor {
  malePrincipalSponsor: string
  femalePrincipalSponsor: string
}

/** Accepts PascalCase from API / Sheets or camelCase */
function entourageMemberFromApi(row: Record<string, unknown>): EntourageMember {
  const r = row as Record<string, string | undefined>
  return {
    name: r.name ?? r.Name ?? "",
    roleCategory: r.roleCategory ?? r.RoleCategory ?? "",
    roleTitle: r.roleTitle ?? r.RoleTitle ?? "",
    email: r.email ?? r.Email ?? "",
  }
}

function principalSponsorFromApi(row: Record<string, unknown>): PrincipalSponsor {
  const r = row as Record<string, string | undefined>
  return {
    malePrincipalSponsor: r.malePrincipalSponsor ?? r.MalePrincipalSponsor ?? "",
    femalePrincipalSponsor: r.femalePrincipalSponsor ?? r.FemalePrincipalSponsor ?? "",
  }
}

const ct = {
  label: sectionType.label,
  sectionTitle: `${sectionType.label} lg:text-base`,
  role: "text-[11px] sm:text-xs md:text-sm",
  body: sectionType.text,
  bodyLg: sectionType.subheader,
} as const

const EASE = [0.22, 1, 0.36, 1] as const

/** Parents: father first. The Couple: groom first. Otherwise as listed. */
function sortForBlock(members: EntourageMember[]) {
  const rank = (m: EntourageMember) => {
    const t = m.roleTitle.toLowerCase()
    if (t.includes("father") || t.includes("groom")) return 0
    if (t.includes("mother") || t.includes("bride")) return 1
    return 2
  }
  return [...members].sort((a, b) => rank(a) - rank(b))
}

function SectionTitle({ children, align = "center", className = "" }: { children: React.ReactNode; align?: "left" | "center" | "right"; className?: string }) {
  const textAlign = align === "right" ? "text-right" : align === "left" ? "text-left" : "text-center"
  return (
    <h3
      className={`relative ${cinzel.className} ${ct.sectionTitle} mb-1.5 font-semibold uppercase leading-tight tracking-[0.1em] sm:mb-2 sm:tracking-[0.14em] md:mb-2.5 md:tracking-[0.16em] ${textAlign} ${className}`}
      style={{ color: palette.heading }}
    >
      {children}
    </h3>
  )
}

/** A name (and role title), fading up a beat after the one before it */
function NameItem({ member, align = "center", showRole = true, i = 0 }: { member: EntourageMember; align?: "left" | "center" | "right"; showRole?: boolean; i?: number }) {
  const containerAlign = align === "right" ? "items-end" : align === "left" ? "items-start" : "items-center"
  const textAlign = align === "right" ? "text-right" : align === "left" ? "text-left" : "text-center"
  const displayName = member.name.trim()
  return (
    <motion.div
      className={`relative flex w-full min-w-0 max-w-full flex-col ${containerAlign} justify-center py-0.5 sm:py-1`}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.6, delay: Math.min(i, 10) * 0.05, ease: EASE }}
    >
      <p
        className={`font-goudy-italic relative max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-medium normal-case ${textAlign}`}
        style={{ ...nameStyle, color: palette.heading }}
        title={displayName}
      >
        {displayName}
      </p>
      {showRole && member.roleTitle && (
        <p
          className={`relative ${ct.role} mt-0.5 max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-medium uppercase leading-tight tracking-wide ${textAlign}`}
          style={{ color: palette.label }}
          title={member.roleTitle}
        >
          {member.roleTitle}
        </p>
      )}
    </motion.div>
  )
}

const cell = "min-w-0 overflow-hidden px-0.5 sm:px-1 md:px-1.5"
const twoCols = "grid grid-cols-2 gap-x-1.5 gap-y-1 sm:gap-x-3 sm:gap-y-1.5 md:gap-x-5"

/** Left column right-aligned, right column left-aligned, meeting in the middle */
function PairRows({ left, right, showRoles }: { left: EntourageMember[]; right: EntourageMember[]; showRoles: boolean }) {
  const rows = Math.max(left.length, right.length)
  return (
    <div className={twoCols}>
      {Array.from({ length: rows }, (_, i) => (
        <React.Fragment key={i}>
          <div className={cell}>{left[i] ? <NameItem member={left[i]} align="right" showRole={showRoles} i={i} /> : <div className="py-0.5" />}</div>
          <div className={cell}>{right[i] ? <NameItem member={right[i]} align="left" showRole={showRoles} i={i} /> : <div className="py-0.5" />}</div>
        </React.Fragment>
      ))}
    </div>
  )
}

/** One centred column, or two columns (split in half / or meeting in the middle when there are two) */
function GroupNames({ members, layout, showRoles }: { members: EntourageMember[]; layout: EntourageBlock["layout"]; showRoles: boolean }) {
  const two = layout === "two" || (layout === "auto" && members.length > 2)
  if (!two) {
    return (
      <div className="mx-auto flex max-w-sm flex-col items-center gap-1 sm:gap-1.5 md:gap-2">
        {members.map((m, i) => (
          <NameItem key={`${m.name}-${i}`} member={m} align="center" showRole={showRoles} i={i} />
        ))}
      </div>
    )
  }
  const half = Math.ceil(members.length / 2)
  return (
    <div className="mx-auto max-w-3xl">
      <PairRows left={members.slice(0, half)} right={members.slice(half)} showRoles={showRoles} />
    </div>
  )
}

function Divider() {
  return (
    <div className="mb-2 flex justify-center py-2 sm:mb-2.5 sm:py-2.5 md:mb-3 md:py-3">
      <div className="h-px w-full max-w-md" style={dividerLineStyle} />
    </div>
  )
}

export function Entourage() {
  const siteConfig = useSiteConfig()
  const corners = useCornerDecorations()
  const layout = normalizeEntourage((siteConfig as { entourage?: unknown }).entourage)
  const [entourage, setEntourage] = useState<EntourageMember[]>([])
  const [sponsors, setSponsors] = useState<PrincipalSponsor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEntourage = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/entourage", { cache: "no-store" })
      if (!response.ok) throw new Error("Failed to fetch entourage")
      const data: unknown = await response.json()
      setEntourage(Array.isArray(data) ? data.map((row) => entourageMemberFromApi(row as Record<string, unknown>)) : [])
    } catch (err: unknown) {
      console.error("Failed to load entourage:", err)
      setEntourage([])
      setError("We couldn't load the entourage right now. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchSponsors = async () => {
    try {
      const res = await fetch("/api/principal-sponsor", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed to load principal sponsors")
      const data: unknown = await res.json()
      setSponsors(
        Array.isArray(data)
          ? data.map((row) => principalSponsorFromApi(row as Record<string, unknown>)).filter((s) => s.malePrincipalSponsor || s.femalePrincipalSponsor)
          : [],
      )
    } catch (e: unknown) {
      console.error("Failed to load sponsors:", e)
      setSponsors([])
    }
  }

  useEffect(() => {
    fetchEntourage()
    fetchSponsors()
    // refresh when the dashboard changes the list
    const onUpdate = () => {
      setTimeout(() => {
        fetchEntourage()
        fetchSponsors()
      }, 1000)
    }
    window.addEventListener("entourageUpdated", onUpdate)
    return () => window.removeEventListener("entourageUpdated", onUpdate)
  }, [])

  // members by category (case-insensitive)
  const byCat = useMemo(() => {
    const map = new Map<string, EntourageMember[]>()
    for (const m of entourage) {
      const k = catKey(m.roleCategory)
      if (!k || k === "other") continue
      map.set(k, [...(map.get(k) ?? []), m])
    }
    return map
  }, [entourage])
  const membersOf = (cats: string[]) => sortForBlock(cats.flatMap((c) => byCat.get(catKey(c)) ?? []))

  // blocks to show (hidden / empty ones skipped), then any categories no block mentions
  const rendered = useMemo(() => {
    const used = new Set(layout.blocks.flatMap((b) => [...b.left, ...b.right].map(catKey)))
    const list: EntourageBlock[] = layout.blocks.filter((b) => !b.hidden)
    if (layout.showOthers) {
      for (const [k, members] of byCat) {
        if (used.has(k)) continue
        list.push({ kind: "group", title: members[0].roleCategory.trim(), left: [k], right: [], leftTitle: "", rightTitle: "", layout: "auto", showRoles: true })
      }
    }
    return list.filter((b) => {
      if (b.kind === "heading") return true
      if (b.kind === "sponsors") return sponsors.length > 0
      return membersOf([...b.left, ...b.right]).length > 0
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, byCat, sponsors.length])
  // a heading with nothing after it (before the next heading) is dropped
  const visible = rendered.filter((b, i) => b.kind !== "heading" || (rendered[i + 1] && rendered[i + 1].kind !== "heading"))

  const renderBlock = (b: EntourageBlock) => {
    if (b.kind === "heading") return <SectionTitle className="mb-3 sm:mb-4">{b.title}</SectionTitle>
    if (b.kind === "sponsors") {
      const male = sponsors.map((s) => ({ name: s.malePrincipalSponsor, roleCategory: "", roleTitle: "", email: "" }))
      const female = sponsors.map((s) => ({ name: s.femalePrincipalSponsor, roleCategory: "", roleTitle: "", email: "" }))
      return (
        <>
          {b.title && <SectionTitle>{b.title}</SectionTitle>}
          <div className="mx-auto max-w-3xl">
            <div className={twoCols}>
              {sponsors.map((_, i) => (
                <React.Fragment key={i}>
                  <div className={cell}>{male[i].name ? <NameItem member={male[i]} align="right" showRole={false} i={i} /> : <div className="py-0.5" />}</div>
                  <div className={cell}>{female[i].name ? <NameItem member={female[i]} align="left" showRole={false} i={i} /> : <div className="py-0.5" />}</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </>
      )
    }
    if (b.kind === "pair") {
      return (
        <>
          <div className={`${twoCols} mb-2 sm:mb-2.5 md:mb-3`}>
            <SectionTitle align="right" className="pr-0.5 sm:pr-1">{b.leftTitle}</SectionTitle>
            <SectionTitle align="left" className="pl-0.5 sm:pl-1">{b.rightTitle}</SectionTitle>
          </div>
          <PairRows left={membersOf(b.left)} right={membersOf(b.right)} showRoles={b.showRoles} />
        </>
      )
    }
    return (
      <>
        {b.title && <SectionTitle>{b.title}</SectionTitle>}
        <GroupNames members={membersOf(b.left)} layout={b.layout} showRoles={b.showRoles} />
      </>
    )
  }

  return (
    <div className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative w-full`} style={{ background: "var(--color-welcome-bg)" }}>
      <section id="entourage" className="relative z-10 overflow-hidden pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14">
        {/* Corner decorations */}
        {(["topLeft", "topRight", "bottomLeft", "bottomRight"] as const).map((k) =>
          corners[k] ? (
            <div
              key={k}
              className={`pointer-events-none absolute z-10 ${k.startsWith("top") ? "top-0" : "bottom-0"} ${k.endsWith("Left") ? "left-0" : "right-0"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <CornerDecoration corner={k} loading="lazy" decoding="async" src={corners[k]} alt="" className={CORNER_DECO_CLASS} />
            </div>
          ) : null,
        )}

        {/* Header */}
        <motion.div
          className="relative z-20 mx-auto mb-6 max-w-5xl px-6 text-center @container/entourage sm:mb-8 sm:px-10 md:mb-10 md:px-12"
          initial={{ opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          {layout.showCoupleLabel && (
            <EntourageCoupleLabel
              groom={siteConfig.couple.groomNickname || siteConfig.couple.groom}
              bride={siteConfig.couple.brideNickname || siteConfig.couple.bride}
            />
          )}
          <div className="mt-6 mb-4 sm:mt-8 sm:mb-5 md:mt-10 md:mb-6">
            <EntourageTitle title={layout.title} script={layout.script} />
          </div>
          {layout.intro && (
            <p className={`font-goudy-italic mx-auto max-w-xl px-2 ${sectionType.textRelaxed}`} style={{ color: "var(--color-welcome-text)" }}>
              {layout.intro}
            </p>
          )}
          <div className="flex items-center justify-center pt-3 sm:pt-4">
            <span className="h-px w-16 sm:w-24 md:w-32" style={dividerLineStyle} />
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          className="relative z-20 mx-auto max-w-5xl px-4 pb-2 @container/entourage-card sm:px-6 sm:pb-3 md:px-8"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          <div className="relative">
            <div className="pointer-events-none absolute -inset-1 rounded-2xl opacity-50 blur-2xl sm:-inset-2" style={ambientGlowStyle} aria-hidden />
            <div className="relative z-20 overflow-hidden rounded-xl border backdrop-blur-xl sm:rounded-2xl" style={cardStyle}>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/10 to-transparent" aria-hidden />
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--color-motif-deep) 8%, transparent), transparent 45%)" }}
                aria-hidden
              />
              <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/35 sm:rounded-2xl" aria-hidden />

              <div className="relative z-20 p-5 sm:p-6 md:p-8 lg:p-10">
                {isLoading ? (
                  <div className="flex items-center justify-center py-24 sm:py-28 md:py-32">
                    <span className={`font-goudy-italic ${ct.body}`} style={{ color: palette.body }}>
                      Loading entourage...
                    </span>
                  </div>
                ) : error ? (
                  <div className="flex items-center justify-center py-24 sm:py-28 md:py-32">
                    <div className="text-center">
                      <p className={`font-goudy-italic ${ct.bodyLg} mb-3`} style={{ color: palette.body }}>
                        {error}
                      </p>
                      <button onClick={fetchEntourage} className={`${cinzel.className} ${ct.body} underline hover:opacity-80`} style={{ color: palette.accent }}>
                        Try again
                      </button>
                    </div>
                  </div>
                ) : visible.length === 0 ? (
                  <div className="py-24 text-center sm:py-28 md:py-32">
                    <p className={`font-goudy-italic ${ct.bodyLg}`} style={{ color: palette.body }}>
                      No entourage members yet
                    </p>
                  </div>
                ) : (
                  visible.map((b, i) => (
                    <motion.div
                      key={`${b.kind}-${b.title}-${b.leftTitle}-${i}`}
                      className="mb-2 sm:mb-2.5 md:mb-3"
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.8, ease: EASE }}
                    >
                      {/* no line right after a heading */}
                      {i > 0 && visible[i - 1].kind !== "heading" && <Divider />}
                      {renderBlock(b)}
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
