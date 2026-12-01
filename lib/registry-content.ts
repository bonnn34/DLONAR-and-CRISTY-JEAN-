/**
 * Gift Registry section (dashboard → Page Content → Gift Registry).
 * Replaces the fixed QR_1/QR_2 entries of `giftRegistry` with a list you can grow.
 */

export interface PaymentMethod {
  /** Tab label, e.g. "BPI", "GCash" */
  label: string
  /** QR code image (optional) */
  image: string
  accountName: string
  accountNumber: string
  /** Optional payment link (opens in a new tab) */
  link: string
  linkLabel: string
  hidden?: boolean
}

export interface RegistryContent {
  title: string
  script: string
  /** New lines are kept */
  intro: string
  methods: PaymentMethod[]
  accountLabel: string
  showCopyButton: boolean
  showSaveQr: boolean
  closing: { show: boolean; thanks: string; signoff: string; names: string }
}

export const BLANK_METHOD: PaymentMethod = {
  label: "",
  image: "",
  accountName: "",
  accountNumber: "",
  link: "",
  linkLabel: "Open",
}

export const DEFAULT_REGISTRY: RegistryContent = {
  title: "Gift Guide",
  script: "With gratitude",
  intro:
    "As love is what this day is all about,\nyour presence is already the greatest gift we could ever ask for.\nHowever, if you'd like to give, a monetary gift toward our future would be most appreciated.",
  methods: [
    { ...BLANK_METHOD, label: "BPI", image: "/QR/BPI.png", accountName: "KAMS", accountNumber: "***********569" },
    { ...BLANK_METHOD, label: "MariBank", image: "/QR/MariBank.png", accountNumber: "****7672" },
  ],
  accountLabel: "Account Details",
  showCopyButton: true,
  showSaveQr: true,
  closing: { show: true, thanks: "Thank you from the bottom of our hearts.", signoff: "With love,", names: "" },
}

export function normalizeRegistry(raw: unknown): RegistryContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<RegistryContent>
  const d = DEFAULT_REGISTRY
  return {
    ...d,
    ...r,
    methods: (Array.isArray(r.methods) ? r.methods : d.methods).map((m) => ({ ...BLANK_METHOD, ...m })),
    closing: { ...d.closing, ...(r.closing ?? {}) },
  }
}
