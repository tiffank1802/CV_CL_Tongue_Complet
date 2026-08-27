import { useEffect, useRef } from 'react'

// A canvas visualisation that shows scrap particles flowing
// into a simplified furnace / hopper, evoking the heart of the
// GGS project.
export default function ScrapVisual() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf = 0
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2)

    const colors = [
      { stroke: 'rgba(20, 184, 166, 0.9)', fill: 'rgba(20, 184, 166, 0.18)' },
      { stroke: 'rgba(245, 158, 11, 0.9)', fill: 'rgba(245, 158, 11, 0.18)' },
      { stroke: 'rgba(99, 102, 241, 0.9)', fill: 'rgba(99, 102, 241, 0.18)' },
      { stroke: 'rgba(59, 130, 246, 0.9)', fill: 'rgba(59, 130, 246, 0.18)' },
    ]

    const particles = []
    const N = 90

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function rand(min, max) { return min + Math.random() * (max - min) }

    function spawn(initial = false) {
      const size = rand(4, 10)
      return {
        x: rand(w * 0.1, w * 0.9),
        y: initial ? rand(-h, h) : -20 - Math.random() * 40,
        vx: rand(-0.25, 0.25),
        vy: rand(0.4, 1.1),
        size,
        rot: Math.random() * Math.PI * 2,
        vrot: rand(-0.02, 0.02),
        irregularity: rand(0.15, 0.45),
        c: colors[Math.floor(Math.random() * colors.length)],
        sides: 5 + Math.floor(Math.random() * 4),
      }
    }

    function init() {
      particles.length = 0
      for (let i = 0; i < N; i++) particles.push(spawn(true))
    }

    function drawScrap(p) {
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.beginPath()
      const r = p.size
      const irr = p.irregularity
      for (let i = 0; i < p.sides; i++) {
        const a = (i / p.sides) * Math.PI * 2
        const rr = r * (1 + (Math.random() - 0.5) * irr)
        const x = Math.cos(a) * rr
        const y = Math.sin(a) * rr
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fillStyle = p.c.fill
      ctx.fill()
      ctx.lineWidth = 1.2
      ctx.strokeStyle = p.c.stroke
      ctx.stroke()
      ctx.restore()
    }

    function step() {
      ctx.clearRect(0, 0, w, h)
      // faint "hopper" trapezoid
      ctx.save()
      ctx.globalAlpha = 0.5
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      const top = h * 0.18
      const bot = h * 0.86
      const x1 = w * 0.22
      const x2 = w * 0.78
      const x3 = w * 0.46
      const x4 = w * 0.54
      ctx.moveTo(x1, top); ctx.lineTo(x2, top)
      ctx.lineTo(x4, bot); ctx.lineTo(x3, bot); ctx.closePath()
      ctx.stroke()
      // glow at the bottom suggesting molten metal
      const grad = ctx.createRadialGradient(w / 2, bot + 8, 0, w / 2, bot + 8, 70)
      grad.addColorStop(0, 'rgba(245, 158, 11, 0.35)')
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, bot - 30, w, 110)
      ctx.restore()

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vrot

        // subtle attraction toward the hopper centre
        const cx = w / 2
        const targetY = h * 0.86
        if (p.y > h * 0.3) {
          p.vx += (cx - p.x) * 0.0008
          p.vy += 0.01
        }
        if (p.y > h) {
          particles[i] = spawn(false)
          continue
        }
        drawScrap(p)
      }
      raf = requestAnimationFrame(step)
    }

    resize(); init(); step()
    const onResize = () => { resize(); init() }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      style={{ width: '100%', height: '100%', display: 'block' }}
      aria-label="Animated visualisation of scrap particles flowing into a hopper"
    />
  )
}
