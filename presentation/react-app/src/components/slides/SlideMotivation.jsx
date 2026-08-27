import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const reasons = [
  {
    title: 'The right problem',
    desc: 'A real industrial bottleneck — heterogeneous scrap handling for EAFs — that I can actually move the needle on with DEM.',
  },
  {
    title: 'The right method',
    desc: 'Particle-based modelling, stochastic analysis, DoE, multiscale coupling — exactly where I have been investing my energy for the last two years.',
  },
  {
    title: 'The right environment',
    desc: 'TU Delft\'s Machines & Materials Interactions section, the GGS consortium, and direct collaboration with Tata Steel Netherlands.',
  },
  {
    title: 'The right timing',
    desc: 'Available from October 2026, fully funded 4-year position, ready to relocate to Delft and start running.',
  },
]

export default function SlideMotivation({ slide }) {
  return (
    <motion.div className="slide-inner" variants={container} initial="hidden" animate="show">
      <div>
        <motion.div className="slide-eyebrow" variants={item}>
          <span className="dot" /> {slide.eyebrow}
        </motion.div>
        <motion.h2 className="slide-title" variants={item}>
          {slide.title}
        </motion.h2>
        <motion.p className="slide-subtitle" variants={item} style={{ marginTop: 14 }}>
          {slide.subtitle}
        </motion.p>
      </div>

      <div className="two-col">
        <motion.div className="col" variants={item}>
          <div className="card" style={{ padding: 28 }}>
            <h4 style={{ fontSize: 16, marginBottom: 12, color: 'var(--color-text)' }}>
              A short, honest note
            </h4>
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>
              I am applying because this project sits at the exact intersection I want to grow
              into: <strong style={{ color: 'var(--color-accent)' }}>particle mechanics</strong>,
              <strong style={{ color: 'var(--color-accent-2)' }}> industrial reality</strong>, and
              <strong style={{ color: 'var(--color-accent-3)' }}> measurable sustainability impact</strong>.
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 12 }}>
              My Master's work on DEM + Markov chains taught me how to extract macroscopic
              behaviour from particle-scale simulations — the same logic this PhD will use to
              study scrap recipes and discharge sequences. My SOPECAM internship taught me what
              it means to translate modelling into decisions on a real shop floor.
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 12 }}>
              I am ready to bring rigour, curiosity and a collaborative mindset to the GGS
              consortium — and to spend four years turning particle physics into greener steel.
            </p>
          </div>
        </motion.div>

        <motion.div className="col" variants={item}>
          {reasons.map((r) => (
            <div
              key={r.title}
              style={{
                padding: 18,
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255,255,255,0.025)',
                display: 'flex',
                gap: 14,
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: 'var(--gradient-soft)',
                  border: '1px solid rgba(20, 184, 166, 0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--color-accent)', fontSize: 16, flexShrink: 0,
                }}
              >
                ✓
              </div>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>{r.title}</h4>
                <p style={{ fontSize: 13, lineHeight: 1.55, marginTop: 4 }}>{r.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}
