"use client"

import { useState } from "react"
import { MessageSquare, Search, RefreshCw, X } from "lucide-react"
import { type Message } from "@/app/api/messages/route"

interface GuestMessagesProps {
  messages: Message[]
  onRefresh: () => Promise<void>
  isLoading?: boolean
}

const LONG_MESSAGE = 140

function formatTimestamp(timestamp: string) {
  if (!timestamp) return ""
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return timestamp
  const now = new Date()
  const sameYear = date.getFullYear() === now.getFullYear()
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  })
}

function MessageCard({ msg }: { msg: Message }) {
  const [expanded, setExpanded] = useState(false)
  const text = msg.message || ""
  const isLong = text.length > LONG_MESSAGE || text.split("\n").length > 3
  const initial = msg.name ? msg.name.trim().charAt(0).toUpperCase() : "?"

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 shadow-sm sm:p-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-motif-deep text-xs font-semibold text-white sm:h-8 sm:w-8">
          {initial}
        </div>
        <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-[#111827]">{msg.name || "Anonymous"}</h3>
          {msg.timestamp && (
            <time className="shrink-0 text-[10px] text-[#9CA3AF] sm:text-xs">{formatTimestamp(msg.timestamp)}</time>
          )}
        </div>
      </div>

      <p
        className={`mt-1.5 whitespace-pre-wrap break-words pl-[2.375rem] text-xs leading-relaxed text-[#6B4423] sm:pl-[2.625rem] sm:text-sm ${
          !expanded && isLong ? "line-clamp-3" : ""
        }`}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 pl-[2.375rem] text-[11px] font-semibold text-[#A67C52] sm:pl-[2.625rem]"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  )
}

export function GuestMessages({ messages, onRefresh, isLoading = false }: GuestMessagesProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    setError(null)
    try {
      await onRefresh()
    } catch {
      setError("Couldn't load messages. Please try again.")
    } finally {
      setIsRefreshing(false)
    }
  }

  const query = searchQuery.trim().toLowerCase()
  const filteredMessages = query
    ? messages.filter(
        (msg) => (msg.name || "").toLowerCase().includes(query) || (msg.message || "").toLowerCase().includes(query),
      )
    : messages

  const uniqueSenders = new Set(messages.map((m) => (m.name || "").trim().toLowerCase()).filter(Boolean)).size
  const busy = isLoading || isRefreshing

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#111827] sm:text-2xl">Messages</h2>
        <button
          onClick={handleRefresh}
          disabled={busy}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:bg-gray-50 disabled:opacity-50 sm:h-9 sm:w-9"
          title="Refresh messages"
          aria-label="Refresh messages"
        >
          <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Stats strip */}
      {messages.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[11px] text-[#6B7280] sm:text-sm">
          <span>
            <strong className="text-sm text-[#8B6F47] sm:text-base">{messages.length}</strong>{" "}
            {messages.length === 1 ? "message" : "messages"}
          </span>
          <span className="h-4 w-px bg-[#E5E7EB]" aria-hidden />
          <span>
            <strong className="text-sm text-[#8B6F47] sm:text-base">{uniqueSenders}</strong>{" "}
            {uniqueSenders === 1 ? "guest" : "guests"}
          </span>
          <span className="h-4 w-px bg-[#E5E7EB]" aria-hidden />
          <span>
            <strong className="text-sm text-[#8B6F47] sm:text-base">
              {messages.filter((m) => (m.message || "").length > LONG_MESSAGE).length}
            </strong>{" "}
            long
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:text-sm" role="alert">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name or message..."
          className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-9 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-[#A67C52]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#9CA3AF] hover:text-[#6B7280]"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {query && (
        <p className="-mt-1 text-[11px] text-[#6B7280] sm:text-sm">
          {filteredMessages.length} of {messages.length} match &ldquo;{searchQuery.trim()}&rdquo;
        </p>
      )}

      {/* List */}
      {busy && messages.length === 0 ? (
        <div className="space-y-2" aria-label="Loading messages">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-lg border border-[#E5E7EB] bg-white px-3 py-3">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-full bg-[#F3F4F6]" />
                <div className="h-3 w-28 rounded bg-[#F3F4F6]" />
              </div>
              <div className="mt-2 ml-[2.375rem] h-3 w-3/4 rounded bg-[#F3F4F6]" />
            </div>
          ))}
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-10 text-center">
          <MessageSquare className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
          <p className="text-sm font-semibold text-[#111827]">{query ? "No matches" : "No messages yet"}</p>
          <p className="mt-1 text-xs text-[#6B7280]">
            {query ? "Try a different name or word." : "Messages guests leave on your website will show up here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:gap-3 lg:grid-cols-2">
          {filteredMessages.map((msg, index) => (
            <MessageCard key={`${msg.timestamp}-${msg.name}-${index}`} msg={msg} />
          ))}
        </div>
      )}
    </div>
  )
}
