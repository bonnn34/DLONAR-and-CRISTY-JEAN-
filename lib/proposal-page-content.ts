/**
 * Texts, images and decorations of the "Will you be our…?" proposal pages —
 * edit in dashboard → Page Content → Proposal Page. The roles themselves are managed in the Proposals tab.
 * Any text may use {role} (e.g. "Bridesmaid") plus the usual placeholders like {coupleNames}.
 */

export interface ProposalPageContent {
  intro: {
    showCoupleLabel: boolean
    title: string
    script: string
    text: string
    showDate: boolean
    dateLabel: string
    showVenue: boolean
  }
  letter: { show: boolean; quote: string; text: string; ask: string }
  question: {
    showQuotes: boolean
    showImage: boolean
    image: string
    yesLabel: string
    noLabel: string
    yesLabelPhone: string
    noLabelPhone: string
  }
  accepted: {
    title: string
    script: string
    subheader: string
    text: string
    nameHint: string
    nameLabel: string
    namePlaceholder: string
    submitLabel: string
    cancelLabel: string
  }
  acceptedDone: { title: string; script: string; subheader: string; nameLabel: string; roleLine: string; text: string; buttonLabel: string }
  declined: { title: string; script: string; subheader: string; text: string; submitLabel: string; backLabel: string }
  declinedDone: { title: string; script: string; subheader: string; text: string; buttonLabel: string }
  decorations: { show: boolean; topLeft: string; topRight: string; bottomLeft: string; bottomRight: string }
  background: { showSilk: boolean; silkColor: string; showLoadingScreen: boolean }
}

export const DEFAULT_PROPOSAL_PAGE: ProposalPageContent = {
  intro: {
    showCoupleLabel: true,
    title: "A Special Invitation",
    script: "just for you",
    text:
      "As we prepare for our wedding day, we keep coming back to the people who have meant the most to us — and you are one of them.\n\nThis is not a general invitation. It is a personal ask, from our hearts to yours: we would love for you to be part of our celebration in a way that is truly special.",
    showDate: true,
    dateLabel: "Our wedding day",
    showVenue: true,
  },
  letter: {
    show: true,
    quote:
      "In choosing who will stand with us, we did not begin with titles — we began with the people who have walked with us, believed in us, and loved us along the way.",
    text:
      "You have been a blessing in our lives — through your kindness, your laughter, and the love you have shown us. That is why we are reaching out to you personally, and not to everyone.\n\nWe cannot imagine this day without the people who matter most standing close beside us. If your heart is open to it, it would mean the world to us to have you there not only as someone we cherish, but as an important part of our wedding.",
    ask: "With sincerity and gratitude, we ask — would you stand with us as our:",
  },
  question: {
    showQuotes: true,
    showImage: true,
    image: "/weddingTimeline/coupleImage-removebg.png",
    yesLabel: "Yes, I'd Be Honored",
    noLabel: "Regretfully Decline",
    yesLabelPhone: "Yes",
    noLabelPhone: "Decline",
  },
  accepted: {
    title: "We are Honored",
    script: "you said yes",
    subheader: "A few details to complete your response",
    text: "Thank you for accepting our invitation to stand with us. Your yes means more to us than we can easily put into words — we are truly grateful.",
    nameHint: "Please enter the exact name you would like displayed on our wedding invitation and guest lists:",
    nameLabel: "Your Preferred Name",
    namePlaceholder: "e.g. Aunt Maria Clara / Mr. James Bond",
    submitLabel: "Submit Response",
    cancelLabel: "Cancel",
  },
  acceptedDone: {
    title: "It's Official",
    script: "thank you",
    subheader: "Your response has been received",
    nameLabel: "Registered name",
    roleLine: "Standing as our {role}",
    text: "Having you stand with us fills our hearts with joy and gratitude. We cannot wait to celebrate this beautiful day together with you by our side.",
    buttonLabel: "Return to Wedding Page",
  },
  declined: {
    title: "Thank You",
    script: "for responding",
    subheader: "We understand and appreciate your honesty",
    text: "While we're saddened that you won't be able to join us in this role, we truly appreciate your support and well wishes as we begin this new chapter together.",
    submitLabel: "Send Response",
    backLabel: "Go Back",
  },
  declinedDone: {
    title: "Response Sent",
    script: "successfully",
    subheader: "Your message has reached us",
    text: "We have received your response. Your love, support, and well wishes mean the world to us regardless. We look forward to celebrating other special milestones with you in the future.",
    buttonLabel: "Return to Wedding Page",
  },
  decorations: {
    show: true,
    // same corner flowers as the invitation (lib/decorations.ts)
    topLeft: "/decoration/deco/top-left.webp",
    topRight: "/decoration/deco/top-right.webp",
    bottomLeft: "/decoration/deco/left-bottom.webp",
    bottomRight: "/decoration/deco/right-bottom.webp",
  },
  background: { showSilk: true, silkColor: "#FA9A84", showLoadingScreen: true },
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)

/** Each part filled from the defaults, keeping only values of the right type. */
export function normalizeProposalPage(raw: unknown): ProposalPageContent {
  const r = isObject(raw) ? raw : {}
  const out = {} as Record<string, Record<string, unknown>>
  for (const [part, defaults] of Object.entries(DEFAULT_PROPOSAL_PAGE)) {
    const saved = isObject(r[part]) ? (r[part] as Record<string, unknown>) : {}
    out[part] = Object.fromEntries(
      Object.entries(defaults as Record<string, unknown>).map(([k, d]) => [k, typeof saved[k] === typeof d ? saved[k] : d]),
    )
  }
  return out as unknown as ProposalPageContent
}

/** Replace {role} in a text. */
export const withRole = (text: string, role: string) => text.replace(/\{role\}/gi, role)

/** Blank line = new paragraph. */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
