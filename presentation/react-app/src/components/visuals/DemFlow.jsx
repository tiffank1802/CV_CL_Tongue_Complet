import { useEffect, useRef } from 'react'

// A schematic DEM-style flow visualisation: a vertical column
// of coloured particles falling onto a vibratory feeder and
// flowing into a furnace. Used on the context/approach slides.
export default function DemFlow({ height = 220, density = 80 }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf = 0
    let w = 0, h = height, dpr = Math.min(window.devicePixelRatio || 1, 2)

    const colors = ['#14b8a6', '#0ea5e9', '#6366f1', '#f59e0b', '#22d3ee']
    const particles = []

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function rand(min, max) { return min + Math.random() * (max - min) }

    function spawn(initial = false) {
      const size = rand(3, 7)
      return {
        x: rand(w * 0.3, w * 0.7),
        y: initial ? rand(0, h) : -10,
        vx: rand(-0.1, 0.1),
        vy: rand(0.3, 0.8),
        size,
        c: colors[Math.floor(Math.random() * colors.length)],
      }
    }

    function init() {
      particles.length = 0
      for (let i = 0; i < density; i++) particles.push(spawn(true))
    }

    function step() {
      ctx.clearRect(0, 0, w, h)

      // Furnace (right)
      ctx.save()
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'
      ctx.fillStyle = 'rgba(245, 158, 11, 0.10)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(w * 0.86, h * 0.55)
      ctx.lineTo(w * 0.99, h * 0.55)
      ctx.lineTo(w * 0.99, h * 0.95)
      ctx.lineTo(w * 0.86, h * 0.95)
      ctx.closePath()
      ctx.fill(); ctx.stroke()
      // glow
      const grad = ctx.createRadialGradient(w * 0.92, h * 0.85, 0, w * 0.92, h * 0.85, 60)
      grad.addColorStop(0, 'rgba(245, 158, 11, 0.45)')
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(w * 0.82, h * 0.55, w * 0.22, h * 0.5)
      ctx.restore()

      // Vibratory feeder (angled)
      ctx.save()
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.6)'
      ctx.fillStyle = 'rgba(20, 184, 166, 0.12)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(w * 0.05, h * 0.62)
      ctx.lineTo(w * 0.7, h * 0.62)
      ctx.lineTo(w * 0.85, h * 0.58)
      ctx.lineTo(w * 0.85, h * 0.66)
      ctx.lineTo(w * 0.7, h * 0.7)
      ctx.closePath()
      ctx.fill(); ctx.stroke()
      // vibration arrows
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.5)'
      ctx.lineWidth = 1
      for (let i = 0; i < 4; i++) {
        const xx = w * 0.18 + i * w * 0.13
        const yy = h * 0.78
        ctx.beginPath()
        ctx.moveTo(xx, yy); ctx.lineTo(xx + 8, yy - 6)
        ctx.moveTo(xx + 8, yy - 6); ctx.lineTo(xx + 5, yy - 2)
        ctx.moveTo(xx + 8, yy - 6); ctx.lineTo(xx + 3, yy - 6)
        ctx.stroke()
      }
      ctx.restore()

      // Conveyor belt
      ctx.save()
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(w * 0.18, h * 0.32)
      ctx.lineTo(w * 0.78, h * 0.55)
      ctx.stroke()
      // belt rollers
      ;[
        [w * 0.18, h * 0.32],
        [w * 0.78, h * 0.55],
      ].forEach(([x, y]) => {
        ctx.fillStyle = 'rgba(20, 184, 166, 0.6)'
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill()
      })
      ctx.restore()

      // particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        // follow belt then feeder
        if (p.y < h * 0.55 && p.x > w * 0.2 && p.x < w * 0.78) {
          p.vx += 0.02
          p.vy += 0.01
        }
        if (p.y > h * 0.6 && p.x < w * 0.85) {
          p.vx += 0.06
          p.vy += 0.005
        }
        if (p.x > w || p.y > h) {
          particles[i] = spawn(false)
          continue
        }
        ctx.beginPath()
        ctx.fillStyle = p.c
        ctx.globalAlpha = 0.85
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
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
  }, [height, density])

  return <canvas ref={ref} style={{ width: '100%', height, display: 'block' }} />
}
