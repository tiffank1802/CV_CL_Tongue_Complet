import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const facts = [
  { label: 'Nationality', value: 'French', sub: 'Open to international mobility' },
  { label: 'Languages', value: 'French (native), English (B2)', sub: 'Daily professional use' },
  { label: 'Degree', value: 'M2 Numerical Solid Mechanics', sub: '+ Mechanical Engineering' },
  { label: 'Availability', value: 'October 2026', sub: 'Full relocation to Delft' },
]

export default function SlideProfile({ slide }) {
  return (
    <motion.div className="slide-inner" variants={container} initial="hidden" animate="show">
      <div>
        <motion.div className="slide-eyebrow" variants={item}>
          <span className="dot" /> {slide.eyebrow}
        </motion.div>
        <motion.h2 className="slide-title" variants={item}>
          <span className="gradient">{slide.title}</span>
        </motion.h2>
        <motion.p className="slide-subtitle" variants={item} style={{ marginTop: 14 }}>
          {slide.subtitle}
        </motion.p>
      </div>

      <div className="two-col">
        <motion.div className="col" variants={item}>
          <div
            className="card"
            style={{
              display: 'flex', flexDirection: 'column', gap: 14,
              background: 'linear-gradient(180deg, rgba(20,184,166,0.06) 0%, rgba(20,184,166,0.02) 100%)',
              borderColor: 'rgba(20, 184, 166, 0.2)',
            }}
          >
            <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
              <div
                style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'var(--gradient-hero)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 28, fontWeight: 700, color: '#001110', flexShrink: 0,
                }}
              >
                KT
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 600 }}>Kevin Tongue</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 2 }}>
                  PhD candidate · Particle-based &amp; multiscale modelling
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <span className="chip">tonguekevin00@gmail.com</span>
                  <span className="chip muted">+33 6 98 06 37 69</span>
                </div>
              </div>
            </div>

            <div style={{ height: 1, background: 'var(--color-border)', margin: '4px 0' }} />

            <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--color-text-soft)' }}>
              I am a double-degree engineer in Mechanical Engineering completing a Master 2 in
              Numerical Solid Mechanics at Centrale Lyon — ENISE. My research interests sit at the
              intersection of <strong style={{ color: 'var(--color-accent)' }}>particle-based modelling</strong>,
              stochastic analysis and <strong style={{ color: 'var(--color-accent-2)' }}>industrial process optimisation</strong>.
              I am particularly motivated by problems where fundamental mechanics meet measurable
              environmental impact.
            </p>
          </div>
        </motion.div>

        <motion.div className="col" variants={item}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {facts.map((f) => (
              <div
                key={f.label}
                style={{
                  padding: '18px 20px',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255,255,255,0.025)',
                  display: 'flex', flexDirection: 'column', gap: 6,
                }}
              >
                <div
                  style={{
                    fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase',
                    color: 'var(--color-text-muted)', fontWeight: 500,
                  }}
                >
                  {f.label}
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>{f.value}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{f.sub}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="chip blue">Mindset</span>
              <strong style={{ fontSize: 14 }}>What I bring beyond the technicals</strong>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 0 }}>
              <li style={{ fontSize: 13.5, paddingLeft: 18, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, top: 7, width: 6, height: 6, borderRadius: '50%', background: 'var(--color-accent-3)' }} />
                Analytical rigour and autonomy in defining &amp; running research plans.
              </li>
              <li style={{ fontSize: 13.5, paddingLeft: 18, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, top: 7, width: 6, height: 6, borderRadius: '50%', background: 'var(--color-accent-3)' }} />
                Genuine collaborative mindset, working in international &amp; cross-disciplinary teams.
              </li>
              <li style={{ fontSize: 13.5, paddingLeft: 18, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, top: 7, width: 6, height: 6, borderRadius: '50%', background: 'var(--color-accent-3)' }} />
                Curiosity for the bridge between <em>model</em> and <em>shop floor</em>.
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
