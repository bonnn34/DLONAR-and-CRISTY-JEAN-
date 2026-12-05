"use client"

import { Clock, Flower2, Image as ImageIcon, Images, Mail, MessageSquareText, Palette, Sparkles, Stamp, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { ValueField, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { BackdropEditor } from "@/components/site-content/backdrop-editor"
import { SceneBackdrop } from "@/components/scene-backdrop"
import {
  Choice,
  ColorField,
  EnvelopePreview,
  Group,
  ImageList,
  Slider,
  Text,
  TitleArtField,
  Toggle,
} from "@/components/site-content/intro-fields"
import {
  LINER_PATTERNS,
  normalizeEnvelope,
  normalizeHero,
  normalizeLoadingScreen,
  normalizeOpeningCard,
  loadingScreenColorDefaults,
  loadingScreenCssVars,
  linerBackground,
  TWO_TONE_PATTERNS,
  type OpeningCardContent,
  type EnvelopeContent,
  type HeroContent,
  type LinerPattern,
  type LoadingScreenContent,
} from "@/lib/intro-content"

/** Dashboard tabs for the opening of the invitation: Loading Screen, Envelope and Hero. */

/* ---------- Loading Screen ---------- */

export function LoadingScreenEditor({ value, onChange, theme }: { value: Json; onChange: (v: Json) => void; theme?: Json }) {
  const c = normalizeLoadingScreen(value, theme)
  const vars = loadingScreenCssVars(c, theme)
  const save = (p: Partial<LoadingScreenContent>) => onChange({ ...c, ...p } as unknown as Json)
  return (
    <div className="space-y-2">
      <Toggle label="Show the loading screen" hint="Off = guests go straight to the envelope" on={c.show} onChange={(show) => save({ show })} />

      <Panel icon={Palette} title="Colours" info="loadingScreen.colors" hint="Only the loading screen" defaultOpen>
        <div className="space-y-3">
          <p className="text-xs text-[#6B7280]">These colours apply only to the loading screen. Save this section to keep them separate from Theme &amp; Colours.</p>
          <div className="relative isolate flex h-48 items-center justify-center overflow-hidden rounded-lg border border-[#EADCCB]" style={{ background: vars["--loading-background"] }} aria-label="Loading screen colour preview">
            <SceneBackdrop bg={c.backdrop} />
            <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at center, color-mix(in srgb, ${vars["--loading-soft"]} 16%, transparent), transparent 70%)` }} />
            <div className="relative z-10 space-y-3 px-4 text-center" style={{ color: vars["--loading-accent"] }}>
              <p className="font-serif text-3xl italic">Save the Date</p>
              <p className="text-[10px] uppercase tracking-[0.2em]">Gathering your memories</p>
              <div className="mx-auto h-1 w-36 overflow-hidden rounded-full" style={{ background: `color-mix(in srgb, ${vars["--loading-accent"]} 14%, transparent)` }}>
                <div className="h-full w-2/3 rounded-full" style={{ background: vars["--loading-highlight"] }} />
              </div>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {([
              ["text", "Titles, names & text"],
              ["monogram", "Monogram"],
              ["progress", "Progress bar"],
              ["background", "Screen background & photo gaps"],
              ["glow", "Soft glow"],
              ["particles", "Particle accent"],
            ] as const).map(([key, label]) => (
              <ColorField key={key} label={label} value={c.colors[key]} onChange={(color) => save({ colors: { ...c.colors, [key]: color } })} />
            ))}
          </div>
          <p className="text-[11px] text-[#9CA3AF]">Screen background is used for the plain background's “Loading screen colour” template and between photos. Uploaded title images use the text colour when recolouring is enabled; flower images keep their own colours.</p>
          {c.backdrop.type !== "plain" && (
            <Group title="Tint over the photos">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <ColorField label="Photo tint colour" value={c.backdrop.overlay.color} onChange={(color) => save({ backdrop: { ...c.backdrop, overlay: { ...c.backdrop.overlay, color } } })} />
                <Slider label="Photo tint strength" value={c.backdrop.overlay.strength} min={0} max={100} unit="%" onChange={(strength) => save({ backdrop: { ...c.backdrop, overlay: { ...c.backdrop.overlay, strength } } })} />
              </div>
            </Group>
          )}
          <button type="button" className="text-xs font-semibold text-[#8B6542] hover:underline" onClick={() => save({ colors: loadingScreenColorDefaults(theme) })}>Copy current theme colours</button>
        </div>
      </Panel>

      <Panel icon={Clock} title="Timing & background" info="loadingScreen" hint="Moving photos, plain or slideshow" defaultOpen>
        <div className="space-y-3">
          <Slider label="How long it stays" value={c.seconds} min={2} max={30} unit=" s" onChange={(seconds) => save({ seconds })} />
          <BackdropEditor
            value={c.backdrop}
            onChange={(backdrop) => save({ backdrop })}
            themeBackground={vars["--loading-background"]}
            themeLabel="Loading screen colour"
            showOverlay={false}
            previewContent={<span className="font-serif text-lg italic drop-shadow-sm" style={{ color: vars["--loading-accent"] }}>Save the Date</span>}
          />
        </div>
      </Panel>

      <Panel icon={Type} title="Titles" info="loadingScreen" hint="Image or font">
        <div className="space-y-2">
          <Toggle label="“Save the date” title" on={c.saveTheDate.show} onChange={(show) => save({ saveTheDate: { ...c.saveTheDate, show } })} />
          {c.saveTheDate.show && (
            <TitleArtField label="Save the date" value={c.saveTheDate} onChange={(v) => save({ saveTheDate: { ...c.saveTheDate, ...v } })} />
          )}
          <Toggle label="Couple names" on={c.names.show} onChange={(show) => save({ names: { ...c.names, show } })} />
          {c.names.show && <TitleArtField label="Couple names" value={c.names} onChange={(v) => save({ names: { ...c.names, ...v } })} />}
        </div>
      </Panel>

      <Panel icon={MessageSquareText} title="Messages" info="loadingScreen" hint="Lines that roll while loading">
        <div className="space-y-2">
          <Toggle label="Show rolling messages" on={c.showMessages} onChange={(showMessages) => save({ showMessages })} />
          {c.showMessages && (
            <ValueField fieldKey="messages" path="loadingScreen.messages" value={c.messages} onChange={(v) => save({ messages: (v as string[]) ?? [] })} depth={1} />
          )}
        </div>
      </Panel>

      <Panel icon={Sparkles} title="Details & decorations" info="loadingScreen">
        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle label="Monogram" on={c.showMonogram} onChange={(showMonogram) => save({ showMonogram })} />
          <Toggle label="Venue" on={c.showVenue} onChange={(showVenue) => save({ showVenue })} />
          <Toggle label="Big faded date" hint="In the background" on={c.showGhostDate} onChange={(showGhostDate) => save({ showGhostDate })} />
          <Toggle label="Progress bar" on={c.showProgress} onChange={(showProgress) => save({ showProgress })} />
          <Toggle label="Floating particles" on={c.showParticles} onChange={(showParticles) => save({ showParticles })} />
          <Toggle label="Corner flowers" hint="Images from Corner Decorations" on={c.showCorners} onChange={(showCorners) => save({ showCorners })} />
          {c.showVenue && (
            <div className="sm:col-span-2">
              <Text label="Venue label" value={c.venueLabel} onChange={(venueLabel) => save({ venueLabel })} />
            </div>
          )}
        </div>
      </Panel>
    </div>
  )
}

/* ---------- Envelope ---------- */

const PATTERN_LABELS: Record<LinerPattern, string> = {
  none: "Plain",
  peony: "Peony stripes",
  damask: "Damask",
  artDeco: "Art Deco fans",
  botanical: "Botanical",
  lattice: "Moroccan lattice",
  marble: "Marble",
  herringbone: "Herringbone",
  pinstripe: "Pinstripe",
  polka: "Foil dots",
  hearts: "Hearts",
  scallop: "Scallop",
  chevron: "Chevron",
  stars: "Stars",
  florets: "Florets",
  waves: "Waves",
  argyle: "Argyle",
  terrazzo: "Terrazzo",
  gingham: "Gingham",
  stripes: "Wide stripes",
  monogram: "Our monogram",
  image: "Upload image",
}

/** Colours for the whole inside of the envelope (the liner paper) */
const INSIDE_COLORS: { label: string; hex: string }[] = [
  { label: "Ivory", hex: "#F7F1E3" },
  { label: "Champagne", hex: "#EADBB8" },
  { label: "Blush", hex: "#F2D4CB" },
  { label: "Dusty rose", hex: "#D9A7A0" },
  { label: "Sage", hex: "#B7C4A8" },
  { label: "Dusty blue", hex: "#A9BCCD" },
  { label: "Lavender", hex: "#CFC2DE" },
  { label: "Terracotta", hex: "#C9744F" },
  { label: "Emerald", hex: "#1F4D3F" },
  { label: "Navy", hex: "#1F2A44" },
  { label: "Burgundy", hex: "#5A1E2B" },
  { label: "Black", hex: "#161616" },
]

/** Ready-made luxury colourways: liner colour + pattern colour */
const LINER_PRESETS: { label: string; base: string; color: string; color2: string }[] = [
  { label: "Ivory & gold", base: "#F6EFE2", color: "#C9A24E", color2: "#E8C9C0" },
  { label: "Blush & rose gold", base: "#F3DAD3", color: "#B97A6B", color2: "#FFF4EE" },
  { label: "Sage & ivory", base: "#AFBBA2", color: "#F7F1E4", color2: "#D9B66F" },
  { label: "Dusty blue & silver", base: "#AFC2D3", color: "#F1F4F7", color2: "#E7D9C4" },
  { label: "Champagne & wine", base: "#EBDDC3", color: "#7A2E3B", color2: "#E9B7B0" },
  { label: "Lavender & sage", base: "#E4DAEE", color: "#7F8F6A", color2: "#B79FD1" },
  { label: "Terracotta & cream", base: "#C9744F", color: "#FBEBD8", color2: "#F2B98F" },
  { label: "Emerald & gold", base: "#123B31", color: "#D6B36A", color2: "#7FA894" },
  { label: "Midnight & gold", base: "#1E2433", color: "#D4AF6A", color2: "#8DA2C4" },
  { label: "Burgundy & champagne", base: "#4A1622", color: "#E2C89A", color2: "#C27C86" },
]

export function EnvelopeEditor({ value, onChange, monogram }: { value: Json; onChange: (v: Json) => void; monogram: string }) {
  const c = normalizeEnvelope(value)
  const save = (p: Partial<EnvelopeContent>) => onChange({ ...c, ...p } as unknown as Json)
  const seal = (p: Partial<EnvelopeContent["seal"]>) => save({ seal: { ...c.seal, ...p } })
  const liner = (p: Partial<EnvelopeContent["liner"]>) => save({ liner: { ...c.liner, ...p } })
  const letter = (p: Partial<EnvelopeContent["letter"]>) => save({ letter: { ...c.letter, ...p } })

  return (
    <div className="space-y-2">
      {/* Live preview — sticks while scrolling the options */}
      <div className="sticky top-0 z-10 -mx-1 bg-white/95 px-1 pb-2 pt-1 backdrop-blur">
        <EnvelopePreview c={c} monogram={monogram} />
      </div>

      <Toggle label="Show the envelope" hint="Off = guests go straight to the invitation after loading" on={c.show} onChange={(show) => save({ show })} />

      <Panel icon={Palette} title="Look & colours" info="envelope" defaultOpen>
        <Choice
          label="Envelope style"
          value={c.look}
          options={[["realistic", "Realistic paper & wax"], ["classic", "Classic (flat)"]] as const}
          onChange={(look) => save({ look })}
        />
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <ColorField label="Envelope" value={c.envelopeColor} onChange={(envelopeColor) => save({ envelopeColor })} />
          <ColorField label="Letter paper" value={c.letter.paperColor} onChange={(paperColor) => letter({ paperColor })} allowEmpty />
          <ColorField label="Letter text" value={c.letter.textColor} onChange={(textColor) => letter({ textColor })} allowEmpty />
        </div>
        <p className="mt-2 text-[11px] text-[#9CA3AF]">Letter text colours the names and writing on the paper. Leave empty to use the theme's body text colour.</p>
      </Panel>

      <Panel icon={ImageIcon} title="Background" info="envelope" hint="Moving photos, plain or slideshow">
        <BackdropEditor
          value={c.backdrop}
          onChange={(backdrop) => save({ backdrop })}
          themeBackground="#FAF5EC"
          previewContent={<span className="h-10 w-16 rounded-sm shadow-lg" style={{ background: c.envelopeColor }} />}
        />
      </Panel>

      <Panel icon={Stamp} title="Seal" info="envelope" hint="Wax seal made with CSS, or your own image">
        <div className="space-y-2.5">
          <Choice label="Seal type" value={c.seal.style} options={[["css", "Wax seal (generated)"], ["image", "Upload my own"]] as const} onChange={(style) => seal({ style })} />
          {c.seal.style === "css" ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <ColorField label="Wax colour" value={c.seal.color} onChange={(color) => seal({ color })} />
              <ColorField label="Monogram colour" value={c.seal.monogramColor} onChange={(monogramColor) => seal({ monogramColor })} />
              <div className="sm:col-span-2">
                <Toggle label="Monogram on the seal" hint="Uses the monogram from the Couple tab" on={c.seal.showMonogram} onChange={(showMonogram) => seal({ showMonogram })} />
              </div>
            </div>
          ) : (
            <Group title="Seal image (round PNG with transparent background)">
              <ImageOnly value={c.seal.image} onChange={(image) => seal({ image })} />
            </Group>
          )}
        </div>
      </Panel>

      <Panel icon={Flower2} title="Inside the envelope" info="envelope" hint="Liner colour and luxury patterns">
        <div className="space-y-2.5">
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">Inside colour (the whole liner)</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => liner({ base: "" })}
                title="Match the envelope (light tint)"
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-full border px-2 text-[11px] font-semibold text-[#4B5563]",
                  !c.liner.base ? "border-[#A67C52] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] hover:border-[#D6BFA4]",
                )}
              >
                <span className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: linerBackground({ ...c.liner, pattern: "none", base: "" }, c.envelopeColor) }} />
                Match envelope
              </button>
              {INSIDE_COLORS.map((col) => (
                <button
                  key={col.hex}
                  type="button"
                  onClick={() => liner({ base: col.hex })}
                  title={col.label}
                  aria-label={col.label}
                  className={cn(
                    "h-8 w-8 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110",
                    c.liner.base.toUpperCase() === col.hex && "ring-2 ring-[#A67C52] ring-offset-2",
                  )}
                  style={{ background: col.hex }}
                />
              ))}
              <div className="ml-1 w-64 max-w-full [&_input]:min-w-0">
                <ColorField label="Custom colour" value={c.liner.base} onChange={(base) => liner({ base })} allowEmpty />
              </div>
            </div>
          </div>
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">Colourways (inside + pattern together)</span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {LINER_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => liner({ base: p.base, color: p.color, color2: p.color2, pattern: c.liner.pattern === "none" ? "damask" : c.liner.pattern })}
                  className={cn(
                    "flex items-center gap-2 rounded-md border px-2 py-1.5 text-left",
                    c.liner.base.toUpperCase() === p.base && c.liner.color.toUpperCase() === p.color ? "border-[#A67C52] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] hover:border-[#D6BFA4]",
                  )}
                >
                  <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10" style={{ background: p.base }}>
                    <span className="absolute right-0 top-0 h-1/2 w-1/2" style={{ background: p.color }} />
                    <span className="absolute bottom-0 right-0 h-1/2 w-1/2" style={{ background: p.color2 }} />
                  </span>
                  <span className="truncate text-[11px] font-semibold text-[#4B5563]">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-[#4B5563]">Pattern</span>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {LINER_PATTERNS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => liner({ pattern: p })}
                  className={cn("overflow-hidden rounded-md border text-left", c.liner.pattern === p ? "border-[#A67C52] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] hover:border-[#D6BFA4]")}
                >
                  <span className="block h-10" style={{ background: linerBackground({ ...c.liner, pattern: p }, c.envelopeColor, monogram) }} />
                  <span className="block truncate px-1.5 py-1 text-[10.5px] font-semibold text-[#4B5563]">{PATTERN_LABELS[p]}</span>
                </button>
              ))}
            </div>
          </div>
          {c.liner.pattern === "image" && (
            <Group title="Liner image (patterned or floral paper)">
              <ImageOnly value={c.liner.image} onChange={(image) => liner({ image })} />
            </Group>
          )}
          {c.liner.pattern === "monogram" && !monogram && <p className="text-[11px] text-amber-600">Add a monogram in the Couple tab to use this pattern.</p>}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {c.liner.pattern !== "image" && c.liner.pattern !== "none" && (
              <ColorField label="Pattern colour" value={c.liner.color} onChange={(color) => liner({ color })} />
            )}
            {TWO_TONE_PATTERNS.includes(c.liner.pattern) && (
              <ColorField label="Accent colour (petals, centres, 2nd stripe…)" value={c.liner.color2} onChange={(color2) => liner({ color2 })} allowEmpty />
            )}
            {c.liner.pattern !== "none" && (
              <Slider label="Pattern strength" value={Math.round(c.liner.opacity * 100)} min={5} max={100} unit="%" onChange={(v) => liner({ opacity: v / 100 })} />
            )}
            {c.liner.pattern !== "none" && c.liner.pattern !== "image" && (
              <Toggle label="Foil sheen" hint="A metallic glint across the pattern" on={c.liner.foil} onChange={(foil) => liner({ foil })} />
            )}
          </div>
          <p className="text-[11px] text-[#9CA3AF]">“Inside colour” changes the whole liner; “Pattern colour” the lines and motifs; “Accent colour” the second tone in two-colour patterns (empty = a light tint of the pattern colour).</p>
        </div>
      </Panel>

      <Panel icon={Mail} title="Letter" info="envelope" hint="The card that rises out">
        <div className="space-y-2.5">
          <p className="text-[11px] text-[#9CA3AF]">Top to bottom, as printed on the card. Leave a text empty to hide it.</p>
          <Toggle label="Monogram at the top" hint="From the Couple tab" on={c.letter.showMonogram} onChange={(showMonogram) => letter({ showMonogram })} />
          <Text label="Top label" value={c.letter.label} onChange={(label) => letter({ label })} placeholder="Save the Date" />
          <Toggle label="Wedding date" on={c.letter.showDate} onChange={(showDate) => letter({ showDate })} />
          {c.letter.showDate && (
            <Choice label="Date style" value={c.letter.dateStyle} options={[["numeric", "10 | 11 | 26"], ["long", "October 11, 2026"]] as const} onChange={(dateStyle) => letter({ dateStyle })} />
          )}
          <Text label="Line under the date" value={c.letter.invited} onChange={(invited) => letter({ invited })} placeholder="You are Invited" />
          <TitleArtField label="Couple names" value={c.letter.names} onChange={(names) => letter({ names })} />
          <Text label="Short message under the names" value={c.letter.message} onChange={(message) => letter({ message })} placeholder="e.g. Together with our families" long />
          <Toggle label="Venue" hint="From the Ceremony / Wedding tab" on={c.letter.showVenue} onChange={(showVenue) => letter({ showVenue })} />
          <Text label="Small line at the bottom" value={c.letter.footer} onChange={(footer) => letter({ footer })} placeholder="e.g. Formal invitation to follow" />
          <Toggle label="Important details at the bottom of the card" hint="Shown with 2 photos or none (3 photos cover that spot)" on={c.letter.showDetails} onChange={(showDetails) => letter({ showDetails })} />
          {c.letter.showDetails && (
            <Text
              label="Details — one per line ({ceremonyTime}, {venue}, {rsvpDeadline}, {weddingDate} fill in)"
              value={c.letter.details}
              onChange={(details) => letter({ details })}
              long
            />
          )}
        </div>
      </Panel>

      <Panel icon={Images} title="Photos" info="envelope" hint="Polaroids that rise with the letter">
        <div className="space-y-2.5">
          <Choice
            label="Layout"
            value={c.photos.layout}
            options={[["three", "3 photos"], ["two", "2 — left & right"], ["none", "No photos"]] as const}
            onChange={(layout) => save({ photos: { ...c.photos, layout } })}
          />
          {c.photos.layout !== "none" && (
            <ImageList
              label={c.photos.layout === "two" ? "Photos (left, right)" : "Photos (left, middle, right)"}
              value={c.photos.images}
              max={c.photos.layout === "two" ? 2 : 3}
              onChange={(images) => save({ photos: { ...c.photos, images } })}
              prefer="portrait"
            />
          )}
        </div>
      </Panel>

      <Panel icon={MessageSquareText} title="Texts & button" info="envelope">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Text label="Hint under the envelope" value={c.hint} onChange={(hint) => save({ hint })} />
          <Text label="Button" value={c.buttonLabel} onChange={(buttonLabel) => save({ buttonLabel })} />
          <Text label="Title after opening" value={c.revealTitle} onChange={(revealTitle) => save({ revealTitle })} />
          <Text label="Script line after opening" value={c.revealScript} onChange={(revealScript) => save({ revealScript })} />
          <Toggle label="Days-to-go line" on={c.showDaysToGo} onChange={(showDaysToGo) => save({ showDaysToGo })} />
          {c.showDaysToGo && <Text label="Days-to-go text ({days} = number)" value={c.daysToGo} onChange={(daysToGo) => save({ daysToGo })} />}
        </div>
      </Panel>

      <Panel icon={Sparkles} title="Speed & extras" info="envelope">
        <div className="space-y-2.5">
          <Choice label="Opening speed" value={c.speed} options={[["relaxed", "Relaxed"], ["normal", "Normal"], ["quick", "Quick"]] as const} onChange={(speed) => save({ speed })} />
          <div className="grid gap-2 sm:grid-cols-3">
            <Toggle label="Corner flowers" on={c.showCorners} onChange={(showCorners) => save({ showCorners })} />
            <Toggle label="Big faded date" on={c.showGhostDate} onChange={(showGhostDate) => save({ showGhostDate })} />
            <Toggle label="Particles" on={c.showParticles} onChange={(showParticles) => save({ showParticles })} />
          </div>
        </div>
      </Panel>
    </div>
  )
}

/** Image upload without the list chrome. */
function ImageOnly({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <ImageList label="" value={value ? [value] : []} max={1} onChange={(v) => onChange(v[0] ?? "")} prefer="decorations" />
}

/* ---------- Hero ---------- */

export function HeroEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeHero(value)
  const save = (p: Partial<HeroContent>) => onChange({ ...c, ...p } as unknown as Json)
  return (
    <div className="space-y-2">
      <Panel icon={ImageIcon} title="Background" info="hero" hint="Moving photos, plain or slideshow" defaultOpen>
        <div className="space-y-3">
          <BackdropEditor
            value={c.backdrop}
            onChange={(backdrop) => save({ backdrop })}
            themeBackground="#3F3A36"
            showOverlay={false}
            previewContent={<span className="font-serif text-xl italic text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.6)]">Vester &amp; Joy</span>}
          />
          <Choice label="Darkening (keeps the white text readable)" value={c.overlay} options={[["light", "Light"], ["medium", "Medium"], ["dark", "Dark"]] as const} onChange={(overlay) => save({ overlay })} />
        </div>
      </Panel>

      <Panel icon={Type} title="Couple names" info="hero" hint="Image or font">
        <TitleArtField label="Names" value={c.names} onChange={(names) => save({ names })} sampleBg="#3F3A36" sampleColor="#FFF6E9" />
      </Panel>

      <Panel icon={MessageSquareText} title="Texts & button" info="hero">
        <div className="space-y-2">
          <Toggle label="Tagline (above the names)" on={c.showTagline} onChange={(showTagline) => save({ showTagline })} />
          {c.showTagline && <Text label="Tagline" value={c.tagline} onChange={(tagline) => save({ tagline })} long />}
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle label="Date & time" on={c.showDate} onChange={(showDate) => save({ showDate })} />
            <Toggle label="Venue" on={c.showVenue} onChange={(showVenue) => save({ showVenue })} />
          </div>
          <Toggle label="Closing line" on={c.showClosing} onChange={(showClosing) => save({ showClosing })} />
          {c.showClosing && <Text label="Closing line" value={c.closing} onChange={(closing) => save({ closing })} long />}
          <Toggle label="Button" on={c.showButton} onChange={(showButton) => save({ showButton })} />
          {c.showButton && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Text label="Button text" value={c.buttonLabel} onChange={(buttonLabel) => save({ buttonLabel })} />
              <Text label="Goes to" value={c.buttonLink} onChange={(buttonLink) => save({ buttonLink })} placeholder="#guest-list or https://…" />
            </div>
          )}
        </div>
      </Panel>
    </div>
  )
}

/* ---------- Layer 1: Opening Card ---------- */

const CARD_IMAGES: { key: keyof OpeningCardContent["images"]; label: string; hint: string }[] = [
  { key: "card", label: "Front card", hint: "Portrait artwork, about 3:5. Split down the middle into the two doors." },
  { key: "bow", label: "Bow (whole ribbon)", hint: "Same layout as ribbon-whole.png: the knot 50% across and 29% down." },
  { key: "band", label: "Ribbon band", hint: "One end of the band; it is mirrored for the other side." },
  { key: "knot", label: "Knot", hint: "Drawn on the same canvas as the bow; fills gaps behind it." },
]

export function OpeningCardEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const c = normalizeOpeningCard(value)
  const save = (p: Partial<OpeningCardContent>) => onChange({ ...c, ...p } as unknown as Json)
  return (
    <div className="space-y-2">
      <p className="rounded-lg border border-[#EADCCB] bg-[#FFFCF8] px-3 py-2 text-[11px] leading-relaxed text-[#6B7280]">
        The opening has <strong>3 layers</strong>: <strong>1 · Opening Card</strong> (optional, this tab) → <strong>2 · Loading Screen</strong> →{" "}
        <strong>3 · Envelope</strong>, then the Hero. Guests tap the card, the bow unties and the card opens like two doors onto the loading screen.
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle label="Show the opening card" hint="Off = start at the loading screen" on={c.show} onChange={(show) => save({ show })} />
        {c.show && (
          <Toggle
            label="Phones only"
            hint={c.mobileOnly ? "Computers start at the loading screen" : "Shown on phones and computers"}
            on={c.mobileOnly}
            onChange={(mobileOnly) => save({ mobileOnly })}
          />
        )}
      </div>

      {/* Clear status: off = nothing below is shown to guests */}
      {!c.show ? (
        <div className="flex items-start gap-3 rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-3">
          <span className="mt-0.5 rounded-full bg-[#E5E7EB] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6B7280]">Turned off</span>
          <p className="text-[12px] leading-relaxed text-[#4B5563]">
            Guests won&apos;t see the opening card — the invitation starts at the <strong>loading screen</strong>. Remember to <strong>Save</strong>.
            Your artwork and settings are kept, so you can switch it back on anytime.
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-[12px] text-green-800">
          Shown {c.mobileOnly ? "on phones only" : "on phones and computers"}, before the loading screen.
        </p>
      )}

      {/* Settings are dimmed and locked while the card is off (they are kept for later) */}
      <div className={cn("space-y-2 transition-opacity", !c.show && "pointer-events-none select-none opacity-40")} aria-disabled={!c.show}>

      {/* Quick preview of the resting card with the ribbon line */}
      <div className="flex justify-center rounded-lg border border-[#EADCCB] bg-[#F4EDE2] p-3">
        <div className="relative aspect-[3/5] w-36 overflow-hidden rounded shadow-lg" style={{ background: c.images.card ? `url("${c.images.card}") center / cover` : "#FBF6EE" }}>
          {c.images.band && (
            <div className="absolute inset-x-0 h-[7%] -translate-y-1/2" style={{ top: `${c.ribbonY}%`, background: `url("${c.images.band}") center / 100% 100%` }} />
          )}
          {c.images.bow && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.images.bow} alt="" className="absolute left-1/2 w-[68%] -translate-x-1/2" style={{ top: `calc(${c.ribbonY}% - 68% * 0.263 * 0.6)` }} />
          )}
          {c.hintText && (
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-[7px] uppercase tracking-[0.18em] text-[#6f4a3e]">
              {c.hintText}
            </span>
          )}
        </div>
      </div>

      <Panel icon={MessageSquareText} title="Text & ribbon position" info="openingCard" defaultOpen>
        <div className="space-y-2.5">
          <Text label="Hint at the bottom" value={c.hintText} onChange={(hintText) => save({ hintText })} placeholder="Tap to open" />
          <Slider label="Ribbon height on the card" value={c.ribbonY} min={10} max={90} step={0.5} unit="%" onChange={(ribbonY) => save({ ribbonY })} />
        </div>
      </Panel>

      <Panel icon={ImageIcon} title="Artwork" info="openingCard" hint="Upload your own card and ribbon">
        <div className="space-y-2.5">
          {CARD_IMAGES.map(({ key, label, hint }) => (
            <Group key={key} title={label}>
              <p className="-mt-1 text-[11px] text-[#9CA3AF]">{hint}</p>
              <ImageList label="" value={c.images[key] ? [c.images[key]] : []} max={1} onChange={(v) => save({ images: { ...c.images, [key]: v[0] ?? "" } })} prefer="decorations" />
            </Group>
          ))}
        </div>
      </Panel>
      </div>
    </div>
  )
}
