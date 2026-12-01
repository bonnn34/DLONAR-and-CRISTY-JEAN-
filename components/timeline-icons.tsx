"use client"

import type React from "react"

/** Line icons for the Wedding Timeline (built-in choices in the dashboard). They draw in `currentColor`. */

type P = React.SVGProps<SVGSVGElement>
const base = (props: P) => ({
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props,
})

export const TIMELINE_ICONS: Record<string, { label: string; Icon: (p: P) => React.ReactElement }> = {
  guests: {
    label: "Guests",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M11 16a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
        <path d="M21 16a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 21 16Z" />
        <path d="M4 24.5c1.2-3 3.9-4.5 7-4.5s5.8 1.5 7 4.5" />
        <path d="M17.5 19.5A6 6 0 0 1 26 24" />
      </svg>
    ),
  },
  rings: {
    label: "Rings",
    Icon: (p) => (
      <svg {...base(p)}>
        <circle cx="12" cy="20" r="6" />
        <circle cx="20" cy="20" r="6" />
        <path d="M14 9 16 5l2 4" />
        <path d="M13 7h6" />
      </svg>
    ),
  },
  church: {
    label: "Church",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M16 3v6M13.5 5.5h5" />
        <path d="M9 28V15l7-6 7 6v13" />
        <path d="M5 28V19l4-3M27 28v-9l-4-3" />
        <path d="M14 28v-5a2 2 0 0 1 4 0v5" />
        <path d="M3 28h26" />
      </svg>
    ),
  },
  camera: {
    label: "Photos",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M5 11h4l2-3h10l2 3h4v14H5z" />
        <circle cx="16" cy="17.5" r="4.5" />
      </svg>
    ),
  },
  cocktail: {
    label: "Cocktails",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M8 6h16l-8 10z" />
        <path d="M16 16v10M11 26h10" />
        <path d="M20 4l3-2" />
      </svg>
    ),
  },
  dinner: {
    label: "Dinner",
    Icon: (p) => (
      <svg {...base(p)}>
        <circle cx="16" cy="16" r="7" />
        <path d="M7 8v12M9.5 8v12M23 8v12" />
        <path d="M5 24h22" />
      </svg>
    ),
  },
  cake: {
    label: "Cake",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M7 27V19h18v8M5 27h22" />
        <path d="M9 19v-5h14v5" />
        <path d="M16 14V9M16 6.5a1.2 1.2 0 0 1 0 0" />
        <path d="M7 22c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0" />
      </svg>
    ),
  },
  toast: {
    label: "Toast",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M9 5h6l-1 9a2.5 2.5 0 0 1-4 0z" transform="rotate(-12 12 10)" />
        <path d="M17 5h6l-1 9a2.5 2.5 0 0 1-4 0z" transform="rotate(12 20 10)" />
        <path d="M11 17v8M21 17v8M8 26h6M18 26h6" />
      </svg>
    ),
  },
  dance: {
    label: "Dance",
    Icon: (p) => (
      <svg {...base(p)}>
        <circle cx="10" cy="7" r="2.5" />
        <circle cx="22" cy="7" r="2.5" />
        <path d="M10 10v8l-3 8M10 18l3 8M22 10v8l3 8M22 18l-3 8M10 13l12 0" />
      </svg>
    ),
  },
  music: {
    label: "Music",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M12 23V7l13-3v16" />
        <circle cx="9" cy="23" r="3" />
        <circle cx="22" cy="20" r="3" />
      </svg>
    ),
  },
  fireworks: {
    label: "Fireworks",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M16 5v4M9 7l2.5 2.5M23 7l-2.5 2.5M8 14h4M20 14h4M11 21l-3 3M21 21l3 3" />
        <circle cx="16" cy="14" r="3" />
      </svg>
    ),
  },
  heart: {
    label: "Heart",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M16 26s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z" />
      </svg>
    ),
  },
  car: {
    label: "Send-off",
    Icon: (p) => (
      <svg {...base(p)}>
        <path d="M4 20l2-6a3 3 0 0 1 3-2h14a3 3 0 0 1 3 2l2 6v4H4z" />
        <circle cx="9" cy="24" r="2" />
        <circle cx="23" cy="24" r="2" />
        <path d="M4 20h24" />
      </svg>
    ),
  },
}

export function TimelineIcon({ name, ...props }: { name: string } & P) {
  const I = (TIMELINE_ICONS[name] ?? TIMELINE_ICONS.heart).Icon
  return <I {...props} />
}
