import { blobToBase64, compressImage } from "@/lib/image-compress"

/** Shared browser upload for image fields and the media picker. */
export async function uploadSiteAsset(file: File, kind: "image" | "audio"): Promise<string> {
  let payload: { data: string; mimeType: string }
  if (kind === "image") {
    if (!file.type.startsWith("image/")) throw new Error("Choose a JPG, PNG, WebP or GIF image.")
    payload = file.type === "image/gif" && file.size < 3_000_000
      ? { data: await blobToBase64(file), mimeType: file.type }
      : await compressImage(file, { maxDimension: 2400, maxBase64: 4_400_000 })
  } else {
    if (file.size > 3_300_000) throw new Error("Audio must be under about 3 MB.")
    payload = { data: await blobToBase64(file), mimeType: file.type === "audio/mp3" ? "audio/mpeg" : file.type || "audio/mpeg" }
  }
  const response = await fetch("/api/site-assets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, ...payload }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || typeof data.url !== "string") throw new Error(data.error || "Upload failed")
  return data.url
}
