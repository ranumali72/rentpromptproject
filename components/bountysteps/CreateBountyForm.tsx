'use client'
import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@/app/context/UserContext'
import { Star, Trophy } from 'lucide-react'
import Link from 'next/link'

const FLIP_INTERVAL = 6000

const STATIC_HUNTERS = [
  { id: '1', name: 'SIDDHI',          earnings: 75000 },
  { id: '2', name: 'savagepalash007', earnings: 45000 },
  { id: '3', name: 'Avanish',             earnings: 40190 },
  { id: '4', name: 'Shivam',          earnings: 15000 },
  { id: '5', name: 'vishal2175',      earnings: 14012 },
]

const CreateBountyForm = () => {
  const router = useRouter()
  const user = useUser()?.user

  const handleCreateBounty = () => {
    if (!user) {
      router.push('/bounties/create')
      return
    }
    router.push('/dashboard/bounty/create')
  }

  // ── Countdown timer ───────────────────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 36, seconds: 54 })
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { days, hours, minutes, seconds } = prev
        if (seconds > 0) { seconds-- }
        else {
          seconds = 59
          if (minutes > 0) { minutes-- }
          else {
            minutes = 59
            if (hours > 0) { hours-- }
            else { hours = 23; if (days > 0) days-- }
          }
        }
        return { days, hours, minutes, seconds }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])


  // ── Card flip ─────────────────────────────────────────────────────────────
  const [showHunters, setShowHunters] = useState(false)
  const [animating, setAnimating] = useState(false)
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    flipTimerRef.current = setTimeout(() => flip(), FLIP_INTERVAL)
    return () => { if (flipTimerRef.current) clearTimeout(flipTimerRef.current) }
  }, [showHunters])

  const flip = () => {
    setAnimating(true)
    setTimeout(() => {
      setShowHunters((v) => !v)
      setAnimating(false)
    }, 300)
  }

  // Medal colors for rank badges
  const rankStyle = (i: number) => {
    if (i === 0) return 'bg-yellow-400 text-black'
    if (i === 1) return 'bg-gray-300 text-black'
    if (i === 2) return 'bg-orange-400 text-black'
    return 'bg-white/10 text-white'
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 mb-6 mt-10">
      <div className="bg-background rounded-[2rem] p-3 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-12 border border-border shadow-2xl relative overflow-hidden">

        {/* Background glows */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none translate-x-1/4 translate-y-1/4" />

        {/* ── Left ── */}
        <div className="flex-1 z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-transparent border border-border mb-8">
            <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary)_/_0.8)]" />
            <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">Featured Bounty</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-[4.5rem] font-bold text-foreground mb-6 leading-[1.05] tracking-tight">
            A reward is <br className="hidden lg:block" /> waiting.
          </h1>

          <p className="text-[17px] text-muted-foreground mb-10 max-w-[420px] mx-auto lg:mx-0 font-medium leading-relaxed">
            High-value bounties go live every day. Claim one before the clock runs out.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start flex-wrap">
            <button
              onClick={handleCreateBounty}
              className="w-full sm:w-auto px-6 py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_hsl(var(--primary)_/_0.4)] hover:shadow-[0_0_32px_hsl(var(--primary)_/_0.6)]"
            >
              Create Bounty
            </button>

            <Link
              href="https://discord.gg/kPkYbzMvN3"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 bg-transparent border border-border/60 hover:border-border text-muted-foreground hover:text-foreground font-medium rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current flex-shrink-0" aria-hidden>
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
              </svg>
              Join Discord
            </Link>
          </div>
        </div>

        {/* ── Right: flipping card ── */}
        <div className="w-full lg:w-[580px] z-10 relative">
          <div className="absolute -bottom-4 -left-4 w-48 h-16 bg-primary/40 blur-2xl rounded-full pointer-events-none" />
          <div className="absolute -bottom-4 -right-4 w-48 h-16 bg-primary/40 blur-2xl rounded-full pointer-events-none" />

          {/* Flip dot indicator */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
            <button
              onClick={() => { if (showHunters) flip() }}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${!showHunters ? 'bg-primary w-4' : 'bg-white/30 hover:bg-white/50'}`}
              aria-label="Show featured bounty"
            />
            <button
              onClick={() => { if (!showHunters) flip() }}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${showHunters ? 'bg-primary w-4' : 'bg-white/30 hover:bg-white/50'}`}
              aria-label="Show top hunters"
            />
          </div>

          <div
            className="relative rounded-3xl border border-primary/30 overflow-hidden"
            style={{
              background: 'linear-gradient(to top right, #000000 0%, #06031a 35%, #110c3cff 70%, #282357ff 100%)',
              boxShadow: '0 12px 40px rgba(0,0,0,0.9), 0 0 0 1px rgba(99,102,241,0.15), inset 0 1px 0 rgba(150,130,255,0.07)',
            }}
          >
            {/* Shimmer */}
            <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none z-0">
              <div
                className="animate-slide-glow absolute inset-y-0 w-[60%]"
                style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 40%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 60%, transparent 100%)' }}
              />
            </div>

            {/* ── Featured bounty card — always in normal flow; sets container height ── */}
            <div
              className="p-7 relative z-10 flex flex-col justify-between"
              style={{
                visibility: showHunters ? 'hidden' : 'visible',
                transition: 'opacity 0.3s ease',
                opacity: animating || showHunters ? 0 : 1,
              }}
            >
                <div className="absolute -top-12 -right-12 w-60 h-60 bg-primary/15 rounded-full blur-3xl pointer-events-none" />

                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-1.5 bg-[hsl(var(--status-warning))] text-black px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    FEATURED
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-500 bg-[hsl(var(--status-success))/8]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--status-success))] shadow-[0_0_8px_hsl(var(--status-success))]" />
                    <span className="text-[12px] font-medium text-[hsl(var(--status-success))] tracking-wider">Open</span>
                  </div>
                </div>

                <h3 className="text-[24px] font-bold text-foreground mb-3 leading-snug tracking-tight">
                  Build a multimodal RAG agent for enterprise docs
                </h3>
                <p className="text-[14px] text-muted-foreground mb-8 leading-relaxed">
                  Retrieve across PDFs, images &amp; tables with citations. Ship an API + demo UI.
                </p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
                  <div>
                    <div className="text-[12px] text-muted-foreground mb-2 font-medium uppercase tracking-wider">Prize pool</div>
                    <div className="flex items-center gap-3">
                      <img
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Coin"
                        className="w-11 h-11 object-contain drop-shadow-[0_0_16px_rgba(234,179,8,0.5)]"
                      />
                      <span className="text-[36px] font-extrabold text-foreground tracking-tight leading-none">1,200</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {[
                      { label: 'DAYS', value: timeLeft.days },
                      { label: 'HRS',  value: timeLeft.hours },
                      { label: 'MIN',  value: timeLeft.minutes },
                      { label: 'SEC',  value: timeLeft.seconds },
                    ].map((item, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <div
                          className="rounded-xl w-[62px] h-[60px] flex items-center justify-center"
                          style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(4px)' }}
                        >
                          <span className="text-[28px] font-extrabold text-foreground leading-none">
                            {item.value.toString().padStart(2, '0')}
                          </span>
                        </div>
                        <span className="text-[9px] text-muted-foreground font-semibold tracking-[0.15em] uppercase">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2.5">
                      {[
                        { label: 'SI', bg: '#7c3aed', z: 40 },
                        { label: 'SP', bg: '#0e7490', z: 30 },
                        { label: 'AV', bg: '#b45309', z: 20 },
                      ].map(({ label, bg, z }) => (
                        <div
                          key={label}
                          className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[11px] font-bold text-white ring-2 ring-[hsl(264_49%_10%)]"
                          style={{ background: bg, zIndex: z }}
                        >
                          {label}
                        </div>
                      ))}
                      <div
                        className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[10px] text-foreground font-bold ring-2 ring-[hsl(264_49%_10%)] z-10"
                        style={{ background: 'hsl(264 49% 16%)' }}
                      >+9</div>
                    </div>
                    <span className="text-[13px] text-muted-foreground font-medium">12 applied</span>
                  </div>

                  <button
                    onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}
                    className="px-7 py-3 bg-primary hover:bg-primary/90 text-primary-foreground text-[14px] font-semibold rounded-xl transition-all shadow-[0_0_20px_hsl(var(--primary)_/_0.4)] hover:shadow-[0_0_32px_hsl(var(--primary)_/_0.6)]"
                  >
                    Browse Bounties
                  </button>
                </div>
            </div>

            {/* ── Top Hunters card — absolute overlay; never changes container height ── */}
            <div
              className="absolute inset-0 p-7 z-20 flex flex-col justify-between overflow-hidden"
              style={{
                transition: 'opacity 0.3s ease',
                opacity: animating || !showHunters ? 0 : 1,
                pointerEvents: showHunters ? 'auto' : 'none',
              }}
            >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-yellow-400" />
                    <span className="text-[15px] font-bold text-foreground">Top Hunters</span>
                    {/* <span className="text-[12px] text-muted-foreground">· This week</span> */}
                  </div>
                  <span className="text-[11px] font-semibold text-primary border border-primary/30 bg-primary/10 px-2.5 py-1 rounded-full tracking-wide">
                    Live
                  </span>
                </div>

                <div className="space-y-5 md:space-y-1.5">
                  {STATIC_HUNTERS.map((hunter, i) => (
                    <div
                      key={hunter.id}
                      className={`flex items-center gap-3 px-3.5 py-2 rounded-xl transition-colors ${i === 0 ? 'bg-white/[0.07] border border-white/10' : 'hover:bg-white/[0.04]'}`}
                    >
                      <span className={`w-6 h-6 rounded-lg text-[11px] font-extrabold flex items-center justify-center flex-shrink-0 ${rankStyle(i)}`}>
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-foreground truncate leading-none">
                          {hunter.name}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <img
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt=""
                          className="w-4 h-4 object-contain"
                        />
                        <span className="text-[13px] font-bold text-foreground tabular-nums">
                          {hunter.earnings.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[12px] text-muted-foreground">Top earners this month</span>
                  <Link
                    href="/community#leaderboard"
                    className="text-[12px] font-semibold text-primary hover:text-primary/80 transition-colors"
                  >
                    View full leaderboard →
                  </Link>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateBountyForm
