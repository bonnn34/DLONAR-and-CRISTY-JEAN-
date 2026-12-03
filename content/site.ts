import { DEFAULT_THEME } from "@/lib/theme"
import { DEFAULT_DETAILS_SECTION } from "@/lib/details-content"
import { DEFAULT_LOVE_STORY } from "@/lib/love-story-content"
import { DEFAULT_COUPLE_VIDEO, DEFAULT_PREWEDDING_FILM } from "@/lib/video-content"
import { DEFAULT_GALLERY } from "@/lib/gallery-content"
import { DEFAULT_RSVP } from "@/lib/rsvp-content"
import { DEFAULT_REGISTRY } from "@/lib/registry-content"
import { DEFAULT_DECORATIONS } from "@/lib/decorations"
import { DEFAULT_PLAYLIST } from "@/lib/playlist-content"
import { DEFAULT_SNAP_SHARE } from "@/lib/snap-share-content"
import { DEFAULT_ACCOMMODATION } from "@/lib/accommodation-content"
import { DEFAULT_PROPOSAL_PAGE } from "@/lib/proposal-page-content"
import { DEFAULT_TIMELINE } from "@/lib/timeline-content"
import { DEFAULT_ENTOURAGE } from "@/lib/entourage-content"
import { DEFAULT_ENVELOPE, DEFAULT_HERO, DEFAULT_LOADING_SCREEN, DEFAULT_OPENING_CARD } from "@/lib/intro-content"
import {
  proposalRoleDefinitions,
  proposalRoleIdAliases,
} from "@/content/proposal-roles"

export const siteConfig = {
  // Colours, silk background and text size — edit in dashboard → Page Content → Theme & Colours
  theme: DEFAULT_THEME,
  // Opening of the invitation, in 3 layers — edit in dashboard → Page Content:
  // 1 Opening Card (optional, tied with a ribbon) → 2 Loading Screen → 3 Envelope, then the Hero
  openingCard: DEFAULT_OPENING_CARD,
  loadingScreen: DEFAULT_LOADING_SCREEN,
  envelope: DEFAULT_ENVELOPE,
  hero: DEFAULT_HERO,
  // Entourage layout (order, titles, one/two columns) — names come from the Entourage list; edit in dashboard → Page Content → Entourage
  entourage: DEFAULT_ENTOURAGE,
  // Wedding Timeline (moments, icons, closing words) — edit in dashboard → Page Content → Wedding Timeline
  timeline: DEFAULT_TIMELINE,
  // Background of each page section (empty = as designed) — edit in dashboard → Page Content → Section Backgrounds
  sectionBackgrounds: {} as Record<string, unknown>,
  // Menu that opens from the ☰ button — edit in dashboard → Page Content → Navigation Menu
  navMenu: {
    image: "/images/menu-d.webp",
    imagePosition: "35%",
    showDate: true,
    showNames: true,
    showVenue: true,
  },
  // Flower corners on every section — edit in dashboard → Page Content → Corner Decorations
  decorations: DEFAULT_DECORATIONS,
  couple: {
    bride: "Rosette Joy",
    brideNickname: "Joy",
    groom: "Sylvester",
    groomNickname: "Vester",
    monogram: "/monogram/monogram.webp",
    backgroundMusic:"/background_music/Mike Mains & The Branches - I Love You Always Forever (Lyric Video).mp3",
    // Link preview shown when the invitation link is shared (Messenger, Facebook, Viber, WhatsApp…).
    // Leave title/description empty to generate them from the names and date.
    meta: {
      title: "",
      description: "",
      previewImage: "/decoration/LinkPreview.png",
      previewImageAlt: "",
    },
  },
  // Data lives in one Google Apps Script backend (google-apps-script/wedding-backend.js),
  // configured with the APPS_SCRIPT_URL + APPS_SCRIPT_SECRET server environment variables.
  // Link to that backend's spreadsheet, shown as "Open Spreadsheet" in the dashboard (leave "" to hide).
  spreadsheetUrl: "",
  wedding: {
    date: "January 20, 2027",
    time: "1:30 PM",
    venue: "Mary Mediatrix of All Grace Parish of Ichon",
    tagline: "are getting married!",
    theme: "A classic chandelier wedding. Motif Colors: Dusty Pink, Champagne White and Ivory",
    // Blush Veil, Petal Haze, Rose Dust, Cameo Pink, Vintage Rose, Berry Rose, Dusk Bloom, Champagne White, Ivory
    motif: "#F7C8D4, #F2A7B9, #E8899A, #D6668A, #B5486A, #8E3355, #5E1D35, #F3E5D0, #FFFDF4",
  },
  proposal: {
    // Use "Maid of Honor" for unmarried, "Matron of Honor" for married
    honorAttendant: "Matron of Honor" as "Matron of Honor" | "Maid of Honor",
    roles: proposalRoleDefinitions,
    roleIdAliases: proposalRoleIdAliases,
  },
  // Texts, images and decorations of the proposal pages — edit in dashboard → Page Content → Proposal Page
  proposalPage: DEFAULT_PROPOSAL_PAGE,
  details: {
    rsvp: {
      deadline: "December 9, 2026",
      coordinator: "{groomNickname} / {brideNickname}",
      phone: "+63 967 697 8754",
    },
  },
  // RSVP section text, search/open mode — edit in dashboard → Page Content → RSVP
  rsvp: DEFAULT_RSVP,
  contact: {
    bridePhone: "to be announced",
    groomPhone: "to be announced",
    email: "to be announced",
  },
  // Gift Registry section — edit in dashboard → Page Content → Gift Registry
  registry: DEFAULT_REGISTRY,
  // (old fixed QR entries — replaced by `registry.methods`, kept for older code)
  giftRegistry: {
    QR_1:{
    id: "BPI",
    src: "/QR/BPI.png",
    label: "BPI",
    accountNumber: "KAMS : ***********569",
    },
    QR_2:{
    id: "MariBank",
    src: "/QR/MariBank.png",
    label: "MariBank",
    accountNumber: "****7672",
    }
    // ,
    // QR_3:{
    // id: "Gcash",
    // src: "/QR/pleaseProvideQR.png",
    // label: "Gcash",
    // accountNumber: "to be announced",
    // }
  },
  ceremony: {
    location: "Mary Mediatrix of All Grace Parish of Ichon",
    venue: "Ichon, Macrohon, Southern Leyte",
    map: "https://maps.app.goo.gl/8UU26yCDYDTEFMhx6",
    date: "January 20, 2027",
    day: "Wednesday",
    time: "1:30 PM",
    entourageTime: "12:30 PM",
    guestsTime: "1:00 PM",
    // made from public/Details/ceremony (3).jpg, (2).jpg, (1).jpg by `pnpm images:webp`
    image: ["/images/ceremony1-d.webp", "/images/ceremony2-d.webp", "/images/ceremony3-d.webp"],
  },
  // Details section layout, attire guide and gentle reminders — edit in dashboard → Page Content → Details
  detailsSection: DEFAULT_DETAILS_SECTION,
  reception: {
    location: "Coastal Gatherings by Villa Romana",
    venue: "Ruperto K. Kangleon St, Brgy. Isagani, Maasin, Southern Leyte",
    map: "https://maps.app.goo.gl/HvjnFtrLKFF8Hy3B7",
    date: "January 20, 2027",
    day: "Wednesday",
    time: "To follow",
    // made from public/Details/reception (1).jpg, (1).png, (2).png by `pnpm images:webp`
    image: ["/images/reception1-d.webp", "/images/reception2-d.webp", "/images/reception3-d.webp"],
  },
  dressCode: {
    theme: "STRICTLY FORMAL",
    sponsors: {
      title: "Sponsors",
      ninang: {
        label: "Ninang",
        description: "Long gown in the shade of silver gray.",
        image: "",
        palette: ["#D8D3CD", "#C0C0C0", "#A9A9A9", "#969090", "#8C8686"],
      },
      ninong: {
        label: "Ninong",
        description: "Barong Tagalog and black slacks.",
        image: "",
        palette: ["#D0A386", "#E3C5B3", "#E4DCD1"],
      },
    },
    entourage: {
      title: "Entourage",
      bridesmaid: {
        label: "Bridesmaids",
        description: "Long gown that suits our color motif.",
        image: "",
        palette: ["#B4A3D4", "#C8A2C8"],
      },
      groomsmen: {
        label: "Groomsmen",
        description: "Long sleeve Barong Tagalog and black slacks.",
        image: "",
        palette: ["#D0A386", "#E3C5B3", "#E4DCD1"],
      },
    },
    guests: {
      title: "Guests",
      label: "Guests",
      description: "Formal attire and formal dress.",
      image: "",
      palette: ["#F7C8D4", "#F2A7B9", "#E8899A", "#D6668A", "#F3E5D0"],
    },
    paletteNote:
      "To create a cohesive and elegant celebration, we kindly encourage our guests to follow the suggested color palette above. To allow our wedding party to be easily distinguished, we respectfully ask that guests refrain from wearing white or black, as these colors are reserved for the couple and the wedding party.",
    closing:
      "Thank you for helping us bring our wedding vision to life. We can't wait to celebrate with you!",
    note: "We kindly request our guests to dress in attire following our wedding palette.",
  },
  // Love Story chapters — edit in dashboard → Page Content → Love Story
  loveStory: DEFAULT_LOVE_STORY,
  // Couple Video section (YouTube link or video file) — edit in dashboard → Page Content → Couple Video
  coupleVideo: DEFAULT_COUPLE_VIDEO,
  // Prewedding Film section (video, titles, cover picture) — edit in dashboard → Page Content → Prewedding Film
  preweddingFilm: DEFAULT_PREWEDDING_FILM,
  // Gallery section + full gallery page (photos, texts) — edit in dashboard → Page Content → Gallery
  gallery: DEFAULT_GALLERY,
  colors: {
    primary: "#87AE73",
    secondary: "#F5F5DC",
  },
  // Wedding Playlist (Spotify or YouTube songs) — edit in dashboard → Page Content → Playlist
  playlist: DEFAULT_PLAYLIST,
  // Snap & Share section (texts, steps, tips, sharing) — edit in dashboard → Page Content → Snap & Share
  snapShare: { ...DEFAULT_SNAP_SHARE, hashtag: ["#JOYfinitelyTheOneForVESTER"] },
  // Accommodation & Travel section (chapters, places, photos) — edit in dashboard → Page Content → Accommodation
  accommodation: DEFAULT_ACCOMMODATION,
}
