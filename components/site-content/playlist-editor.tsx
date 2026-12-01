"use client"

import { useState } from "react"
import { AlertCircle, ArrowDown, ArrowUp, ChevronDown, ListMusic, Music2, Plus, Trash2, Type, Youtube } from "lucide-react"
import { cn } from "@/lib/utils"
import { EyeToggle, type Json } from "@/components/site-content/fields"
import { Panel } from "@/components/site-content/details-editor"
import { parseYouTube } from "@/lib/youtube"
import {
  BLANK_SONG,
  normalizePlaylist,
  spotifyUri,
  youTubeThumb,
  type PlaylistContent,
  type PlaylistSong,
  type PlaylistSource,
} from "@/lib/playlist-content"

/** Playlist tab: choose Spotify or a list of YouTube songs, and edit the texts. */

const inputClass =
  "block w-full min-w-0 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#A67C52]"
const labelClass = "mb-0.5 block text-[11px] font-semibold text-[#4B5563]"
const iconBtn = "flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#6B4423] disabled:opacity-30"

function Text({ label, value, onChange, placeholder, error }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input className={cn(inputClass, error && "border-amber-400")} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {error && (
        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-amber-600">
          <AlertCircle className="h-3 w-3" /> {error}
        </span>
      )}
    </label>
  )
}

const SOURCES: { id: PlaylistSource; label: string; hint: string; icon: typeof Music2 }[] = [
  { id: "spotify", label: "Spotify", hint: "One embedded Spotify playlist", icon: Music2 },
  { id: "youtube", label: "YouTube songs", hint: "Your own list, played on the page", icon: Youtube },
]

function SongCard({
  song,
  index,
  count,
  open,
  onOpen,
  onChange,
  onMove,
  onRemove,
}: {
  song: PlaylistSong
  index: number
  count: number
  open: boolean
  onOpen: () => void
  onChange: (s: PlaylistSong) => void
  onMove: (d: number) => void
  onRemove: () => void
}) {
  const set = (patch: Partial<PlaylistSong>) => onChange({ ...song, ...patch })
  const video = parseYouTube(song.url)
  const badLink = song.url.trim() !== "" && !video
  return (
    <div className={cn("rounded-lg border bg-white", song.hidden ? "border-dashed border-[#D1D5DB] opacity-60" : badLink ? "border-amber-300" : "border-[#E5E7EB]")}>
      <div className="flex items-center gap-2 px-2 py-1.5">
        <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="w-4 shrink-0 text-center text-[11px] font-semibold text-[#9CA3AF]">{index + 1}</span>
          <span className="flex h-9 w-14 shrink-0 items-center justify-center overflow-hidden rounded bg-[#F3F4F6]">
            {video ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={youTubeThumb(video.id)} alt="" className="h-full w-full object-cover" />
            ) : (
              <Youtube className="h-4 w-4 text-[#9CA3AF]" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-[#374151]">{song.title || "Untitled song"}</span>
            <span className={cn("block truncate text-[11px]", badLink || !song.url ? "text-amber-600" : "text-[#9CA3AF]")}>
              {song.hidden ? "Hidden" : badLink ? "Not a YouTube link" : !song.url ? "No link yet" : song.artist || "No artist"}
            </span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform", open && "rotate-180")} />
        </button>
        <EyeToggle visible={!song.hidden} onToggle={() => set({ hidden: !song.hidden })} />
        <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
        <button type="button" className={iconBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
        <button type="button" className={cn(iconBtn, "hover:text-red-600")} onClick={onRemove} aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
      {open && (
        <div className="grid gap-2.5 border-t border-[#F3F4F6] p-2.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Text
              label="YouTube link"
              value={song.url}
              onChange={(v) => set({ url: v })}
              placeholder="https://www.youtube.com/watch?v=… or https://youtu.be/…"
              error={badLink ? "Paste a YouTube video link (watch, youtu.be, music.youtube.com or shorts)" : undefined}
            />
          </div>
          <Text label="Song title" value={song.title} onChange={(v) => set({ title: v })} placeholder="e.g. Perfect" />
          <Text label="Artist" value={song.artist} onChange={(v) => set({ artist: v })} placeholder="e.g. Ed Sheeran" />
          <div className="sm:col-span-2">
            <Text label="Note (optional)" value={song.note} onChange={(v) => set({ note: v })} placeholder="e.g. Our first dance" />
          </div>
        </div>
      )}
    </div>
  )
}

export function PlaylistEditor({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const p = normalizePlaylist(value)
  const [open, setOpen] = useState<number | null>(null)
  const save = (patch: Partial<PlaylistContent>) => onChange({ ...p, ...patch } as unknown as Json)
  const setSongs = (songs: PlaylistSong[]) => save({ songs })
  const badSpotify = p.spotifyUrl.trim() !== "" && !spotifyUri(p.spotifyUrl)
  const shown = p.songs.filter((s) => !s.hidden && parseYouTube(s.url)).length

  return (
    <div className="space-y-2">
      {/* Source picker */}
      <div className="grid gap-2 sm:grid-cols-2">
        {SOURCES.map(({ id, label, hint, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => save({ source: id })}
            className={cn(
              "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
              p.source === id ? "border-[#A67C52] bg-[#FFF8F0] ring-1 ring-[#A67C52]" : "border-[#E5E7EB] bg-white hover:bg-[#FFFCF8]",
            )}
          >
            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", p.source === id ? "bg-[#A67C52] text-white" : "bg-[#F3F4F6] text-[#6B7280]")}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[#374151]">{label}</span>
              <span className="block text-[11px] text-[#9CA3AF]">{hint}</span>
            </span>
          </button>
        ))}
      </div>

      <Panel icon={Type} title="Header" info="playlist" defaultOpen>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Text label="Title" value={p.title} onChange={(v) => save({ title: v })} placeholder="A Playlist from our hearts" />
          <Text label="Playlist name (script line)" value={p.playlistName} onChange={(v) => save({ playlistName: v })} />
          <div className="sm:col-span-2">
            <Text label="Subtitle" value={p.subtitle} onChange={(v) => save({ subtitle: v })} />
          </div>
        </div>
      </Panel>

      {p.source === "spotify" ? (
        <Panel icon={Music2} title="Spotify playlist" info="playlist" defaultOpen>
          <Text
            label="Spotify link"
            value={p.spotifyUrl}
            onChange={(v) => save({ spotifyUrl: v })}
            placeholder="https://open.spotify.com/playlist/…"
            error={badSpotify ? "Paste a Spotify playlist, album or track link (Share → Copy link)" : undefined}
          />
        </Panel>
      ) : (
        <Panel icon={ListMusic} title={`Songs (${shown} shown)`} info="playlist.songs" hint="YouTube links" defaultOpen>
          <div className="space-y-1.5">
            {p.songs.length === 0 && <p className="py-3 text-center text-xs text-[#9CA3AF]">No songs yet — add your first one below.</p>}
            {p.songs.map((s, i) => (
              <SongCard
                key={i}
                song={s}
                index={i}
                count={p.songs.length}
                open={open === i}
                onOpen={() => setOpen(open === i ? null : i)}
                onChange={(ns) => setSongs(p.songs.map((x, j) => (j === i ? ns : x)))}
                onMove={(d) => {
                  const next = [...p.songs]
                  ;[next[i], next[i + d]] = [next[i + d], next[i]]
                  setSongs(next)
                  setOpen(i + d)
                }}
                onRemove={() => window.confirm(`Delete “${s.title || "this song"}”?`) && setSongs(p.songs.filter((_, j) => j !== i))}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setSongs([...p.songs, { ...BLANK_SONG }])
              setOpen(p.songs.length)
            }}
            className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#A67C52] hover:border-[#A67C52] hover:bg-[#FFF8F0]"
          >
            <Plus className="h-3.5 w-3.5" /> Add song
          </button>
          <div className="mt-3 border-t border-[#F3E8DC] pt-3">
            <Text
              label="Full YouTube playlist link (optional)"
              value={p.youtubePlaylistUrl}
              onChange={(v) => save({ youtubePlaylistUrl: v })}
              placeholder="https://www.youtube.com/playlist?list=…"
            />
            <p className="mt-0.5 text-[11px] text-[#9CA3AF]">Shows an “Open on YouTube” button under the songs.</p>
          </div>
        </Panel>
      )}
    </div>
  )
}
