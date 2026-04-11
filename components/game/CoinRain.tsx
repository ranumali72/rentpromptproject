"use client"

import { useEffect, useRef } from "react"

interface CoinRainProps {
  active: boolean
  coins: number
}

export default function CoinRain({ active, coins }: CoinRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number | null>(null)

  useEffect(() => {
    if (!active || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const count = Math.min(coins * 8, 80)
    const particles: {
      x: number; y: number; vx: number; vy: number;
      alpha: number; size: number; rotation: number; rotSpeed: number
    }[] = []

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.8 - canvas.height * 0.9,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 4 + 2,
        alpha: 1,
        size: Math.random() * 14 + 10,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 8,
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let alive = false
      for (const p of particles) {
        if (p.alpha <= 0) continue
        alive = true
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.15 // gravity
        p.rotation += p.rotSpeed
        p.alpha -= 0.008

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.globalAlpha = Math.max(0, p.alpha)
        ctx.font = `${p.size}px serif`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("🪙", 0, 0)
        ctx.restore()
      }
      if (alive) {
        animRef.current = requestAnimationFrame(draw)
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }

    // Slight delay then burst
    const t = setTimeout(() => {
      animRef.current = requestAnimationFrame(draw)
    }, 200)

    return () => {
      clearTimeout(t)
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [active, coins])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
    />
  )
}
