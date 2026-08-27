import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const skills = [
  {
    label: 'Particle-based modelling (DEM)',
    level: 4,
    badge: 'Core expertise',
    note: 'DEM simulations of heterogeneous particles, contact mechanics, segregation analysis, LIGGGHTS-type tools.',
  },
  {
    label: 'Stochastic & multiscale modelling',
    level: 4,
    badge: 'Core expertise',
    note: 'Markov chains, particle-to-macro coupling, transition probability extraction.',
  },
  {
    label: 'Design of Experiments & sensitivity',
    level: 4,
    badge: 'Core expertise',
    note: 'DoE plans, Monte Carlo sensitivity analysis, benchmarking against reference solutions.',
  },
  {
    label: 'Python scientific stack',
    level: 5,
    badge: 'Daily driver',
    note: 'NumPy, SciPy, PyTorch, OpenCV, object-oriented design, scientific visualisation.',
  },
  {
    label: 'Mechanics & materials',
    level: 4,
    badge: 'Strong foundation',
    note: 'Continuum & contact mechanics, fracture, tribology, microstructural characterisation.',
  },
  {
    label: 'C / C++ & MATLAB',
    level: 3,
    badge: 'Working knowledge',
    note: 'Performance-oriented code, simulation glue, numerical prototyping.',
  },
  {
    label: 'Sensors, signal processing, FMEA',
    level: 3,
    badge: 'Industrial exposure',
    note: 'Vibration & temperature sensors, data acquisition, FMEA-based diagnostics.',
  },
  {
    label: 'English (B2) · French (native)',
    level: 5,
    badge: 'Professional',
    note: 'Excellent written and spoken communication, comfortable in international teams.',
  },
]

export default function SlideSkills({ slide }) {
  return (
    <motion.div className="slide-inner" variants={container} initial="hidden" animate="show">
      <div>
        <motion.div className="slide-eyebrow" variants={item}>
          <span className="dot" /> {slide.eyebrow}
        </motion.div>
        <motion.h2 className="slide-title" variants={item}>
          {slide.title}
        </motion.h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
        {skills.map((s) => (
          <motion.div key={s.label} variants={item} className="skill-row">
            <div className="top">
              <span className="label">{s.label}</span>
              <span className="badge">{s.badge}</span>
            </div>
            <div className="skill-bar">
              <motion.div
                className="skill-bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${(s.level / 5) * 100}%` }}
                transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="note">{s.note}</div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
