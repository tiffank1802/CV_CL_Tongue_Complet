import { useEffect, useRef } from 'react'

// A subtle animated particle field evoking granular flow,
// layered with a soft gradient and a fine grid.
export default function Background() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf = 0
    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const PARTICLE_COUNT = 70
    const particles = []

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function init() {
      particles.length = 0
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(makeParticle(true))
      }
    }

    function makeParticle(initial = false) {
      const r = 1 + Math.random() * 2.2
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -10,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.15 + Math.random() * 0.5,
        r,
        a: 0.15 + Math.random() * 0.4,
        hue: Math.random() < 0.55 ? 174 : Math.random() < 0.7 ? 38 : 220, // teal / orange / blue
      }
    }

    function step() {
      ctx.clearRect(0, 0, width, height)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        if (p.y - p.r > height || p.x < -20 || p.x > width + 20) {
          particles[i] = makeParticle(false)
        }
        // soft glow
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6)
        const color = `hsla(${p.hue}, 80%, 60%, `
        grad.addColorStop(0, color + (p.a * 0.9) + ')')
        grad.addColorStop(1, color + '0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2)
        ctx.fill()

        // core
        ctx.fillStyle = `hsla(${p.hue}, 90%, 70%, ${p.a})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(step)
    }

    resize()
    init()
    step()
    const onResize = () => { resize(); init() }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <>
      <div className="bg-canvas" />
      <div className="bg-grid" />
      <canvas ref={canvasRef} className="bg-particles" />
    </>
  )
}
