"use client"

import { Users, Table, Mail, UserPlus, CheckCircle, XCircle, Crown, UserCheck, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { DashboardTab } from "@/components/dashboard-sidebar"

interface DashboardOverviewProps {
  stats: {
    guestGroups: number
    confirmedPax: number
    pendingRSVP: number
    joinRequests: number
    attending?: number
    notAttending?: number
    entourage?: number
    principalSponsors?: number
  }
  /** Lets stat cards jump straight to the related tab */
  onNavigate?: (tab: DashboardTab) => void
}

interface StatCardProps {
  icon: React.ReactNode
  value: number
  label: string
  iconBgColor: string
  iconColor: string
  onClick?: () => void
}

function StatCard({ icon, value, label, iconBgColor, iconColor, onClick }: StatCardProps) {
  const Comp = onClick ? "button" : "div"
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "group w-full text-left bg-white rounded-lg sm:rounded-xl border border-[#E5E7EB] shadow-sm transition-all duration-200",
        "px-2.5 py-2 sm:p-5 lg:p-6",
        onClick && "hover:shadow-md hover:border-[#D4B5A0] active:scale-[0.98] cursor-pointer",
      )}
    >
      <div className="flex items-center sm:items-start gap-2 sm:gap-4">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center rounded-md sm:rounded-lg",
            "h-7 w-7 sm:h-12 sm:w-12 [&_svg]:h-4 [&_svg]:w-4 sm:[&_svg]:h-6 sm:[&_svg]:w-6",
            iconBgColor,
          )}
        >
          <div className={iconColor}>{icon}</div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base sm:text-3xl font-bold leading-none text-[#111827] sm:order-2">{value}</p>
          <p className="mt-0.5 sm:mt-1 truncate text-[11px] sm:text-sm font-medium leading-tight text-[#6B7280]">
            {label}
          </p>
        </div>
      </div>
    </Comp>
  )
}

export function DashboardOverview({ stats, onNavigate }: DashboardOverviewProps) {
  const go = (tab: DashboardTab) => (onNavigate ? () => onNavigate(tab) : undefined)
  const attending = stats.attending || 0
  const notAttending = stats.notAttending || 0
  const responded = attending + notAttending
  const responseRate = stats.guestGroups > 0 ? Math.round((responded / stats.guestGroups) * 100) : 0

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <h1 className="text-lg sm:text-3xl font-bold text-[#111827]">Overview</h1>
        {onNavigate && (
          <p className="text-[11px] sm:text-sm text-[#9CA3AF]">Tap a card to open it</p>
        )}
      </div>

      {/* RSVP progress */}
      <button
        type="button"
        onClick={go("guests")}
        disabled={!onNavigate}
        className="block w-full text-left bg-white rounded-lg sm:rounded-xl px-3 py-2.5 sm:p-6 shadow-sm border border-[#E5E7EB] enabled:hover:border-[#D4B5A0] enabled:active:scale-[0.99] transition-all"
      >
        <div className="mb-2 sm:mb-3 flex items-center justify-between gap-2">
          <h2 className="text-xs sm:text-base font-semibold text-[#111827]">RSVP progress</h2>
          <span className="flex items-center gap-1 text-[11px] sm:text-sm text-[#6B7280]">
            <strong className="text-[#6B4423]">{responded}</strong>/{stats.guestGroups} · {responseRate}%
            {onNavigate && <ChevronRight className="h-3.5 w-3.5 text-[#D1D5DB]" />}
          </span>
        </div>
        <div className="flex h-2 sm:h-3 w-full overflow-hidden rounded-full bg-[#F3F4F6]" aria-hidden>
          {stats.guestGroups > 0 && (
            <>
              <div className="bg-[#16A34A]" style={{ width: `${(attending / stats.guestGroups) * 100}%` }} />
              <div className="bg-[#DC2626]" style={{ width: `${(notAttending / stats.guestGroups) * 100}%` }} />
            </>
          )}
        </div>
        <div className="mt-2 sm:mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[#6B7280]">
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#16A34A]" />Attending {attending}</span>
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#DC2626]" />Declined {notAttending}</span>
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#D1D5DB]" />Pending {stats.pendingRSVP}</span>
        </div>
      </button>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <StatCard
          icon={<Users />}
          value={stats.guestGroups}
          label="Guest Groups"
          iconBgColor="bg-[#D4B5A0]/20"
          iconColor="text-[#8B6F47]"
          onClick={go("guests")}
        />
        <StatCard
          icon={<Table />}
          value={stats.confirmedPax}
          label="Total Pax"
          iconBgColor="bg-[#86EFAC]/20"
          iconColor="text-[#16A34A]"
          onClick={go("guests")}
        />
        <StatCard
          icon={<CheckCircle />}
          value={attending}
          label="Attending"
          iconBgColor="bg-[#86EFAC]/20"
          iconColor="text-[#16A34A]"
          onClick={go("guests")}
        />
        <StatCard
          icon={<XCircle />}
          value={notAttending}
          label="Not Attending"
          iconBgColor="bg-[#FCA5A5]/20"
          iconColor="text-[#DC2626]"
          onClick={go("guests")}
        />
        <StatCard
          icon={<Mail />}
          value={stats.pendingRSVP}
          label="Pending RSVP"
          iconBgColor="bg-[#FED7AA]/20"
          iconColor="text-[#EA580C]"
          onClick={go("guests")}
        />
        <StatCard
          icon={<UserPlus />}
          value={stats.joinRequests}
          label="Join Requests"
          iconBgColor="bg-[#DDD6FE]/20"
          iconColor="text-[#7C3AED]"
          onClick={go("requests")}
        />
        <StatCard
          icon={<Crown />}
          value={stats.entourage || 0}
          label="Entourage"
          iconBgColor="bg-[#FDE68A]/20"
          iconColor="text-[#F59E0B]"
          onClick={go("entourage")}
        />
        <StatCard
          icon={<UserCheck />}
          value={stats.principalSponsors || 0}
          label="Sponsors"
          iconBgColor="bg-[#C7D2FE]/20"
          iconColor="text-[#6366F1]"
          onClick={go("entourage")}
        />
      </div>
    </div>
  )
}
