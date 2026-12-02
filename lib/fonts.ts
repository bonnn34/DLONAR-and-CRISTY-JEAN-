import localFont from "next/font/local"

/**
 * Cinzel, kept in the project (Font/Cinzel-latin.woff2, variable 400–900) instead of loading it from
 * Google Fonts at build time — fetching it for ~25 files at once made builds fail on Vercel.
 */
export const cinzel = localFont({
  src: "../Font/Cinzel-latin.woff2",
  weight: "400 900",
  style: "normal",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
})
