/**
 * RSVP section text and behaviour (dashboard → Page Content → RSVP).
 * The deadline/coordinator stay in `details.rsvp`.
 */

export type RsvpMode = "search" | "open"

export interface RsvpContent {
  /** search = guests find their name on the guest list; open = anyone types their name */
  mode: RsvpMode
  /** Open mode: most people one RSVP can include (the guest plus companions) */
  openMaxGuests: number
  header: {
    title: string
    script: string
    /** Intro + note paragraphs */
    showIntro: boolean
    introSearch: string
    introOpen: string
    note: string
    showDeadline: boolean
    deadlineLabel: string
    showCoordinator: boolean
  }
  search: {
    label: string
    hint: string
    placeholder: string
    allowRequests: boolean
    notFoundTitle: string
    notFoundText: string
    requestButton: string
  }
  open: {
    label: string
    hint: string
    placeholder: string
    button: string
  }
  form: {
    invited: string
    question: string
    accept: string
    decline: string
    seatsQuestion: string
    companionsTitle: string
    extrasLabel: string
    showSong: boolean
    songPlaceholder: string
    showEmail: boolean
    showPhone: boolean
    reviewTitle: string
    continueButton: string
    sendButton: string
  }
  thankYou: {
    acceptTitle: string
    acceptText: string
    declineTitle: string
    declineText: string
    /** "Want to leave a few words?" + Write a message button */
    showMessageButton: boolean
    messagePrompt: string
    messageButton: string
    laterButton: string
  }
  request: {
    title: string
    script: string
    intro: string
    messagePlaceholder: string
    button: string
    sentTitle: string
    sentText: string
    sentNote: string
  }
}

export const DEFAULT_RSVP: RsvpContent = {
  mode: "search",
  openMaxGuests: 4,
  header: {
    title: "RSVP",
    script: "Confirm your attendance",
    showIntro: true,
    introSearch:
      "To help us plan a beautiful and intimate celebration, we kindly ask that you confirm your attendance. Please search for your name below to confirm your presence at our special day.",
    introOpen:
      "To help us plan a beautiful and intimate celebration, we kindly ask that you confirm your attendance. Please enter your name below to send us your RSVP.",
    note: "If we do not receive your response by the deadline, we will assume you are unable to attend.",
    showDeadline: true,
    deadlineLabel: "RSVP Deadline:",
    showCoordinator: false,
  },
  search: {
    label: "Find Your Name",
    hint: "Type as you search to see instant results",
    placeholder: "Type your name...",
    allowRequests: true,
    notFoundTitle: "Not finding your name?",
    notFoundText: "We'd love to have you with us! Send a request to join the celebration.",
    requestButton: "Request to Join",
  },
  open: {
    label: "Enter Your Name",
    hint: "Type your full name, then tap RSVP",
    placeholder: "Your full name",
    button: "RSVP now",
  },
  form: {
    invited: "You're invited",
    question: "Will you celebrate with us?",
    accept: "Joyfully accept",
    decline: "Regretfully decline",
    seatsQuestion: "How many will be joining?",
    companionsTitle: "Who's coming with you?",
    extrasLabel: "A few extras · optional",
    showSong: true,
    songPlaceholder: "A song that gets you dancing",
    showEmail: true,
    showPhone: true,
    reviewTitle: "Just checking — is this right?",
    continueButton: "Continue",
    sendButton: "Send my RSVP",
  },
  thankYou: {
    acceptTitle: "You're on the list!",
    acceptText: "We can't wait to celebrate with you!",
    declineTitle: "Thank you",
    declineText: "You'll be missed — thank you for letting us know.",
    showMessageButton: true,
    messagePrompt: "Want to leave the couple a few words?",
    messageButton: "Write a message",
    laterButton: "Maybe later",
  },
  request: {
    title: "Request to Join",
    script: "celebrate with us",
    intro: "Want to celebrate with us? Send a request!",
    messagePlaceholder: "Share why you'd like to join...",
    button: "Send Request",
    sentTitle: "Request Sent!",
    sentText: "We've received your request",
    sentNote: "We'll review it and get back to you soon",
  },
}

/** Saved content with any missing pieces filled from the defaults. */
export function normalizeRsvp(raw: unknown): RsvpContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<RsvpContent>
  const d = DEFAULT_RSVP
  return {
    mode: r.mode === "open" ? "open" : "search",
    openMaxGuests: Math.min(20, Math.max(1, Number(r.openMaxGuests) || d.openMaxGuests)),
    header: { ...d.header, ...(r.header ?? {}) },
    search: { ...d.search, ...(r.search ?? {}) },
    open: { ...d.open, ...(r.open ?? {}) },
    form: { ...d.form, ...(r.form ?? {}) },
    thankYou: { ...d.thankYou, ...(r.thankYou ?? {}) },
    request: { ...d.request, ...(r.request ?? {}) },
  }
}
