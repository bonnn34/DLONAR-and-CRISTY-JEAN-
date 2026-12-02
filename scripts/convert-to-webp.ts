// Turns the original couple photos into small, fast WebP files.
//
//  1. Every photo in public/mobile-background and public/desktop-background is resized,
//     compressed and saved next to it as "couples (n).webp" (gallery, love story and any
//     photo picked in the dashboard use these).
//  2. The photos in SLOTS / THUMBS / ENVELOPE are also saved under fixed names in public/images
//     (hero1-m.webp, story3-m.webp, menu-d.webp, c1.webp, envelope1.webp…). These are the default images
//     of the invitation — edit SLOTS / THUMBS to change which photo goes where.
//
// Run:  pnpm images:webp            only new or changed photos
//       pnpm images:webp --force    redo everything (e.g. after changing SIZES)
//       pnpm images:webp --delete   also remove the original .jpg/.png files afterwards
//                                   (only once every WebP was made without errors)
//
// After --delete, SLOTS / THUMBS read the compressed "couples (n).webp" instead —
// keep a backup of the originals elsewhere if you may want full quality later.
import fs from "fs"
import path from "path"
import sharp from "sharp"

const FORCE = process.argv.includes("--force")
const DELETE = process.argv.includes("--delete")
const PUBLIC = path.resolve(process.cwd(), "public")
const MOBILE_DIR = path.join(PUBLIC, "mobile-background")
const DESKTOP_DIR = path.join(PUBLIC, "desktop-background")
const OUT_DIR = path.join(PUBLIC, "images")

/** Longest sides kept (never enlarged) and WebP quality. ~150–400 KB per photo. */
const SIZES = {
  m: { width: 1080, height: 1920, quality: 72 }, // phones (portrait)
  d: { width: 1920, height: 1920, quality: 72 }, // desktop (landscape)
  thumb: { width: 520, height: 520, quality: 68 }, // small tiles (moving photo wall)
  polaroid: { width: 640, height: 640, quality: 74 }, // photos popping out of the envelope
} as const
type Size = keyof typeof SIZES

const SOURCE_EXTS = [".jpg", ".jpeg", ".png", ".heic", ".tif", ".tiff"]

/** Original of "couples (n)" in a folder, whatever its extension. */
function find(dir: string, n: number): string {
  for (const ext of SOURCE_EXTS) {
    for (const e of [ext, ext.toUpperCase()]) {
      const file = path.join(dir, `couples (${n})${e}`)
      if (fs.existsSync(file)) return file
    }
  }
  // original already removed with --delete → use its compressed copy
  const webp = path.join(dir, `couples (${n}).webp`)
  if (fs.existsSync(webp)) return webp
  console.error(`✗ Missing photo: ${path.relative(process.cwd(), dir)}/couples (${n}).jpg`)
  process.exit(1)
}
const M = (n: number) => find(MOBILE_DIR, n) // portrait
const D = (n: number) => find(DESKTOP_DIR, n) // landscape
const ENVELOPE_DIR = path.join(PUBLIC, "envelope")
/** A photo from public/envelope by name, e.g. E("box (4)") */
const E = (name: string) => {
  const file = SOURCE_EXTS.map((ext) => path.join(ENVELOPE_DIR, name + ext)).find((f) => fs.existsSync(f))
  if (!file) {
    console.error(`✗ Missing photo: public/envelope/${name}.jpg`)
    process.exit(1)
  }
  return file
}

// ─── Which photo goes where ──────────────────────────────────────────────────
// name -> { m: phone version, d: desktop version }  →  public/images/<name>-m.webp / <name>-d.webp
const SLOTS: Record<string, { m?: string; d?: string }> = {
  // Hero slideshow (first screen)
  hero1: { m: M(1), d: D(1) },
  hero2: { m: M(2), d: D(2) },
  hero3: { m: M(3), d: D(3) },
  hero4: { m: M(4), d: D(4) },
  hero5: { m: M(5), d: D(5) },
  // Photo at the top of the menu
  menu: { d: D(2) },
  // Cover of the "Our Video" section
  video: { d: D(32) },
  // Love Story chapters (in order)
  story1: { m: M(1) },
  story2: { m: M(2) },
  story3: { m: M(3) },
  story4: { m: M(4) },
  story5: { m: M(5) },
  story6: { m: M(6) },
  story7: { m: M(7) },
  story8: { m: M(8) },
  story9: { m: M(9) },
  story10: { m: M(10) },
  story11: { m: M(11) },
}

// Photos that pop out of the envelope (left, middle, right) → envelope1.webp … envelope3.webp
// Any photo works: E("box (4)") from public/envelope, or M(n) / D(n) from the background folders.
const ENVELOPE = [M(1), M(34), M(17)]
void E // keep the helper available for ENVELOPE

// Ceremony / reception photos (Details section) → ceremony1-d.webp … / reception1-d.webp …
const DETAILS_DIR = path.join(PUBLIC, "Details")
const DT = (file: string) => {
  const full = path.join(DETAILS_DIR, file)
  if (!fs.existsSync(full)) {
    console.error(`✗ Missing photo: public/Details/${file}`)
    process.exit(1)
  }
  return full
}
const CEREMONY = [DT("ceremony (3).jpg"), DT("ceremony (2).jpg"), DT("ceremony (1).jpg")]
const RECEPTION = [DT("reception (1).jpg"), DT("reception (1).png"), DT("reception (2).png")]

// Small prints for the moving photo wall (loading screen / hero "marquee") → c1.webp … c12.webp
const THUMBS = [D(1), M(11), D(6), M(12), D(7), M(13), D(8), M(14), D(9), M(15), D(10), M(16)]

// ─── Helpers ─────────────────────────────────────────────────────────────────
const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`
const rel = (p: string) => path.relative(process.cwd(), p)
const stats = { made: 0, skipped: 0, failed: 0, before: 0, after: 0 }

/** Resize + compress one photo. Skips when the WebP is newer than the original (unless --force). */
async function toWebp(src: string, dest: string, size: Size): Promise<void> {
  if (!FORCE && fs.existsSync(dest) && fs.statSync(dest).mtimeMs >= fs.statSync(src).mtimeMs) {
    stats.skipped++
    return
  }
  const { width, height, quality } = SIZES[size]
  try {
    await sharp(src, { failOn: "none" })
      .rotate() // respect phone orientation (EXIF)
      .resize({ width, height, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 5, smartSubsample: true }) // drops EXIF/GPS too
      .toFile(dest)
    const before = fs.statSync(src).size
    const after = fs.statSync(dest).size
    stats.made++
    stats.before += before
    stats.after += after
    console.log(`✓ ${rel(dest).padEnd(44)} ${kb(before).padStart(9)} → ${kb(after)}`)
  } catch (err) {
    stats.failed++
    console.error(`✗ ${rel(src)}: ${err instanceof Error ? err.message : err}`)
  }
}

function originals(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    console.warn(`! Folder not found: ${rel(dir)}`)
    return []
  }
  return fs
    .readdirSync(dir)
    .filter((f) => SOURCE_EXTS.includes(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((f) => path.join(dir, f))
}

/**
 * public/images/library.json — everything the couple can pick in the dashboard's media library
 * ("Choose…" on any image or music field): photos, venue photos, decorations and music.
 */
async function writeLibrary() {
  const IMG = /\.(webp|png|jpe?g|gif|svg|avif)$/i
  const AUDIO = /\.(mp3|m4a|wav|ogg|aac)$/i
  const list = (folders: string[], match: RegExp) =>
    folders.flatMap((folder) => {
      const dir = path.join(PUBLIC, folder)
      if (!fs.existsSync(dir)) return []
      // include subfolders (e.g. decoration/deco/left-top-corner.webp)
      return (fs.readdirSync(dir, { recursive: true }) as string[])
        .map((f) => f.split(path.sep).join("/"))
        .filter((f) => match.test(f) && fs.statSync(path.join(dir, f)).isFile())
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((f) => `/${folder}/${f}`)
    })
  // a PNG/JPG that has a WebP twin is listed once (the small WebP)
  const preferWebp = (files: string[]) => {
    const webp = new Set(files.filter((f) => f.endsWith(".webp")).map((f) => f.replace(/\.webp$/, "")))
    return files.filter((f) => f.endsWith(".webp") || !webp.has(f.replace(/\.[^.]+$/, "")))
  }

  const library = {
    mobile: list(["mobile-background"], /\.webp$/i),
    desktop: list(["desktop-background"], /\.webp$/i),
    defaults: list(["images"], /\.webp$/i).filter((f) => !/\/c\d+\.webp$/.test(f)), // skip tiny wall prints
    details: list(["Details", "envelope"], IMG),
    decorations: preferWebp(list(["decoration", "loading-deco", "weddingtimeline", "weddingTimeline", "monogram", "QR"], IMG)),
    music: list(["background_music"], AUDIO),
    // videos anywhere in public (the dashboard's "Choose video")
    videos: list(fs.readdirSync(PUBLIC).filter((f) => fs.statSync(path.join(PUBLIC, f)).isDirectory()), /\.(mp4|webm|mov|m4v)$/i),
    /** [width, height] of each image — for layout without loading the photo */
    sizes: {} as Record<string, [number, number]>,
  }
  const images = [...library.mobile, ...library.desktop, ...library.defaults, ...library.details, ...library.decorations]
  for (const src of images) {
    try {
      const meta = await sharp(path.join(PUBLIC, src)).metadata()
      if (meta.width && meta.height) library.sizes[src] = [meta.width, meta.height]
    } catch {
      // unreadable file: listed without a size
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, "library.json"), JSON.stringify(library, null, 1))
  console.log(
    `\nMedia library: ${library.mobile.length} portrait, ${library.desktop.length} landscape, ${library.details.length} venue/extra, ` +
      `${library.decorations.length} decorations, ${library.music.length} songs, ${library.defaults.length} defaults → public/images/library.json`,
  )
}

const webpBeside = (file: string) => path.join(path.dirname(file), `${path.parse(file).name}.webp`)

// ─── Run ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log(FORCE ? "Redoing every photo (--force)\n" : "Converting new or changed photos\n")

  console.log("1) Background folders")
  const mobile = originals(MOBILE_DIR)
  const desktop = originals(DESKTOP_DIR)
  for (const file of mobile) await toWebp(file, webpBeside(file), "m")
  for (const file of desktop) await toWebp(file, webpBeside(file), "d")

  console.log("\n2) Default images → public/images")
  fs.mkdirSync(OUT_DIR, { recursive: true })
  for (const [name, src] of Object.entries(SLOTS)) {
    for (const [kind, file] of Object.entries(src) as [Size, string][]) {
      await toWebp(file, path.join(OUT_DIR, `${name}-${kind}.webp`), kind)
    }
  }
  for (const [i, file] of THUMBS.entries()) await toWebp(file, path.join(OUT_DIR, `c${i + 1}.webp`), "thumb")
  for (const [i, file] of CEREMONY.entries()) await toWebp(file, path.join(OUT_DIR, `ceremony${i + 1}-d.webp`), "d")
  for (const [i, file] of RECEPTION.entries()) await toWebp(file, path.join(OUT_DIR, `reception${i + 1}-d.webp`), "d")
  for (const [i, file] of ENVELOPE.entries()) await toWebp(file, path.join(OUT_DIR, `envelope${i + 1}.webp`), "polaroid")

  await writeLibrary()

  const saved = stats.before ? Math.round((1 - stats.after / stats.before) * 100) : 0
  console.log(`\nDone — ${stats.made} made, ${stats.skipped} already up to date, ${stats.failed} failed`)
  if (stats.made) console.log(`Size: ${kb(stats.before)} → ${kb(stats.after)} (${saved}% smaller)`)
  if (stats.failed) {
    if (DELETE) console.error("\nNothing deleted — fix the failed photos first.")
    process.exit(1)
  }

  if (DELETE) {
    let removed = 0
    let freed = 0
    for (const file of [...mobile, ...desktop]) {
      const webp = webpBeside(file)
      if (!fs.existsSync(webp) || fs.statSync(webp).size === 0) continue // never delete without a copy
      freed += fs.statSync(file).size
      fs.unlinkSync(file)
      removed++
    }
    console.log(`\nDeleted ${removed} originals (${kb(freed)} freed)`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
