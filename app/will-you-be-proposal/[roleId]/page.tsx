import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ProposalPage } from "@/components/proposal-page"
import { getLiveProposalRoleById } from "@/lib/proposal-roles-store"
import { buildProposalMetadata } from "@/lib/proposal-metadata"

interface PageProps {
  params: Promise<{ roleId: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { roleId } = await params
  const role = await getLiveProposalRoleById(roleId)

  if (!role) {
    return {}
  }

  return buildProposalMetadata({
    roleTitle: role.title,
    path: `/will-you-be-proposal/${roleId}`,
  })
}

export default async function WillYouBeProposalPage({ params }: PageProps) {
  const { roleId } = await params
  const role = await getLiveProposalRoleById(roleId)

  if (!role) {
    notFound()
  }

  return <ProposalPage role={role} />
}
