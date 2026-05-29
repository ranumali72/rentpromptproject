"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

/* ─── Coin sprite definitions ────────────────────────────────────────────── */
/*   Original coin color preserved (tint = white = no color change)          */
interface SpriteDef {
  pos: [number, number, number]
  scale: number      // world-units size — varied for big/small effect
  speed: number      // float animation speed
  offset: number     // phase offset so every coin moves differently
  spinSpeed: number  // Z-axis spin speed (some CW, some CCW)
}

const SPRITE_DEFS: SpriteDef[] = [
  /* ── All positions shifted +1.5 on X to center in content area         */
  /* ── (sidebar ~200px wide pushes visual center right)                  */

  /* ── LEFT side – pushed further left to avoid heading text (Y >= 1.5) ─ */
  /* XL coin  – top-left, pushed to X = -6.0 */
  { pos: [-6.0,  3.8, -2], scale: 2.2,  speed: 0.38, offset: 0.0, spinSpeed:  0.006 },
  /* XS coin  – far-left, pushed to X = -8.0 */
  { pos: [-8.0,  1.5, -5], scale: 0.45, speed: 0.85, offset: 3.4, spinSpeed: -0.020 },

  /* ── RIGHT side – pushed further right to avoid heading text (Y >= 2.0) ─ */
  /* L coin   – top-right, pushed to X = 9.0 */
  { pos: [ 9.0,  4.5, -3], scale: 1.8,  speed: 0.42, offset: 0.6, spinSpeed: -0.007 },
  /* XS coin  – far-right, pushed to X = 11.0 */
  { pos: [11.0,  2.0, -4], scale: 0.45, speed: 0.90, offset: 0.4, spinSpeed:  0.019 },

  /* ── CENTER – pushed higher up (Y = 6.5) to stay above heading text ─── */
  /* M coin   – top-centre */
  { pos: [ 2.0,  6.5, -5], scale: 1.0,  speed: 0.55, offset: 1.5, spinSpeed: -0.011 },
]

/* Coin image hosted on your Cloudflare R2 CDN */
const COIN_URL = "https://testassets.rentprompts.com/coin-png.webp"

export default function ThreeScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!canvas || !wrapper) return

    /* ── Renderer ─────────────────────────────────────────────────────── */
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" })
    renderer.setPixelRatio(1)
    renderer.setSize(window.innerWidth, window.innerHeight)

    /* ── Scene & Camera ───────────────────────────────────────────────── */
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100)
    camera.position.set(0, 0, 10)

    /* ── Ambient + orbiting point lights ──────────────────────────────── */
    scene.add(new THREE.AmbientLight(0xffffff, 0.15))

    const light1 = new THREE.PointLight(0x845cf6, 2.5)
    const light2 = new THREE.PointLight(0xf97316, 2.0)
    const light3 = new THREE.PointLight(0x06b6d4, 1.5)
    light3.position.set(0, 6, -3)
    scene.add(light1, light2, light3)

    /* ── Load coin texture then build sprites ─────────────────────────── */
    const loader = new THREE.TextureLoader()

    const sprites: Array<{
      sprite: THREE.Sprite | THREE.Mesh
      def: SpriteDef
      basePos: THREE.Vector3
    }> = []

    /* Helper: create one coin sprite — original image color, no tint */
    const makeCoinSprite = (texture: THREE.Texture, def: SpriteDef): THREE.Sprite => {
      const mat = new THREE.SpriteMaterial({
        map: texture,                    // shared texture, no clone needed (no per-sprite tint)
        color: 0xffffff,                 // white = keep original coin image colors as-is
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        sizeAttenuation: true,
      })
      mat.map!.needsUpdate = true

      const sprite = new THREE.Sprite(mat)
      sprite.position.set(...def.pos)
      sprite.scale.setScalar(def.scale)
      return sprite
    }

    loader.load(
      COIN_URL,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace

        for (const def of SPRITE_DEFS) {
          const sprite = makeCoinSprite(texture, def)
          scene.add(sprite)
          sprites.push({ sprite, def, basePos: new THREE.Vector3(...def.pos) })
        }
      },
      undefined,
      (err) => {
        /* Fallback: simple glowing circles if texture fails */
        console.warn("Coin texture failed, using fallback spheres", err)
        for (const def of SPRITE_DEFS) {
          const geo = new THREE.SphereGeometry(0.4, 16, 16)
          const mat = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            emissive: new THREE.Color(0xffd700),
            emissiveIntensity: 0.6,
            transparent: true,
            opacity: 0.25,
          })
          const mesh = new THREE.Mesh(geo, mat)
          mesh.position.set(...def.pos)
          mesh.scale.setScalar(def.scale)
          scene.add(mesh)
          sprites.push({
            sprite: mesh,
            def,
            basePos: new THREE.Vector3(...def.pos),
          })
        }
      },
    )

    /* ── Resize ───────────────────────────────────────────────────────── */
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener("resize", onResize, { passive: true })

    /* ── Scroll: hide coins once user scrolls past the hero section ───── */
    /*   Start fading at 40% scroll of viewport height, fully hidden at 80% */
    const onScroll = () => {
      const scrollY   = window.scrollY
      const fadeStart = window.innerHeight * 0.40
      const fadeEnd   = window.innerHeight * 0.80
      const opacity   = scrollY <= fadeStart
        ? 1
        : scrollY >= fadeEnd
          ? 0
          : 1 - (scrollY - fadeStart) / (fadeEnd - fadeStart)
      wrapper.style.opacity = String(opacity)
    }
    window.addEventListener("scroll", onScroll, { passive: true })

    /* ── Animation loop ───────────────────────────────────────────────── */
    let raf: number
    let elapsed = 0
    let lastTime = performance.now()

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate)
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      elapsed += dt

      /* Float + spin each coin */
      for (const { sprite, def, basePos } of sprites) {
        sprite.position.x = basePos.x + Math.cos(elapsed * def.speed * 0.7 + def.offset) * 0.40
        sprite.position.y = basePos.y + Math.sin(elapsed * def.speed       + def.offset) * 0.55
        /* Z-axis spin: Sprite uses material.rotation, Mesh uses object.rotation */
        if (sprite instanceof THREE.Sprite) {
          sprite.material.rotation += def.spinSpeed
        } else {
          (sprite as THREE.Mesh).rotation.z += def.spinSpeed
        }
      }

      /* Orbiting lights */
      light1.position.x = Math.sin(elapsed * 0.3) * 9
      light1.position.z = Math.cos(elapsed * 0.3) * 9
      light2.position.x = Math.sin(elapsed * 0.2 + Math.PI) * 7
      light2.position.z = Math.cos(elapsed * 0.2 + Math.PI) * 7

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(animate)

    /* ── Cleanup ──────────────────────────────────────────────────────── */
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scroll", onScroll)

      for (const { sprite } of sprites) {
        if (sprite instanceof THREE.Sprite) {
          sprite.material.map?.dispose()
          sprite.material.dispose()
        } else {
          (sprite as THREE.Mesh).geometry.dispose()
          ;((sprite as THREE.Mesh).material as THREE.Material).dispose()
        }
      }

      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      className="hidden md:block fixed inset-0 z-0 pointer-events-none"
      style={{ transition: "opacity 0.3s ease-out" }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
