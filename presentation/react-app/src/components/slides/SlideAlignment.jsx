import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const requirements = [
  {
    label: 'MSc in Mechanical / Civil / Chemical / Materials Engineering or related',
    match: 'Direct',
    response:
      'Double degree in Mechanical Engineering + Master 2 in Numerical Solid Mechanics (Centrale Lyon — ENISE).',
  },
  {
    label: 'Demonstrable experience with DEM or other particle-based methods',
    match: 'Strong match',
    response:
      'Master\'s research on DEM + Markov chain coupling for granular segregation at IMT Mines Albi / Saint-Étienne.',
  },
  {
    label: 'Preferably experience with experiments and/or scrap characterisation',
    match: 'Adjacent',
    response:
      'Microstructural image segmentation for materials characterisation + vibration/temperature sensor instrumentation on industrial equipment.',
  },
  {
    label: 'Demonstrable affinity with industry-related research',
    match: 'Strong match',
    response:
      'SOPECAM industrial diagnostics internship, FMEA-based recommendations, and current work directly tied to industrial mixer behaviour.',
  },
  {
    label: 'Excellent written & spoken English, collaborative mindset',
    match: 'Direct',
    response:
      'B2 certified, native French, written & spoken communication in international teams — comfortable in cross-disciplinary collaboration.',
  },
  {
    label: 'Work within Machines & Materials Interactions (modelling + experiments + design)',
    match: 'Strong match',
    response:
      'Combined training in mechanics, computational modelling, design optimisation methods and physical instrumentation — exactly the section\'s profile.',
  },
]

export default function SlideAlignment({ slide }) {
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

      <div className="align-grid">
        {requirements.map((r, i) => (
          <motion.div key={i} variants={item} className="align-card">
            <span className="match">{r.match}</span>
            <h5>{r.label}</h5>
            <div className="req">↳ What the vacancy asks</div>
            <div className="resp" style={{ color: 'var(--color-text)' }}>{r.response}</div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
