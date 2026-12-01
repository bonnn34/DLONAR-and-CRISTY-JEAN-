import { unstable_cache } from "next/cache"
import { siteConfig as baseSiteConfig } from "@/content/site"
import { fillPlaceholders } from "@/lib/placeholders"
import { scriptFetch } from "@/lib/backend"
import {
  type WeddingDetails,
  emptyWeddingDetails,
} from "@/lib/wedding-details-types"
import { normalizeWeddingDateString, parseWeddingDate } from "@/lib/wedding-date"
import { applySiteOverrides, getSiteOverrides } from "@/lib/site-overrides"

export type SiteConfig = typeof baseSiteConfig

function pick(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : fallback
}

export function mergeWeddingDetailsIntoSiteConfig(
  details: WeddingDetails
): SiteConfig {
  const merged = JSON.parse(JSON.stringify(baseSiteConfig)) as SiteConfig

  merged.couple = {
    ...merged.couple,
    bride: pick(details.couple.bride, merged.couple.bride),
    brideNickname: pick(details.couple.brideNickname, merged.couple.brideNickname),
    groom: pick(details.couple.groom, merged.couple.groom),
    groomNickname: pick(details.couple.groomNickname, merged.couple.groomNickname),
  }

  const weddingDate = pick(
    normalizeWeddingDateString(details.wedding.date),
    merged.wedding.date,
  )
  const ceremonyDate = weddingDate || merged.ceremony.date
  const ceremonyDay =
    parseWeddingDate(ceremonyDate).dayOfWeek || merged.ceremony.day

  merged.wedding = {
    ...merged.wedding,
    date: weddingDate,
    venue: pick(details.wedding.venue, merged.wedding.venue),
    tagline: pick(details.wedding.tagline, merged.wedding.tagline),
    theme: pick(details.theme, merged.wedding.theme),
  }

  merged.ceremony = {
    ...merged.ceremony,
    location: pick(details.ceremony.venue, merged.ceremony.location),
    venue: pick(details.ceremony.address, merged.ceremony.venue),
    time: pick(details.ceremony.time, merged.ceremony.time),
    map: pick(details.ceremony.googleMapsUrl, merged.ceremony.map),
    date: ceremonyDate,
    day: ceremonyDay,
  }

  merged.reception = {
    ...merged.reception,
    location: pick(details.reception.venue, merged.reception.location),
    venue: pick(details.reception.address, merged.reception.venue),
    time: pick(details.reception.time, merged.reception.time),
    map: pick(details.reception.googleMapsUrl, merged.reception.map),
    date: ceremonyDate || merged.reception.date,
  }

  merged.dressCode = {
    ...merged.dressCode,
    theme: pick(details.dressCode.theme, merged.dressCode.theme),
    note: pick(details.dressCode.note, merged.dressCode.note),
  }

  merged.details = {
    ...merged.details,
    rsvp: {
      ...merged.details.rsvp,
      deadline: pick(details.details.rsvp.deadline, merged.details.rsvp.deadline),
      contact: pick(details.couple.bride, merged.details.rsvp.contact),
      phone: pick(details.contact.bridePhone, merged.details.rsvp.phone),
    },
  }

  merged.contact = {
    ...merged.contact,
    bridePhone: pick(details.contact.bridePhone, merged.contact.bridePhone),
    groomPhone: pick(details.contact.groomPhone, merged.contact.groomPhone),
    email: pick(details.contact.email, merged.contact.email),
  }

  if (details.hashtag?.trim()) {
    merged.snapShare = {
      ...merged.snapShare,
      hashtag: [details.hashtag.trim()],
    }
  }

  return merged
}

async function fetchWeddingDetailsFromGoogle(): Promise<WeddingDetails> {
  const response = await scriptFetch("weddingDetails", {
    method: "GET",
    readAction: "get",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  })

  if (!response.ok) {
    return emptyWeddingDetails
  }

  const data = await response.json()

  if (data.error) {
    return emptyWeddingDetails
  }

  return data as WeddingDetails
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const overrides = await getSiteOverrides()
  try {
    const details = await fetchWeddingDetailsFromGoogle()
    return fillPlaceholders(applySiteOverrides(mergeWeddingDetailsIntoSiteConfig(details), overrides))
  } catch {
    return fillPlaceholders(applySiteOverrides(baseSiteConfig, overrides))
  }
}

/** Cache tag cleared when Page Content is saved in the dashboard. */
export const SITE_CONTENT_TAG = "site-content"

/** Site config for server rendering (metadata), cached for 5 minutes or until the dashboard saves. */
export const getCachedSiteConfig = unstable_cache(getSiteConfig, ["site-config"], {
  revalidate: 300,
  tags: [SITE_CONTENT_TAG],
})
