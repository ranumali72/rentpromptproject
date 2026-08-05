// JobPosting JSON-LD for bounty detail pages. No salary field: Joules aren't fiat.
import { jsonLdHtml } from '@/app/utils/jsonLd'
import { richTextToPlainText } from '@/lib/utils/richText'

type BountyLike = {
  title?: string
  slug?: string
  content?: string
  description?: string
  status?: string
  estimatedPrice?: number
  postingDate?: string
  createdAt?: string
  completionDate?: string
  bountyType?: string
  phases?: Array<{ phaseNumber?: number; amount?: number; description?: string }>
}

export default function BountySchema({ bounty }: { bounty: BountyLike }) {
  if (!bounty?.title || !bounty?.slug) return null

  // Listing a filled or expired bounty as open risks a manual action.
  if (bounty.status !== 'approved') return null
  const deadline = bounty.completionDate ? new Date(bounty.completionDate) : null
  if (deadline && deadline.getTime() < Date.now()) return null

  const baseUrl = 'https://rentprompts.com'
  const reward = Number(bounty.estimatedPrice) || 0
  const phaseCount = Array.isArray(bounty.phases) ? bounty.phases.length : 0

  // Descriptions can be rich-text HTML — JSON-LD must carry plain text, never markup.
  const base =
    richTextToPlainText(typeof bounty.content === 'string' ? bounty.content : '') ||
    richTextToPlainText(typeof bounty.description === 'string' ? bounty.description : '') ||
    `Complete this bounty on RentPrompts and earn Joules.`

  const rewardLine = reward > 0 ? ` Reward: ${reward.toLocaleString()} Joules.` : ''
  const phaseLine =
    phaseCount > 1 ? ` Paid across ${phaseCount} milestones as work is accepted.` : ''

  const jsonLd: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: bounty.title,
    description: `${base}${rewardLine}${phaseLine}`,
    url: `${baseUrl}/bounties/${bounty.slug}`,
    datePosted: bounty.postingDate || bounty.createdAt || undefined,
    ...(deadline ? { validThrough: deadline.toISOString() } : {}),
    employmentType: 'CONTRACTOR',
    hiringOrganization: {
      '@type': 'Organization',
      name: 'RentPrompts',
      sameAs: baseUrl,
    },
    // Google requires this shape for remote roles.
    jobLocationType: 'TELECOMMUTE',
    applicantLocationRequirements: { '@type': 'Country', name: 'Worldwide' },
    // bountyType is the only skill signal stored (there is no tags field).
    ...(bounty.bountyType ? { skills: bounty.bountyType } : {}),
    directApply: true,
  }

  // Drop undefined keys so the emitted JSON stays clean.
  Object.keys(jsonLd).forEach((k) => jsonLd[k] === undefined && delete jsonLd[k])

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
  )
}
