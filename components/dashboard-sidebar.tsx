"use client"

import { useEffect, useState } from "react"
import {
  Grid2X2,
  X,
  Users,
  MessageSquare,
  Crown,
  LayoutDashboard,
  RefreshCw,
  ExternalLink,
  UserPlus,
  Heart,
  LayoutList,
  Camera,
  FileText,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSiteConfig } from "@/hooks/use-site-config"

export type DashboardTab = "dashboard" | "guests" | "requests" | "messages" | "entourage" | "proposals" | "photos" | "content" | "sections"

interface DashboardSidebarProps {
  activeTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
  guestRequestCount: number
  messageCount: number
}

export function getDashboardNavItems(guestRequestCount: number, messageCount: number) {
  return [
    { id: "dashboard" as const, label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard, badge: null as number | null },
    { id: "guests" as const, label: "Guest List", shortLabel: "Guests", icon: Users, badge: null as number | null },
    { id: "requests" as const, label: "Join Requests", shortLabel: "Requests", icon: UserPlus, badge: guestRequestCount as number | null },
    { id: "messages" as const, label: "Guest Messages", shortLabel: "Messages", icon: MessageSquare, badge: messageCount as number | null },
    { id: "entourage" as const, label: "Entourage & Sponsors", shortLabel: "Entourage", icon: Crown, badge: null as number | null },
    { id: "proposals" as const, label: "Proposal Invites", shortLabel: "Proposals", icon: Heart, badge: null as number | null },
    { id: "photos" as const, label: "Guest Photos", shortLabel: "Photos", icon: Camera, badge: null as number | null },
    { id: "content" as const, label: "Page Content", shortLabel: "Content", icon: FileText, badge: null as number | null },
    { id: "sections" as const, label: "Page Sections", shortLabel: "Sections", icon: LayoutList, badge: null as number | null },
  ]
}

/** Tabs always visible in the phone bar; everything is in the “More” sheet (2 columns). */
const PRIMARY_TABS: DashboardTab[] = ["dashboard", "guests", "messages", "content"]

/** Bottom bar on phones/tablets in place of the sidebar: 4 main tabs + More (all sections, 2 columns). */
export function DashboardMobileNav({
  activeTab,
  onTabChange,
  guestRequestCount,
  messageCount,
}: DashboardSidebarProps) {
  const navItems = getDashboardNavItems(guestRequestCount, messageCount)
  const primary = navItems.filter((i) => PRIMARY_TABS.includes(i.id))
  const [sheetOpen, setSheetOpen] = useState(false)
  const activeInMore = !PRIMARY_TABS.includes(activeTab)
  const otherBadges = navItems.filter((i) => !PRIMARY_TABS.includes(i.id)).reduce((n, i) => n + (i.badge ?? 0), 0)

  // Escape closes the sheet; the page doesn't scroll behind it
  useEffect(() => {
    if (!sheetOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
    }
  }, [sheetOpen])

  const choose = (id: DashboardTab) => {
    setSheetOpen(false)
    onTabChange(id)
  }

  const tabButton = (label: string, Icon: typeof Users, isActive: boolean, badge: number, onClick: () => void, key: string) => (
    <button
      key={key}
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={cn(
        "relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-1 px-0.5 pt-1.5 pb-1 text-[10.5px] font-medium transition-colors",
        isActive ? "text-[#6B4423]" : "text-[#9CA3AF] active:text-[#6B4423]",
      )}
    >
      {isActive && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#A67C52]" />}
      <span className="relative">
        <Icon className={cn("h-5 w-5", isActive && "text-[#A67C52]")} />
        {badge > 0 && (
          <span className="absolute -top-1.5 -right-2.5 min-w-[16px] rounded-full bg-[#A67C52] px-1 text-center text-[9px] leading-4 font-bold text-white">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      <span className="max-w-full truncate leading-tight">{label}</span>
    </button>
  )

  return (
    <>
      <div
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E7EB] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        role="tablist"
        aria-label="Dashboard sections"
      >
        <div className="mx-auto flex max-w-xl">
          {primary.map((item) => tabButton(item.shortLabel, item.icon, activeTab === item.id, item.badge ?? 0, () => choose(item.id), item.id))}
          {tabButton("More", Grid2X2, activeInMore || sheetOpen, otherBadges, () => setSheetOpen(true), "more")}
        </div>
      </div>

      {/* All sections, 2 columns */}
      {sheetOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="All dashboard sections">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-black/35" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white shadow-2xl" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#E5E7EB]" />
            <div className="flex items-center justify-between px-4 pb-2 pt-3">
              <p className="text-sm font-bold text-[#111827]">All sections</p>
              <button type="button" onClick={() => setSheetOpen(false)} className="rounded-full p-1.5 text-[#6B7280] hover:bg-gray-100" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid max-h-[65dvh] grid-cols-2 gap-2 overflow-y-auto px-4 pb-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => choose(item.id)}
                    className={cn(
                      "flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors",
                      isActive ? "border-[#A67C52] bg-[#FFF8F0] text-[#6B4423]" : "border-[#E5E7EB] bg-white text-[#374151] active:bg-[#FFF8F0]",
                    )}
                  >
                    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", isActive ? "bg-[#A67C52] text-white" : "bg-[#F3F4F6] text-[#6B7280]")}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] font-semibold leading-tight">{item.label}</span>
                    {item.badge !== null && item.badge > 0 && (
                      <span className="shrink-0 rounded-full bg-[#A67C52] px-1.5 text-[10px] font-bold leading-4 text-white">{item.badge > 99 ? "99+" : item.badge}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export function DashboardSidebar({
  activeTab,
  onTabChange,
  guestRequestCount,
  messageCount,
}: DashboardSidebarProps) {
  const siteConfig = useSiteConfig()
  const navItems = getDashboardNavItems(guestRequestCount, messageCount)

  return (
    <div className="hidden lg:flex w-64 shrink-0 bg-white border-r border-[#E5E7EB] h-screen sticky top-0 flex-col">
      {/* Logo/Header */}
      <div className="p-6 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-[#A67C52] rounded-lg flex items-center justify-center">
            <span className="text-white font-serif text-lg">♥</span>
          </div>
          <span className="font-serif text-lg font-bold text-[#6B4423]">Wedding Invitation</span>
        </div>
        <p className="text-xs text-[#6B7280] uppercase tracking-wide">Dashboard Panel</p>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative",
                isActive
                  ? "bg-[#FFF8F0] text-[#6B4423] shadow-sm"
                  : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#6B4423]"
              )}
            >
              <Icon className={cn("h-5 w-5 transition-colors", isActive ? "text-[#A67C52]" : "text-[#9CA3AF] group-hover:text-[#A67C52]")} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge !== null && item.badge > 0 && (
                <span className={cn(
                  "px-2 py-0.5 text-xs font-bold rounded-full min-w-[20px] text-center",
                  item.id === "requests" ? "bg-[#EDE9FE] text-[#6B21A8]" : "bg-[#FEF3C7] text-[#92400E]"
                )}>
                  {item.badge > 99 ? "99+" : item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Spreadsheet link */}
      {siteConfig.spreadsheetUrl && (
      <div className="p-4 border-t border-[#E5E7EB]">
        <a
          href={siteConfig.spreadsheetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-[#6B7280] hover:text-[#6B4423] hover:bg-[#F9FAFB] border border-[#E5E7EB] transition-all duration-200 justify-start"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Open Spreadsheet</span>
          <ExternalLink className="h-3 w-3 ml-auto" />
        </a>
      </div>
      )}
    </div>
  )
}

