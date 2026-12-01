"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { Feather, Loader2, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useSiteConfig } from "@/hooks/use-site-config"
import MessageWallDisplay from "./message-wall-display"
import { MessageSentModal } from "./message-sent-modal"
import {
  CardText,
  CardTitle,
  ContentCard,
  PrimaryButton,
  SectionHeader,
  aboveTheBeyond,
  cinzel,
  ct,
  palette,
  theSeasons,
} from "@/components/sections/snap-share-ui"

interface Message {
  timestamp: string
  name: string
  message: string
}

const MAX_LENGTH = 500

const fieldClass =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 shadow-sm outline-none transition placeholder:italic placeholder:text-[#9CA3AF] focus:ring-2"
const fieldStyle = {
  color: palette.body,
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 20%, transparent)",
  ["--tw-ring-color" as string]: "color-mix(in srgb, var(--color-welcome-green) 25%, transparent)",
}

function MessageForm({ onSent }: { onSent: (name: string, message: string) => void }) {
  const siteConfig = useSiteConfig()
  const { brideNickname, groomNickname } = siteConfig.couple
  const coupleDisplayName = `${groomNickname} & ${brideNickname}`
  const { toast } = useToast()

  const [name, setName] = useState("")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const remaining = MAX_LENGTH - message.length
  const canSend = !isSubmitting && name.trim() && message.trim()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSend) return
    setIsSubmitting(true)
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), message: message.trim() }),
      })
      if (!res.ok) throw new Error("Failed to send message")
      onSent(name.trim(), message.trim())
      setMessage("")
    } catch {
      toast({
        title: "Unable to send message",
        description: "Please try again in a moment.",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ContentCard className="w-full">
      <CardTitle>
        <span className="inline-flex items-center gap-2">
          <Feather className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: palette.accent }} /> Write a Love Note
        </span>
      </CardTitle>
      <CardText className="-mt-1">A wish, a prayer, or a little advice for {coupleDisplayName}.</CardText>

      <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-3 sm:gap-4">
        <label className="block">
          <span className={`${cinzel.className} ${ct.label} mb-1.5 block uppercase tracking-[0.14em]`} style={{ color: palette.label }}>
            Your name
          </span>
          <input
            name="name"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tita Maria"
            autoComplete="name"
            className={`${fieldClass} ${ct.body}`}
            style={fieldStyle}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center justify-between gap-2">
            <span className={`${cinzel.className} ${ct.label} uppercase tracking-[0.14em]`} style={{ color: palette.label }}>
              Your message
            </span>
            <span className={`${ct.label} tabular-nums ${remaining < 50 ? "text-red-500" : ""}`} style={remaining < 50 ? undefined : { color: palette.label, opacity: 0.7 }}>
              {remaining}
            </span>
          </span>
          <textarea
            name="message"
            required
            maxLength={MAX_LENGTH}
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX_LENGTH))}
            placeholder={`Dear ${coupleDisplayName}…`}
            rows={5}
            className={`${fieldClass} ${ct.body} min-h-[120px] resize-none leading-relaxed`}
            style={fieldStyle}
          />
        </label>

        <PrimaryButton type="submit" disabled={!canSend} className="w-full">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {isSubmitting ? "Sending…" : "Send Love Note"}
        </PrimaryButton>
      </form>
    </ContentCard>
  )
}

export function Messages() {
  const siteConfig = useSiteConfig()
  const { brideNickname, groomNickname } = siteConfig.couple
  const coupleDisplayName = `${groomNickname} & ${brideNickname}`

  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState<{ name: string; message: string } | null>(null)

  const fetchMessages = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/messages", { cache: "no-store" })
      const data = await res.json()
      // newest first
      setMessages(Array.isArray(data) ? data.filter((m: Message) => m.name || m.message).reverse() : [])
    } catch (error) {
      console.error("Failed to fetch messages:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  const closeModal = useCallback(() => setSent(null), [])

  return (
    <section
      id="messages"
      // overflow-x: clip — a note flung off to the right must never widen the page (that shifts the fixed navbar)
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative z-10 overflow-x-clip bg-transparent pt-8 pb-8 sm:pt-10 sm:pb-10 md:pt-12 md:pb-12 lg:pt-14 lg:pb-14`}
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
        <SectionHeader
          main="Love Notes and Prayers"
          script="Share your love with us"
          intro={<>Share a short note, wish, or prayer for {coupleDisplayName}. Every message becomes part of our story.</>}
        />

        <div className="mt-6 grid grid-cols-1 items-start gap-8 sm:mt-8 md:mt-10 lg:grid-cols-2 lg:gap-10">
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <MessageForm
              onSent={(name, message) => {
                setSent({ name, message })
                fetchMessages()
              }}
            />
          </div>

          <div id="love-notes" className="scroll-mt-24">
            <div className="mb-4 text-center sm:mb-5">
              <h3 className={`${cinzel.className} ${ct.cardTitle} font-semibold uppercase tracking-[0.12em] text-white`}>
                Notes from Loved Ones
              </h3>
              <p className={`font-goudy-italic ${ct.body} mt-1 text-white/85`}>
                {messages.length > 0
                  ? `${messages.length} note${messages.length > 1 ? "s" : ""} of love — newest first`
                  : "Warm words from family and friends"}
              </p>
            </div>
            <MessageWallDisplay messages={messages} loading={loading} />
          </div>
        </div>
      </div>

      <MessageSentModal open={!!sent} name={sent?.name ?? ""} onClose={closeModal} />
    </section>
  )
}
