import fs from "fs"
import path from "path"

const IMAGE_EXTENSIONS = new Set([".webp", ".jpg", ".jpeg", ".png", ".gif"])

/** Encode each path segment so spaces/parentheses work in production URLs. */
export function encodePublicImagePath(src: string): string {
  return (
    "/" +
    src
      .split("/")
      .filter(Boolean)
      .map(encodeURIComponent)
      .join("/")
  )
}

function naturalSort(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
}

function readImagesFromPublicDir(relativeDir: string): string[] {
  const dir = path.join(process.cwd(), "public", relativeDir)
  if (!fs.existsSync(dir)) return []

  const files = fs.readdirSync(dir).filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()))
  // "couples (1).jpg" + "couples (1).webp" → keep only the small WebP (pnpm images:webp)
  const hasWebp = new Set(files.filter((f) => path.extname(f).toLowerCase() === ".webp").map((f) => path.parse(f).name))
  return files
    .filter((file) => path.extname(file).toLowerCase() === ".webp" || !hasWebp.has(path.parse(file).name))
    .sort(naturalSort)
    .map((file) => `/${relativeDir}/${file}`)
}

/** Gallery list from public/desktop-background and public/mobile-background. */
export async function fetchGalleryImages(): Promise<string[]> {
  const desktop = readImagesFromPublicDir("desktop-background")
  const mobile = readImagesFromPublicDir("mobile-background")
  return [...desktop, ...mobile].map(encodePublicImagePath)
}
