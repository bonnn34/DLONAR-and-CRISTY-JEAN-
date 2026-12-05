/**
 * Where each piece of Page Content appears on the invitation (shown by the ⓘ buttons in the dashboard).
 * Keys are dot paths into content/site.ts; the longest matching path wins.
 * Keep in sync when a section starts or stops using a value.
 */

export interface Usage {
  /** Places on the site, in page order */
  places: string[]
  note?: string
}

const NOT_SHOWN = "Not shown on the invitation right now — saved for later or used only by a hidden section."

const NAMES = ["Loading screen", "Invitation envelope", "Navigation bar", "Hero", "Welcome", "Gallery", "Entourage", "Guest List / RSVP", "Book of Guests", "Footer", "Link preview"]

export const CONTENT_USAGE: Record<string, Usage> = {
  // Couple
  couple: { places: NAMES },
  "couple.bride": { places: ["Hero", "Welcome", "Gallery", "Entourage", "Guest List / RSVP", "Book of Guests", "Footer"], note: "Full name of the bride." },
  "couple.groom": { places: ["Hero", "Welcome", "Gallery", "Entourage", "Guest List / RSVP", "Book of Guests", "Footer"], note: "Full name of the groom." },
  "couple.brideNickname": { places: NAMES },
  "couple.groomNickname": { places: NAMES },
  "couple.monogram": { places: ["Loading screen", "Invitation envelope", "Navigation bar", "Countdown", "Footer"] },
  "couple.backgroundMusic": { places: ["Whole site"], note: "Plays in the background after the guest's first tap." },
  "couple.meta": { places: ["Link preview"], note: "Not on the page itself — this is the card people see when the link is shared in Messenger, Facebook, Viber, WhatsApp or X." },

  // Wedding
  wedding: { places: ["Loading screen", "Invitation envelope", "Hero", "Footer"] },
  "wedding.date": { places: ["Loading screen", "Invitation envelope", "Hero", "Link preview"] },
  "wedding.time": { places: ["Hero"] },
  "wedding.venue": { places: ["Loading screen", "Hero", "Footer"] },
  "wedding.tagline": { places: [], note: NOT_SHOWN },
  "wedding.theme": { places: [], note: NOT_SHOWN },
  "wedding.motif": { places: [], note: NOT_SHOWN },

  // Ceremony
  ceremony: { places: ["Hero", "Countdown", "Details", "Wedding Timeline", "FAQ", "Footer"] },
  "ceremony.date": { places: ["Loading screen", "Invitation envelope", "Hero", "Countdown", "Details", "FAQ", "Footer"], note: "The countdown counts down to this date and time." },
  "ceremony.day": { places: ["Hero", "Countdown", "Details", "FAQ"] },
  "ceremony.time": { places: ["Hero", "Countdown", "Details", "FAQ", "Footer"] },
  "ceremony.location": { places: ["Loading screen", "Details", "Wedding Timeline", "FAQ", "Footer", "Link preview"] },
  "ceremony.venue": { places: ["Details", "FAQ", "Footer", "Link preview"] },
  "ceremony.map": { places: ["Details"], note: "Opens when guests tap “Get directions”." },
  "ceremony.guestsTime": { places: ["Details", "FAQ", "Footer"] },
  "ceremony.entourageTime": { places: [], note: NOT_SHOWN },
  "ceremony.image": { places: ["Details"], note: "Photos in the ceremony card." },

  // Reception
  reception: { places: ["Details", "Wedding Timeline", "Footer"], note: "Shown as its own card in Details when the layout is “Both” or “Reception only”." },
  "reception.location": { places: ["Details", "Wedding Timeline", "Footer", "Link preview"] },
  "reception.venue": { places: ["Details", "Footer"] },
  "reception.image": { places: ["Details"], note: "Photos in the reception card." },

  // Theme
  theme: { places: ["Whole invitation"], note: "Colours, background and text size for every section. The dashboard keeps its own look." },
  "theme.colors": { places: ["All sections"], note: "Cards, headings, text, buttons and borders in every section." },
  "theme.silk": { places: ["Page background"], note: "The moving silk behind all sections (or a solid colour)." },
  "theme.textSize": { places: ["Whole invitation"], note: "Makes all text and spacing a little smaller or larger." },

  // Opening
  openingCard: { places: ["Opening card"], note: "Layer 1 (optional): a card tied with a ribbon. Guests tap it, the bow unties and the card opens like two doors onto the loading screen." },
  loadingScreen: { places: ["Loading screen"], note: "The first screen guests see while the invitation loads." },
  "loadingScreen.colors": { places: ["Loading screen"], note: "Text, monogram, progress bar, background, glow and particles for the loading screen only. Older saves start with the current site theme; saving this section stores its own colours." },
  envelope: { places: ["Invitation envelope"], note: "The envelope guests open by tapping the seal. The preview at the top shows your colours, seal and pattern." },
  hero: { places: ["Hero"], note: "The big photo section at the top of the invitation." },

  entourage: { places: ["Entourage"], note: "How the entourage is laid out. The names themselves are managed in Entourage & Sponsors; each block lists which RoleCategory values it shows." },
  timeline: { places: ["Wedding Timeline"], note: "The moments of the day, in order. Each has a built-in icon or your own uploaded icon (PNG with a transparent background — it shows in white)." },
  "timeline.closing": { places: ["Wedding Timeline"], note: "Words under the timeline. {coupleNames} fills in your names." },
  coupleVideo: { places: ["Couple Video"], note: "The video section near the top. Show, hide or move it in Page Sections." },
  "coupleVideo.video": { places: ["Couple Video"], note: "Paste a YouTube link, upload a video, or choose one already on the site. Big files load slowly on phones — a YouTube link is lightest." },
  "coupleVideo.poster": { places: ["Couple Video"], note: "Picture shown before the video plays. Leave empty to use the YouTube thumbnail or the video's first frame." },
  preweddingFilm: { places: ["Prewedding Film"], note: "The film near the bottom of the invitation. Show, hide or move it in Page Sections." },
  "preweddingFilm.video": { places: ["Prewedding Film"], note: "Paste a YouTube link, upload a video, or choose one already on the site. Big files load slowly on phones — a YouTube link is lightest." },
  "preweddingFilm.poster": { places: ["Prewedding Film"], note: "Picture shown before the film plays. Leave empty to use the YouTube thumbnail or the film's first frame." },
  sectionBackgrounds: { places: ["Every section"], note: "Choose a background for each section. “As designed” keeps it as built; theme colours follow Theme & Colours." },

  // Gallery
  gallery: { places: ["Gallery", "Full gallery page"], note: "The photos start as placeholders — replace each one with Upload or Choose photo, add or remove photos, and drag the order with the arrows." },
  "gallery.photos": { places: ["Gallery", "Full gallery page"], note: "Shown in this order. Portrait (tall) photos look best. Captions appear in the photo viewer." },
  "gallery.fullGallery.includeSitePhotos": { places: ["Full gallery page"], note: "Also show every placeholder photo from the site after your photos. Turn off once you have added your own." },

  // Navigation menu
  navMenu: { places: ["Navigation menu"], note: "The menu that opens from the ☰ button. Its links follow Page Sections (only visible sections are listed)." },
  "navMenu.image": { places: ["Navigation menu"], note: "Photo at the top of the menu. A landscape (wide) photo works best. Leave empty for no photo." },
  "navMenu.imagePosition": { places: ["Navigation menu"], note: "Which part of the photo stays visible in the short banner — pick the one that keeps your faces in view." },
  "navMenu.showDate": { places: ["Navigation menu"], note: "Wedding date under the monogram." },
  "navMenu.showNames": { places: ["Navigation menu"], note: "“The wedding of …” line." },
  "navMenu.showVenue": { places: ["Navigation menu"], note: "Venue, date and time at the bottom of the menu." },

  // Corner decorations
  decorations: { places: ["Loading screen", "Invitation envelope", "Details", "Love Story", "Couple Video", "Gallery", "Entourage", "FAQ", "Book of Guests", "Footer"], note: "Flower images and their opacity, size and position throughout the invitation. Switch Show off to hide them everywhere; replace or clear a corner image individually. Size scales each section's original responsive size; positive horizontal offsets move right and positive vertical offsets move down." },
  "decorations.show": { places: ["All sections"], note: "Off hides every corner flower on the invitation (Details and Love Story included)." },

  // Love Story
  loveStory: { places: ["Love Story"] },
  "loveStory.title": { places: ["Love Story"], note: "Big title and the script line under it." },
  "loveStory.layout": { places: ["Love Story"], note: "Which side each chapter's photo is on. On phones the photo and text stay side by side, just smaller." },
  "loveStory.chapters": { places: ["Love Story"], note: "Each chapter is one band of the story: a photo next to its text. Use the eye to hide one without deleting it." },
  "loveStory.chapters.image": { places: ["Love Story"], note: "Shown in a tilted frame, cropped to portrait (3:4)." },
  "loveStory.chapters.background": { places: ["Love Story"], note: "Auto alternates light and accent colours. Colour and Image replace it for this chapter only; text colour adjusts automatically for contrast." },
  "loveStory.quote": { places: ["Love Story"], note: "Closing line at the end of the story." },
  "loveStory.decorations": { places: ["Love Story"], note: "Ornaments in the corners above and below the story. They follow Corner Decorations until you choose a different image here; clear one to hide it." },

  // RSVP
  rsvp: { places: ["Guest List / RSVP"] },
  "rsvp.mode": { places: ["Guest List / RSVP"], note: "Search: guests pick their name from your guest list. Type my name: anyone types their name and is added to your list when they answer." },
  "rsvp.header": { places: ["Guest List / RSVP"], note: "Title, script line, intro, note and deadline line at the top of the RSVP section." },
  "rsvp.search": { places: ["Guest List / RSVP"], note: "The name search box and the “Not finding your name?” box." },
  "rsvp.open": { places: ["Guest List / RSVP"], note: "The name box and button guests use in “Type my name” mode." },
  "rsvp.form": { places: ["RSVP pop-up"], note: "The pop-up where guests accept or decline, choose how many are coming, and add extras (song, email, phone — each can be switched off)." },
  "rsvp.thankYou": { places: ["RSVP pop-up"], note: "Shown after a guest sends their RSVP, and when they look up a name that already answered." },
  "rsvp.request": { places: ["Request to Join pop-up"], note: "Form for guests who aren't on the list (search mode). Requests go to the dashboard's Join Requests." },

  // Details section
  detailsSection: { places: ["Details"] },
  "detailsSection.layout": { places: ["Details"], note: "Combined shows one card using the Ceremony details. Both shows a ceremony card and a reception card." },
  "detailsSection.eyebrow": { places: ["Details"], note: "Small line above the Details title." },
  "detailsSection.intro": { places: ["Details"], note: "Header text at the top of the Details section." },
  "detailsSection.combinedLabel": { places: ["Details"], note: "Badge on the combined venue card." },
  "detailsSection.attire": { places: ["Details"], note: "The Attire Guidelines cards: image, colour palette and notes for ladies and gentlemen." },
  "detailsSection.attire.cards.palette": { places: ["Details"], note: "Tall colour strips under the attire image." },
  "detailsSection.attire.cards.groups": { places: ["Details"], note: "Ladies / Gentlemen notes. “Highlight” words are shown bold and underlined; colours show as a rounded strip." },
  "detailsSection.reminders": { places: ["Details"], note: "The Gentle Reminders card, with the small rotating photos at the top." },
  "detailsSection.reminders.items": { places: ["Details"], note: "Each reminder card. Blank lines start a new paragraph; colours show after the first paragraph." },
  "detailsSection.decorations": { places: ["Details"], note: "Flowers/ornaments in the four corners of the Details section. They follow Corner Decorations until you choose a different image here; clear one to hide it." },

  // Others
  dressCode: { places: ["FAQ"], note: "Only the theme and note are used (in the FAQ). The attire cards on the page are edited under Attire guide." },
  "dressCode.theme": { places: ["FAQ"] },
  "dressCode.note": { places: ["FAQ"] },
  details: { places: ["Guest List / RSVP", "FAQ", "Footer"] },
  "details.rsvp.deadline": { places: ["Guest List / RSVP", "FAQ", "Footer"], note: "Guests see this as the last day to RSVP." },
  registry: { places: ["Registry"] },
  "registry.title": { places: ["Registry"], note: "Title, script line and the message at the top of the Gift Registry section. New lines in the message are kept." },
  "registry.methods": { places: ["Registry"], note: "Each option is a tab with its QR code and account details. Use the eye to hide one without deleting it." },
  "registry.accountLabel": { places: ["Registry"], note: "Label above the account name/number, and the Copy / Save QR buttons under each option." },
  "registry.closing": { places: ["Registry"], note: "Thank-you lines at the bottom of the section." },
  playlist: { places: ["Wedding Playlist"], note: "Choose Spotify (one embedded playlist) or YouTube (your own list of songs guests can play on the page)." },
  "playlist.songs": { places: ["Wedding Playlist"], note: "YouTube mode only. Paste any YouTube link; the title and artist are what guests see. Use the eye to hide a song." },
  snapShare: { places: ["Welcome", "Snap & Share"] },
  "snapShare.hashtag": { places: ["Welcome", "Snap & Share"], note: "Guests tap a hashtag to copy it. The first one is also shown in the Welcome section." },
  "snapShare.header": { places: ["Snap & Share"], note: "Big title, script line and intro at the top of the section. {coupleNames} fills in the couple's nicknames." },
  "snapShare.upload": { places: ["Snap & Share"], note: "The upload card. The QR (desktop only) opens the invitation straight at the upload card." },
  "snapShare.steps": { places: ["Snap & Share"], note: "Numbered steps. Use the eye to hide the whole card." },
  "snapShare.tips": { places: ["Snap & Share"], note: "Short tips, each with a small icon." },
  "snapShare.invite": { places: ["Snap & Share"], note: "Share buttons and the invitation QR. The share message gets the link and hashtags added after it." },
  "snapShare.closing": { places: ["Snap & Share"], note: "Thank-you lines at the end of the section." },
  accommodation: { places: ["Accommodation"], note: "The Accommodation & Travel section. It starts hidden — use the switch at the top of this tab (or Page Sections) to show it." },
  "accommodation.blocks": { places: ["Accommodation"], note: "Each chapter has a title, text, optional photo, an optional highlighted box and an optional list of places. Use the eye to hide one, arrows to reorder." },
  "accommodation.contact": { places: ["Accommodation"], note: "A small card near the end with a call button." },
  "accommodation.closing": { places: ["Accommodation"], note: "Script line and small line at the very end." },
  colors: { places: [], note: NOT_SHOWN },
  proposalPage: { places: ["Proposal pages"], note: "The “Will you be our…?” pages sent from the Proposals tab. {role} fills in the role (e.g. Bridesmaid)." },
  "proposalPage.intro": { places: ["Proposal pages"], note: "Top of the card: couple names, title, opening text, wedding date and venue." },
  "proposalPage.letter": { places: ["Proposal pages"], note: "The quote box and the personal message before the question." },
  "proposalPage.question": { places: ["Proposal pages"], note: "The role question, its description (set per role in the Proposals tab), the couple illustration and the Yes / Decline buttons." },
  "proposalPage.accepted": { places: ["Proposal pages"], note: "Shown after they tap Yes: asks for the name to print on the invitation." },
  "proposalPage.acceptedDone": { places: ["Proposal pages"], note: "Thank-you screen after they accept." },
  "proposalPage.declined": { places: ["Proposal pages"], note: "Shown after they tap Decline, before sending." },
  "proposalPage.declinedDone": { places: ["Proposal pages"], note: "Shown after a decline is sent." },
  "proposalPage.decorations": { places: ["Proposal pages"], note: "Flowers/ornaments in the corners of the card. Untick Show to remove them all, or clear one image to hide only that corner." },
  "proposalPage.background": { places: ["Proposal pages"], note: "The moving silk background and the opening loading screen." },
  proposal: { places: ["Proposal pages"], note: "The “Will you be my…” pages sent from the Proposals tab." },
  spreadsheetUrl: { places: ["Dashboard"], note: "Shown as “Open Spreadsheet” in the dashboard sidebar." },
}

/** Usage for a path like "dressCode.sponsors.ninang.image" — falls back to the closest parent. */
export function usageFor(path: string): Usage | null {
  const parts = path.split(".").filter((p) => !/^\d+$/.test(p))
  for (let i = parts.length; i > 0; i--) {
    const hit = CONTENT_USAGE[parts.slice(0, i).join(".")]
    if (hit) return hit
  }
  return null
}
