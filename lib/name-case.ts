/**
 * Names stored in capitals ("FELICIDAD D. PINONGCOS") shown as "Felicidad D. Pinongcos".
 * Each word (and each part after a hyphen or apostrophe) gets a capital first letter;
 * Roman numerals (II, III, IV…) stay upper-case.
 */
export function nameCase(name: string | undefined | null): string {
  if (!name) return ""
  return name
    .trim()
    .split(/(\s+)/)
    .map((word) => {
      if (/^\s+$/.test(word)) return word
      if (/^(i{1,3}|iv|v|vi{0,3}|ix|x)\.?$/i.test(word) && word.length > 1) return word.toUpperCase()
      return word.toLowerCase().replace(/(^|[-'’])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase())
    })
    .join("")
}
