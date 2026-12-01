/**
 * Browser-side image shrinking before upload (keeps requests small and fast).
 * JPEG in → JPEG out. PNG/WebP/GIF in → PNG/WebP out so transparency (decorations) is kept.
 */

type Decoded = CanvasImageSource & { width: number; height: number }

async function decode(file: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" })
    } catch {
      /* fall back to <img> */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "")
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export interface CompressOptions {
  /** Longest side in px for the first attempt */
  maxDimension?: number
  /** Largest acceptable base64 length */
  maxBase64: number
  /** Force JPEG (white background) even for PNGs — used for guest photos */
  forceJpeg?: boolean
}

export async function compressImage(file: File, options: CompressOptions): Promise<{ data: string; mimeType: string }> {
  let image: Decoded
  try {
    image = await decode(file)
  } catch {
    throw new Error("This image format isn't supported. Try a JPG or PNG.")
  }

  const keepAlpha = !options.forceJpeg && file.type !== "image/jpeg"
  const first = options.maxDimension ?? 2048
  const attempts: [number, number][] = [
    [first, 0.86],
    [Math.round(first * 0.78), 0.78],
    [Math.round(first * 0.6), 0.72],
  ]

  for (const [maxSide, quality] of attempts) {
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext("2d")
    if (!ctx) break
    if (!keepAlpha) {
      ctx.fillStyle = "#fff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    // WebP keeps transparency and is small; browsers that can't encode it return PNG instead
    const type = keepAlpha ? "image/webp" : "image/jpeg"
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality))
    if (!blob) break
    const data = await blobToBase64(blob)
    if (data.length <= options.maxBase64) return { data, mimeType: blob.type || type }
  }
  throw new Error("This image is too large to upload.")
}
