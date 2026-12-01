"use client"

import { useEffect, useRef, useState, type ComponentType } from "react"
import {
  Check,
  Facebook,
  Instagram,
  Link2,
  Mail,
  MessageCircle,
  MessageSquare,
  Music2,
  Phone,
  Send,
  Share2,
  Twitter,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

type ShareKind = "open" | "scheme" | "copyThenOpen" | "copy" | "native"

interface ShareApp {
  id: string
  label: string
  Icon: ComponentType<{ className?: string }>
  color: string
  /** How to hand the message to the app */
  build: (ctx: { message: string; url: string; subject: string; mobile: boolean; ios: boolean }) => {
    kind: ShareKind
    href?: string
    copyText?: string
    hint?: string
  }
}

const enc = encodeURIComponent

const APPS: ShareApp[] = [
  {
    id: "messenger",
    label: "Messenger",
    Icon: MessageCircle,
    color: "bg-gradient-to-br from-[#00B2FF] to-[#A033FF]",
    // Messenger only accepts a link, so the full message is copied for pasting
    build: ({ url, message, mobile }) =>
      mobile
        ? { kind: "scheme", href: `fb-messenger://share/?link=${enc(url)}`, copyText: message, hint: "Message copied — paste it in the chat." }
        : { kind: "copyThenOpen", href: "https://www.messenger.com/", copyText: message, hint: "Message copied — paste it in Messenger." },
  },
  {
    id: "viber",
    label: "Viber",
    Icon: Phone,
    color: "bg-[#7360F2]",
    build: ({ message }) => ({ kind: "scheme", href: `viber://forward?text=${enc(message)}` }),
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    Icon: MessageCircle,
    color: "bg-[#25D366]",
    build: ({ message }) => ({ kind: "open", href: `https://wa.me/?text=${enc(message)}` }),
  },
  {
    id: "telegram",
    label: "Telegram",
    Icon: Send,
    color: "bg-[#229ED9]",
    build: ({ message, url }) => ({
      kind: "open",
      href: `https://t.me/share/url?url=${enc(url)}&text=${enc(message.replace(url, "").trim())}`,
    }),
  },
  {
    id: "instagram",
    label: "Instagram",
    Icon: Instagram,
    color: "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
    build: ({ message }) => ({
      kind: "copyThenOpen",
      href: "https://www.instagram.com/direct/inbox/",
      copyText: message,
      hint: "Message copied — paste it in an Instagram DM.",
    }),
  },
  {
    id: "tiktok",
    label: "TikTok",
    Icon: Music2,
    color: "bg-[#111111]",
    build: ({ message }) => ({
      kind: "copyThenOpen",
      href: "https://www.tiktok.com/messages",
      copyText: message,
      hint: "Message copied — paste it in a TikTok message.",
    }),
  },
  {
    id: "x",
    label: "X",
    Icon: Twitter,
    color: "bg-black",
    build: ({ message }) => ({ kind: "open", href: `https://x.com/messages/compose?text=${enc(message)}` }),
  },
  {
    id: "facebook",
    label: "Facebook",
    Icon: Facebook,
    color: "bg-[#1877F2]",
    build: ({ url, message }) => ({
      kind: "open",
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
      copyText: message,
      hint: "Message copied — paste it with the link.",
    }),
  },
  {
    id: "email",
    label: "Email",
    Icon: Mail,
    color: "bg-[#EA4335]",
    build: ({ message, subject }) => ({ kind: "scheme", href: `mailto:?subject=${enc(subject)}&body=${enc(message)}` }),
  },
  {
    id: "sms",
    label: "Text",
    Icon: MessageSquare,
    color: "bg-[#34C759]",
    // iOS uses "sms:&body=", Android and others "sms:?body="
    build: ({ message, ios }) => ({ kind: "scheme", href: `sms:${ios ? "&" : "?"}body=${enc(message)}` }),
  },
  {
    id: "link",
    label: "Copy link",
    Icon: Link2,
    color: "bg-[#8B6F47]",
    build: ({ url }) => ({ kind: "copy", copyText: url, hint: "Proposal link copied." }),
  },
  {
    id: "more",
    label: "More",
    Icon: Share2,
    color: "bg-[#6B7280]",
    build: () => ({ kind: "native" }),
  },
]

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Share button + app picker. Place inside a `relative` container (the modal footer). */
export function InviteShareMenu({ message, url, subject }: { message: string; url: string; subject: string }) {
  const [open, setOpen] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [doneId, setDoneId] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    return () => document.removeEventListener("pointerdown", onPointer)
  }, [open])

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function"
  const apps = APPS.filter((a) => a.id !== "more" || canNativeShare)

  const run = async (app: ShareApp) => {
    const ua = navigator.userAgent
    const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1)
    const mobile = ios || /Android|Mobi/i.test(ua)
    const action = app.build({ message, url, subject, mobile, ios })

    if (action.kind === "native") {
      await navigator.share({ title: subject, text: message }).catch(() => {})
      return
    }

    let copied = false
    if (action.copyText) copied = await copyText(action.copyText)

    if (action.kind === "open" && action.href) window.open(action.href, "_blank", "noopener,noreferrer")
    else if (action.kind === "copyThenOpen" && action.href) window.open(action.href, "_blank", "noopener,noreferrer")
    else if (action.kind === "scheme" && action.href) window.location.href = action.href

    setDoneId(app.id)
    setTimeout(() => setDoneId((d) => (d === app.id ? null : d)), 2000)
    setHint(action.copyText && !copied ? "Couldn't copy automatically — use the Copy button." : (action.hint ?? null))
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setOpen((o) => !o)
          setHint(null)
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-4 text-xs font-semibold transition-colors sm:text-sm",
          open ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-gray-50",
        )}
      >
        <Send className="h-3.5 w-3.5 shrink-0" /> Share
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Share invite"
          className="absolute inset-x-2 bottom-full z-20 mb-2 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-150 sm:inset-x-3"
        >
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-[#4B5563]">Send via</p>
            <button type="button" onClick={() => setOpen(false)} className="rounded p-0.5 text-[#9CA3AF] hover:text-[#6B7280]" aria-label="Close share menu">
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="grid grid-cols-4 gap-x-1 gap-y-2.5">
            {apps.map((app) => (
              <li key={app.id}>
                <button
                  type="button"
                  onClick={() => run(app)}
                  className="group flex w-full flex-col items-center gap-1 rounded-lg py-1 hover:bg-[#F9FAFB]"
                >
                  <span className={cn("flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm transition-transform group-active:scale-90", app.color)}>
                    {doneId === app.id ? <Check className="h-4 w-4" /> : <app.Icon className="h-4 w-4" />}
                  </span>
                  <span className="w-full truncate text-center text-[10px] font-medium text-[#4B5563]">{app.label}</span>
                </button>
              </li>
            ))}
          </ul>
          {hint && <p className="mt-2 rounded-md bg-[#FFF8F0] px-2 py-1.5 text-center text-[11px] text-[#6B4423]">{hint}</p>}
        </div>
      )}
    </>
  )
}
