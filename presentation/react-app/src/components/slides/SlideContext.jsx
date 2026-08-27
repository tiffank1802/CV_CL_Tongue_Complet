import { motion } from 'framer-motion'
import StatBlock from '../visuals/StatBlock.jsx'
import DemFlow from '../visuals/DemFlow.jsx'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

export default function SlideContext({ slide }) {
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            <StatBlock value="~7%" label="Global CO₂ from steel" sub="~2.6 Gt CO₂ / year" accent="orange" />
            <StatBlock value="~30%" label="EAF share, EU target 2050" sub="Scrap-based route" accent="teal" />
            <StatBlock value="4 yrs" label="Fully-funded PhD" sub="National Growth Fund" accent="blue" />
          </div>

          <div className="card">
            <h4 style={{ fontSize: 16, marginBottom: 10, color: 'var(--color-text)' }}>
              The bottleneck is not the furnace — it is what happens before the furnace.
            </h4>
            <p style={{ fontSize: 14, lineHeight: 1.65 }}>
              Modern Electric Arc Furnaces can melt scrap very efficiently. The real industrial
              challenge is <strong style={{ color: 'var(--color-accent-2)' }}>upstream</strong>:
              how heterogeneous scrap — varying in size, shape, density and material — flows
              through yards, conveyors and vibratory feeders before it ever reaches the EAF.
              Poorly controlled infeed means higher energy use, more wear, and unstable arcs.
            </p>
          </div>
        </motion.div>

        <motion.div className="col" variants={item}>
          <div
            style={{
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--color-border)',
              background: 'rgba(255,255,255,0.02)',
            }}
          >
            <DemFlow height={260} density={90} />
          </div>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 4 }}>
            Schematic: heterogeneous scrap particles moving through a conveyor,
            vibratory feeder and into an EAF.
          </p>

          <div className="card" style={{ background: 'rgba(245, 158, 11, 0.05)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 18 }}>⚡</span>
              <strong style={{ fontSize: 14, color: 'var(--color-accent-2)' }}>Why particle-based modelling?</strong>
            </div>
            <p style={{ fontSize: 13.5 }}>
              Discrete Element Method (DEM) resolves the motion of every individual scrap
              particle. It is the right scale to study segregation, jamming and discharge
              patterns — and the only one that can be directly coupled with industrial data
              from Tata Steel Netherlands.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
