'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { Trophy, Gift } from 'lucide-react'

interface Hunter {
  id: string
  name: string
  image: string | null
  joulesEarned: number
}

interface Creator {
  id: string
  name: string
  image: string | null
  joulesSpent: number
  bounties: number
}

const COIN = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`


// Same default avatar the rest of the app uses for users without a profile image
const DEFAULT_AVATAR = 'https://assets.rentprompts.com/rentprompts_avatar_fixed-98dbc2dd294e.webp'

const Avatar = ({ name, image }: { name: string; image: string | null }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={image || DEFAULT_AVATAR}
    alt={name}
    className="w-9 h-9 rounded-full object-cover shrink-0"
    onError={(e) => {
      if (e.currentTarget.src !== DEFAULT_AVATAR) e.currentTarget.src = DEFAULT_AVATAR
    }}
  />
)

const Joules = ({ value }: { value: number }) => (
  <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground tabular-nums">
    <Image src={COIN} alt="Joules" width={14} height={14} className="w-3.5 h-3.5" />
    {value.toLocaleString()}
  </span>
)

const Panel = ({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
}) => (
  <section className="rounded-2xl border border-border/80 bg-card/60 p-4">
    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
      <Icon className="w-4 h-4 text-muted-foreground" />
      {title}
    </h3>
    {children}
  </section>
)

const RowSkeleton = () => (
  <div className="flex items-center gap-3 animate-pulse">
    <div className="w-9 h-9 rounded-full bg-muted-foreground/10" />
    <div className="flex-1 space-y-1.5">
      <div className="h-3 w-24 bg-muted-foreground/10 rounded" />
      <div className="h-3 w-16 bg-muted-foreground/10 rounded" />
    </div>
  </div>
)

const BountyHuntersRail = () => {
  const [hunters, setHunters] = useState<Hunter[]>([])
  const [creators, setCreators] = useState<Creator[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/hunters`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json?.data) return
        setHunters(json.data.topHunters || [])
        setCreators(json.data.topCreators || [])
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const empty = (text: string) => <p className="text-xs text-muted-foreground">{text}</p>

  return (
    <aside className="hidden xl:flex flex-col gap-4 w-72 shrink-0 self-start">
      <Panel title="Top Bounty Hunters" icon={Trophy}>
        <ol className="space-y-3">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
            : hunters.map((h, i) => (
                <li key={h.id} className="flex items-center gap-3">
                  <span className="w-4 text-xs font-bold text-muted-foreground tabular-nums">{i + 1}</span>
                  <Avatar name={h.name} image={h.image} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{h.name}</p>
                  </div>
                  <Joules value={h.joulesEarned} />
                </li>
              ))}
        </ol>
        {!loading && hunters.length === 0 && empty('No bounty winners yet — be the first!')}
      </Panel>

      <Panel title="Top Bounty Creators" icon={Gift}>
        <ol className="space-y-3">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
            : creators.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className="w-4 text-xs font-bold text-muted-foreground tabular-nums">{i + 1}</span>
                  <Avatar name={c.name} image={c.image} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{c.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {c.bounties} bount{c.bounties !== 1 ? 'ies' : 'y'} posted
                    </p>
                  </div>
                  <Joules value={c.joulesSpent} />
                </li>
              ))}
        </ol>
        {!loading && creators.length === 0 && empty('No funded bounties yet.')}
      </Panel>
    </aside>
  )
}

export default BountyHuntersRail
