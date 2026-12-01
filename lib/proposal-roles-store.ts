import { isBackendConfigured, scriptFetch } from "@/lib/backend"
import { PROPOSAL_ROLES, PROPOSAL_ROLE_ID_ALIASES } from "@/lib/proposal-roles"
import type { ProposalRole, ProposalRoleCategory, ProposalRoleType } from "@/lib/proposal-types"

/** A row saved from the dashboard: overrides a built-in role (same id) or adds a new one. */
export interface ProposalRoleOverride {
  id: string
  title: string
  category: string
  type: string
  roleCategory: string
  description: string
  hidden: boolean
  updatedAt?: string
}

export type ProposalRoleSource = "default" | "edited" | "custom"

export interface ManagedProposalRole extends ProposalRole {
  source: ProposalRoleSource
  hidden: boolean
}

const VALID_CATEGORIES: ProposalRoleCategory[] = ["Entourage", "Principal Sponsor"]
const VALID_TYPES: ProposalRoleType[] = ["entourage", "sponsor-ninong", "sponsor-ninang"]

export const isProposalRolesStoreConfigured = () => isBackendConfigured()

export async function fetchProposalRoleOverrides(): Promise<ProposalRoleOverride[]> {
  if (!isProposalRolesStoreConfigured()) return []
  try {
    const res = await scriptFetch("proposalRoles", { method: "GET" })
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data) ? (data as ProposalRoleOverride[]) : []
  } catch (error) {
    console.error("Failed to load proposal role overrides:", error)
    return []
  }
}

function pickCategory(value: string, fallback: ProposalRoleCategory): ProposalRoleCategory {
  return (VALID_CATEGORIES as string[]).includes(value) ? (value as ProposalRoleCategory) : fallback
}
function pickType(value: string, fallback: ProposalRoleType): ProposalRoleType {
  return (VALID_TYPES as string[]).includes(value) ? (value as ProposalRoleType) : fallback
}

/** Built-in roles from code, with dashboard edits applied, plus custom roles. Includes hidden ones. */
export function mergeProposalRoles(overrides: ProposalRoleOverride[]): ManagedProposalRole[] {
  const byId = new Map(overrides.map((o) => [String(o.id).trim(), o]))
  const defaultIds = new Set(PROPOSAL_ROLES.map((r) => r.id))

  const merged: ManagedProposalRole[] = PROPOSAL_ROLES.map((role) => {
    const o = byId.get(role.id)
    if (!o) return { ...role, source: "default", hidden: false }
    const category = pickCategory(o.category, role.category)
    return {
      ...role,
      title: o.title.trim() || role.title,
      category,
      type: pickType(o.type, role.type),
      roleCategory: o.roleCategory.trim() || role.roleCategory,
      description: o.description.trim() || role.description,
      source: "edited",
      hidden: !!o.hidden,
    }
  })

  for (const o of overrides) {
    const id = String(o.id).trim()
    if (!id || defaultIds.has(id) || !o.title.trim()) continue
    const category = pickCategory(o.category, "Entourage")
    merged.push({
      id,
      title: o.title.trim(),
      category,
      type: pickType(o.type, category === "Entourage" ? "entourage" : "sponsor-ninong"),
      roleCategory: o.roleCategory.trim() || o.title.trim(),
      description: o.description.trim(),
      source: "custom",
      hidden: !!o.hidden,
    })
  }

  return merged
}

export async function getManagedProposalRoles(): Promise<ManagedProposalRole[]> {
  return mergeProposalRoles(await fetchProposalRoleOverrides())
}

/** Live lookup used by the proposal page and the response API (hidden roles are not found). */
export async function getLiveProposalRoleById(roleId: string): Promise<ProposalRole | undefined> {
  const resolvedId = PROPOSAL_ROLE_ID_ALIASES[roleId] ?? roleId
  const roles = await getManagedProposalRoles()
  const role = roles.find((r) => r.id === resolvedId && !r.hidden)
  if (!role) return undefined
  const { source: _source, hidden: _hidden, ...plain } = role
  return plain
}
