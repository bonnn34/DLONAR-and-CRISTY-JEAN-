/**
 * Accommodation & Travel section — edit in dashboard → Page Content → Accommodation.
 * The section is a list of chapters ("blocks"); each has text, an optional photo,
 * an optional highlighted box and an optional list of places (hotels, cafés, car rentals…).
 * Turn the whole section on/off in dashboard → Page Sections (or the switch in the Accommodation tab).
 */

export interface AccPlace {
  name: string
  /** Groups places under small headings, e.g. "Cafés", "Dining" (optional) */
  category: string
  note: string
  image: string
  address: string
  phone: string
  /** Website, Facebook page or booking link */
  link: string
  /** Map link (Google Maps); filled from the address when empty */
  map: string
  /** e.g. "10% off for wedding guests" */
  badge: string
  hidden?: boolean
}

export interface AccHighlight {
  show: boolean
  label: string
  title: string
  text: string
  link: string
  linkLabel: string
}

export type PlacesLayout = "list" | "cards"

export interface AccBlock {
  title: string
  text: string
  image: string
  highlight: AccHighlight
  placesIntro: string
  places: AccPlace[]
  placesLayout: PlacesLayout
  placesOutro: string
  hidden?: boolean
}

export interface AccommodationContent {
  eyebrow: string
  title: string
  script: string
  intro: string
  coverImage: string
  /** Show 01, 02, 03… before each chapter title */
  numbered: boolean
  /** Small chips under the header that jump to each chapter */
  showJumpLinks: boolean
  blocks: AccBlock[]
  contact: { show: boolean; label: string; name: string; phone: string; note: string }
  closing: { show: boolean; script: string; line: string }
}

export const BLANK_HIGHLIGHT: AccHighlight = { show: false, label: "", title: "", text: "", link: "", linkLabel: "" }
export const BLANK_PLACE: AccPlace = { name: "", category: "", note: "", image: "", address: "", phone: "", link: "", map: "", badge: "" }
export const BLANK_BLOCK: AccBlock = {
  title: "New chapter",
  text: "",
  image: "",
  highlight: { ...BLANK_HIGHLIGHT },
  placesIntro: "",
  places: [],
  placesLayout: "list",
  placesOutro: "",
}

const place = (p: Partial<AccPlace>): AccPlace => ({ ...BLANK_PLACE, ...p })
const block = (b: Partial<AccBlock>): AccBlock => ({ ...BLANK_BLOCK, highlight: { ...BLANK_HIGHLIGHT }, ...b })

export const DEFAULT_ACCOMMODATION: AccommodationContent = {
  eyebrow: "For Our Guests Abroad",
  title: "Accommodation and Travel",
  script: "plan your visit to Manila",
  intro:
    "We're so excited to celebrate with you! For our family and friends traveling from overseas, we've put together a few tips to help make your trip to Manila as smooth as possible.",
  coverImage: "",
  numbered: true,
  showJumpLinks: true,
  blocks: [
    block({
      title: "Arrival in Manila",
      text:
        "If you're flying into the Philippines, you'll most likely arrive at Ninoy Aquino International Airport (NAIA).\n\nBefore your flight, please complete the Philippines' eTravel registration, which is required for arriving passengers. You can do this online within the required timeframe before your arrival.",
      highlight: {
        show: true,
        label: "Required before arrival",
        title: "",
        text: "Register via etravel.gov.ph or the eGovPH app.",
        link: "https://etravel.gov.ph/",
        linkLabel: "Open eTravel",
      },
    }),
    block({
      title: "Getting Around",
      text:
        "We recommend downloading Grab, Southeast Asia's equivalent of Uber, before your trip. It's the easiest and most reliable way to get around Manila, including airport transfers.\n\nOnce you've landed, connected to Wi-Fi or mobile data, and collected your luggage, simply book a Grab ride to:",
      highlight: {
        show: true,
        label: "Grab destination",
        title: "Shangri-La The Fort, Manila",
        text: "30th Street corner 5th Avenue\nBonifacio Global City (BGC)\nTaguig, Metro Manila\n\nDepending on traffic, the journey from NAIA typically takes 30–60 minutes.",
        link: "",
        linkLabel: "",
      },
    }),
    block({
      title: "Accommodation",
      text:
        "Our reception will be held at Shangri-La The Fort, Manila. If you'd like to book a room at the hotel, we recommend making your reservation early.",
      highlight: {
        show: true,
        label: "Reception venue & recommended stay",
        title: "Shangri-La The Fort, Manila",
        text: "We'd love for you to stay here if it's convenient. Book early — availability may be limited.",
        link: "",
        linkLabel: "",
      },
      placesIntro: "If you prefer to stay nearby, here are a few hotels in Bonifacio Global City that are just a short walk or drive from the venue:",
      places: [
        place({ name: "Ascott Bonifacio Global City Manila" }),
        place({ name: "F1 Hotel Manila" }),
        place({ name: "Seda BGC (Seda Bonifacio Global City)" }),
      ],
      placesOutro:
        "All of these hotels offer convenient access to the reception venue and are located close to restaurants, cafés, shopping, and other attractions in BGC.",
    }),
    block({
      title: "Our Favorites",
      text:
        "If you have some free time before or after the celebration, here are a few of our favorite spots around BGC and Makati. We hope you enjoy them as much as we do!",
      placesLayout: "cards",
      places: [
        place({ category: "Cafés", name: "Harlan + Holden", note: "Great coffee, minimalist interiors, and a relaxing atmosphere." }),
        place({ category: "Cafés", name: "Elephant Grounds", note: "A favorite for specialty coffee, pastries, and their famous ice cream sandwiches." }),
        place({ category: "Cafés", name: "Toby's Estate", note: "Excellent coffee and a great spot for breakfast or brunch." }),
        place({ category: "Dining", name: "Manam", note: "A Filipino favorite serving classic dishes with a modern twist." }),
        place({ category: "Dining", name: "Fat Seed Café + Roastery", note: "Comfort food, excellent coffee, and an all-day menu that's perfect for any time of day." }),
        place({ category: "Dining", name: "Wildflour", note: "Best known for their famous cronuts, fresh pastries, and delicious pasta dishes. A perfect spot for brunch or a leisurely meal." }),
        place({ category: "Bars & Cocktails", name: "The Back Room", note: "Elegant cocktails in a glamorous Art Deco-inspired setting." }),
        place({ category: "Bars & Cocktails", name: "Dr. Wine", note: "A cozy wine bar with an extensive selection of wines and delicious small plates." }),
        place({ category: "Bars & Cocktails", name: "Agave Mexican Cantina", note: "Drop by during Happy Hour for their unlimited margaritas, then stay for the tacos, nachos, and lively atmosphere." }),
        place({ category: "Shopping", name: "Bonifacio High Street", note: "Stroll along the open-air shopping strip filled with boutiques, restaurants, cafés, and green spaces." }),
        place({ category: "Shopping", name: "Mitsukoshi BGC", note: "A Japanese-inspired shopping destination with unique stores, specialty groceries, and excellent dining options." }),
        place({ category: "Shopping", name: "Market! Market!", note: "If you enjoy treasure hunting, this is the place! Browse local food stalls, pick up affordable clothing and souvenirs, and experience one of Manila's liveliest shopping spots." }),
      ],
    }),
  ],
  contact: { show: false, label: "Questions about your trip?", name: "{groomNickname} / {brideNickname}", phone: "+63 967 697 8754", note: "Message us anytime — we're happy to help." },
  closing: { show: true, script: "Safe travels, and see you soon!", line: "Bonifacio Global City · Manila" },
}

/* ---------- reading saved content ---------- */

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d)
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d)

function normalizePlace(raw: unknown): AccPlace {
  const r = isObject(raw) ? raw : {}
  return {
    name: str(r.name),
    category: str(r.category),
    note: str(r.note),
    image: str(r.image),
    address: str(r.address),
    phone: str(r.phone),
    // older content used `facebook` for the link and `discount` for the badge
    link: str(r.link) || str(r.facebook),
    map: str(r.map),
    badge: str(r.badge) || str(r.discount),
    hidden: r.hidden === true,
  }
}

function normalizeBlock(raw: unknown): AccBlock {
  const r = isObject(raw) ? raw : {}
  const h = isObject(r.highlight) ? r.highlight : {}
  return {
    title: str(r.title),
    text: str(r.text),
    image: str(r.image),
    highlight: {
      show: bool(h.show, false),
      label: str(h.label),
      title: str(h.title),
      text: str(h.text),
      link: str(h.link),
      linkLabel: str(h.linkLabel),
    },
    placesIntro: str(r.placesIntro),
    places: Array.isArray(r.places) ? r.places.map(normalizePlace) : [],
    placesLayout: r.placesLayout === "cards" ? "cards" : "list",
    placesOutro: str(r.placesOutro),
    hidden: r.hidden === true,
  }
}

/** Fills anything missing from the defaults (older saved content had hotels/carRentals only). */
export function normalizeAccommodation(raw: unknown): AccommodationContent {
  const r = isObject(raw) ? raw : {}
  const d = DEFAULT_ACCOMMODATION
  const c = isObject(r.contact) ? r.contact : {}
  const cl = isObject(r.closing) ? r.closing : {}
  return {
    eyebrow: str(r.eyebrow, d.eyebrow),
    title: str(r.title, d.title),
    script: str(r.script, d.script),
    intro: str(r.intro, d.intro),
    coverImage: str(r.coverImage),
    numbered: bool(r.numbered, d.numbered),
    showJumpLinks: bool(r.showJumpLinks, d.showJumpLinks),
    blocks: Array.isArray(r.blocks) ? r.blocks.map(normalizeBlock) : d.blocks,
    contact: {
      show: bool(c.show, d.contact.show),
      label: str(c.label, d.contact.label),
      name: str(c.name, d.contact.name),
      phone: str(c.phone, d.contact.phone),
      note: str(c.note, d.contact.note),
    },
    closing: { show: bool(cl.show, d.closing.show), script: str(cl.script, d.closing.script), line: str(cl.line, d.closing.line) },
  }
}

/** Only http(s), tel: and mailto: links are rendered. */
export const safeHref = (url: string) => (/^(https?:\/\/|tel:|mailto:)/i.test(url.trim()) ? url.trim() : "")

export const mapsHref = (p: Pick<AccPlace, "map" | "address" | "name">) =>
  safeHref(p.map) || (p.address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address}`.trim())}` : "")
