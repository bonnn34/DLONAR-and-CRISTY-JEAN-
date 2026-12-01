import { parseYouTube } from "@/lib/youtube"

/**
 * Wedding Playlist section — edit in dashboard → Page Content → Playlist.
 * Either a Spotify embed, or your own list of YouTube songs played on the page.
 */

export type PlaylistSource = "spotify" | "youtube"

export interface PlaylistSong {
  title: string
  artist: string
  /** Any YouTube link (watch, youtu.be, music.youtube.com, shorts) */
  url: string
  /** Optional note shown under the song, e.g. "Our first dance" */
  note: string
  hidden?: boolean
}

export interface PlaylistContent {
  source: PlaylistSource
  title: string
  playlistName: string
  subtitle: string
  /** Spotify playlist/album/track link (Spotify mode) */
  spotifyUrl: string
  /** Optional full YouTube playlist link for the "Open on YouTube" button (YouTube mode) */
  youtubePlaylistUrl: string
  songs: PlaylistSong[]
}

export const BLANK_SONG: PlaylistSong = { title: "", artist: "", url: "", note: "" }

export const DEFAULT_PLAYLIST: PlaylistContent = {
  source: "spotify",
  title: "A Playlist from our hearts",
  playlistName: "{groomNickname} and {brideNickname} Wedding",
  subtitle: "Songs that have been part of our journey together",
  spotifyUrl: "https://open.spotify.com/playlist/7ArRR3Wuvez1Yjbqge4pyF",
  youtubePlaylistUrl: "",
  // Add songs in the dashboard (YouTube mode)
  songs: [],
}

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback)
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)

/** Fills missing fields from the defaults (older saved content had no source/songs). */
export function normalizePlaylist(raw: unknown): PlaylistContent {
  const r = isObject(raw) ? raw : {}
  const songs = Array.isArray(r.songs)
    ? r.songs.filter(isObject).map((s) => ({
        title: str(s.title),
        artist: str(s.artist),
        url: str(s.url),
        note: str(s.note),
        hidden: s.hidden === true,
      }))
    : DEFAULT_PLAYLIST.songs
  return {
    source: r.source === "youtube" ? "youtube" : "spotify",
    title: str(r.title, DEFAULT_PLAYLIST.title),
    playlistName: str(r.playlistName, DEFAULT_PLAYLIST.playlistName),
    subtitle: str(r.subtitle, DEFAULT_PLAYLIST.subtitle),
    spotifyUrl: str(r.spotifyUrl, DEFAULT_PLAYLIST.spotifyUrl),
    youtubePlaylistUrl: str(r.youtubePlaylistUrl),
    songs,
  }
}

/** Spotify link → embed URI (spotify:playlist:id), or null when it isn't a Spotify link. */
export function spotifyUri(url: string): string | null {
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(playlist|album|track|episode|artist)\/([A-Za-z0-9]+)/)
  if (m) return `spotify:${m[1]}:${m[2]}`
  if (/^spotify:(playlist|album|track|episode|artist):[A-Za-z0-9]+$/.test(url.trim())) return url.trim()
  return null
}

/** Visible songs with a valid YouTube link, ready to play. */
export function playableSongs(songs: PlaylistSong[]) {
  return songs
    .filter((s) => !s.hidden)
    .map((s) => ({ ...s, video: parseYouTube(s.url) }))
    .filter((s): s is PlaylistSong & { video: { id: string; start: number } } => s.video !== null)
}

export const youTubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
