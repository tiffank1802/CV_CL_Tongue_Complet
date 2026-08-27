import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const stages = [
  {
    label: 'Scrap data',
    text: 'Industrial scrap characteristics from Tata Steel NL: size distribution, shape, density, material mix.',
  },
  {
    label: 'DEM model',
    text: 'Particle-based simulation of handling, transport, vibratory feeders and EAF infeed.',
  },
  {
    label: 'Validation',
    text: 'Calibration & benchmarking against measured industrial discharge behaviour.',
  },
  {
    label: 'DoE + sensitivity',
    text: 'Design of Experiments and Monte Carlo analysis to map recipe ↔ performance space.',
  },
  {
    label: 'Optimisation',
    text: 'Design of discharge sequences that minimise energy, wear and segregation effects.',
  },
  {
    label: 'Industrial transfer',
    text: 'Practical recommendations directly implementable in EAF operations.',
  },
]

export default function SlideApproach({ slide }) {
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

      <div className="flow">
        {stages.map((s, i) => (
          <motion.div key={s.label} className="flow-step" variants={item}>
            <div className="num">stage {String(i + 1).padStart(2, '0')}</div>
            <h5>{s.label}</h5>
            <p>{s.text}</p>
          </motion.div>
        ))}
      </div>

      <div className="two-col">
        <motion.div className="col" variants={item}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="chip">Method</span>
              <strong style={{ fontSize: 14 }}>Discrete Element Method (DEM)</strong>
            </div>
            <p style={{ fontSize: 13.5 }}>
              Particle-based simulation where every scrap piece is modelled as a discrete
              body interacting through contact forces. Captures size effects, shape effects,
              segregation, jamming and discharge dynamics that continuum models cannot see.
            </p>
          </div>
        </motion.div>
        <motion.div className="col" variants={item}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="chip warm">Coupling</span>
              <strong style={{ fontSize: 14 }}>Stochastic &amp; multiscale analysis</strong>
            </div>
            <p style={{ fontSize: 13.5 }}>
              Particle-scale outputs feed macroscopic descriptors (e.g. segregation,
              discharge profiles). Design of Experiments + Monte Carlo sensitivity
              analysis give a statistically grounded view of the recipe ↔ performance space.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
