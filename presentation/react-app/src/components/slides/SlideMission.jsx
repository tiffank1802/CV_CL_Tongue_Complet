import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const objectives = [
  {
    n: '01',
    title: 'Model the flow',
    desc: 'Develop and validate a DEM simulation that captures scrap behaviour through handling, transport and furnace infeed.',
  },
  {
    n: '02',
    title: 'Understand segregation',
    desc: 'Investigate how scrap size, shape, density and heterogeneity drive segregation and discharge dynamics.',
  },
  {
    n: '03',
    title: 'Optimise the recipe',
    desc: 'Analyse how different scrap recipes and loading strategies affect process performance and EAF stability.',
  },
  {
    n: '04',
    title: 'Design the sequence',
    desc: 'Design optimised discharge sequences to improve efficiency, cut energy use, and minimise equipment wear.',
  },
  {
    n: '05',
    title: 'Deliver to industry',
    desc: 'Translate modelling results into practical, implementable recommendations for Tata Steel EAF operations.',
  },
]

export default function SlideMission({ slide }) {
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

      <motion.div className="mission-statement" variants={item}>
        The project asks a deceptively simple question — <span className="accent">can we predict, and then design,
        the way scrap reaches the furnace?</span> — and answers it with a particle-based simulation grounded in
        Tata Steel industrial data.
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 }}>
        {objectives.map((o) => (
          <motion.div
            key={o.n}
            variants={item}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 18 }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                color: 'var(--color-accent)',
                letterSpacing: '0.1em',
              }}
            >
              {o.n}
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>{o.title}</h4>
            <p style={{ fontSize: 12.5, lineHeight: 1.5 }}>{o.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
