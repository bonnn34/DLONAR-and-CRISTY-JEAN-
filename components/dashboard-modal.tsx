"use client"

import { useEffect, useId, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { X, Trash2, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  icon?: ReactNode
  children: ReactNode
  /** Action buttons, pinned to the bottom so they're always reachable */
  footer?: ReactNode
  size?: "md" | "lg"
  /** Shows a saving overlay and blocks closing */
  busy?: boolean
  busyLabel?: string
  /** Override the footer layout (default: 2 equal buttons on phones) */
  footerClassName?: string
}

/**
 * Shared dashboard modal.
 * - Phones: bottom sheet with pinned header/footer; only the body scrolls (vertically).
 * - Never scrolls sideways: body clips x-overflow and form fields are allowed to shrink.
 * - Locks page scroll behind it, closes on Esc / backdrop tap (unless busy).
 */
export function DashboardModal({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  size = "md",
  busy = false,
  busyLabel = "Saving...",
  footerClassName,
}: DashboardModalProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = "hidden"
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      window.removeEventListener("keydown", onKey)
    }
  }, [open, busy, onClose])

  if (!open || typeof document === "undefined") return null

  return createPortal(
    // dashboard-root/content keep the dashboard's mobile type scale + 16px inputs inside the portal
    <div className="dashboard-root dashboard-content fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4">
      <div
        className="absolute inset-0 bg-black/50 animate-in fade-in duration-200"
        onClick={busy ? undefined : onClose}
        aria-hidden
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl",
          "max-h-[min(88dvh,44rem)] animate-in zoom-in-95 fade-in duration-200",
          size === "lg" ? "max-w-[26rem] sm:max-w-2xl" : "max-w-[26rem]",
        )}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center gap-2.5 border-b border-[#F3F4F6] px-4 py-3 sm:gap-3 sm:px-5">
          {icon && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF8F0] text-[#A67C52] [&_svg]:h-4 [&_svg]:w-4">
              {icon}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate text-[15px] font-bold leading-tight text-[#111827] sm:text-base">
              {title}
            </h2>
            {description && <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#6B7280] sm:text-xs">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="-mr-1 shrink-0 rounded-lg p-1.5 text-[#9CA3AF] hover:bg-[#F9FAFB] hover:text-[#6B7280] disabled:opacity-40"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body — vertical scroll only */}
        <div
          className={cn(
            "dashboard-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3 sm:px-5 sm:py-4",
            // fields must be able to shrink below their intrinsic width, or they push the sheet sideways
            "[&_input]:min-w-0 [&_input]:max-w-full [&_select]:min-w-0 [&_select]:max-w-full [&_textarea]:min-w-0 [&_textarea]:max-w-full",
          )}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className={cn(
              "grid shrink-0 grid-cols-2 gap-2 border-t border-[#F3F4F6] bg-[#F9FAFB] px-4 pt-2.5 sm:flex sm:justify-end sm:px-5 sm:py-3",
              footerClassName,
            )}
            style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
          >
            {footer}
          </div>
        )}

        {/* Saving overlay */}
        {busy && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/85">
            <div className="text-center">
              <div className="mx-auto mb-3 h-12 w-12 animate-spin rounded-full border-4 border-[#E5E7EB] border-t-[#8B6F47]" />
              <p className="text-sm font-semibold text-[#6B4423]">{busyLabel}</p>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

/** Consistent field styles for dashboard forms */
export const fieldLabelClass = "mb-1 block text-[11px] font-semibold text-[#4B5563] sm:text-xs"
export const fieldInputClass =
  "box-border block h-10 w-full min-w-0 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-transparent focus:ring-2 focus:ring-[#A67C52] focus:outline-none"
export const modalCancelClass =
  "h-10 rounded-lg border border-[#E5E7EB] bg-white px-5 text-sm font-medium text-[#6B7280] hover:bg-gray-50 disabled:opacity-50"
export const modalPrimaryClass =
  "h-10 rounded-lg bg-gradient-to-r from-[#8B6F47] to-[#6B5335] px-6 text-sm font-semibold text-white shadow-sm hover:from-[#6B5335] hover:to-[#8B6F47] disabled:opacity-50"
export const modalDangerClass =
  "h-10 rounded-lg bg-red-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"

/** Small "are you sure?" dialog for deletes */
export function ConfirmDeleteModal({
  open,
  onCancel,
  onConfirm,
  title,
  itemName,
  detail,
  chips,
  warning,
  confirmLabel = "Delete",
  footnote = "This will be permanently deleted from our database and can't be undone.",
  busy = false,
}: {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
  title: string
  itemName: string
  detail?: string
  /** Small tags shown under the name (status, pax, table...) */
  chips?: ReactNode
  /** Extra consequence, e.g. "2 companions will also be removed" */
  warning?: string
  confirmLabel?: string
  /** Last line of the warning box; pass null to hide it */
  footnote?: string | null
  busy?: boolean
}) {
  const initial = itemName.trim().charAt(0).toUpperCase() || "?"
  return (
    <DashboardModal
      open={open}
      onClose={onCancel}
      title={title}
      icon={<Trash2 className="text-red-500" />}
      busy={busy}
      busyLabel="Deleting..."
      footer={
        <>
          <button type="button" onClick={onCancel} className={modalCancelClass} disabled={busy}>
            Keep
          </button>
          <button type="button" onClick={onConfirm} className={modalDangerClass} disabled={busy}>
            {confirmLabel}
          </button>
        </>
      }
    >
      {/* What will be deleted */}
      <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-motif-deep text-sm font-semibold text-white">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#111827] break-words">{itemName}</p>
          {detail && <p className="mt-0.5 text-[11px] text-[#6B7280]">{detail}</p>}
          {chips && <div className="mt-1 flex flex-wrap gap-1">{chips}</div>}
        </div>
      </div>

      {/* Consequences */}
      <div className="mt-3 flex gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="min-w-0">
          {warning && <p className="font-medium">{warning}</p>}
          {footnote && <p>{footnote}</p>}
        </div>
      </div>
    </DashboardModal>
  )
}
