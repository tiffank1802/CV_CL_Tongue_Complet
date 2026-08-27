import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const experiences = [
  {
    variant: '',
    where: 'IMT Mines Albi & IMT Mines Saint-Étienne · Master\'s research',
    when: '2026',
    title: 'DEM + Markov chain coupling for granular segregation',
    bullets: [
      'Ran and analysed DEM (LIGGGHTS-type) simulations of heterogeneous particle systems in mixing devices.',
      'Extracted particle-scale transition probabilities from DEM outputs and built an inhomogeneous Markov chain model — microscopic dynamics → macroscopic segregation.',
      'Designed a DoE plan and Monte Carlo sensitivity analysis on particle parameters (size, heterogeneity).',
      'Implemented the whole coupling as an object-oriented Python library.',
    ],
  },
  {
    variant: 'warm',
    where: 'SOPECAM · Engineering internship',
    when: 'May – Sep 2024',
    title: 'Industrial diagnostics & preventive maintenance',
    bullets: [
      'Investigated root causes of pump and equipment failures on industrial printing machines.',
      'Instrumented equipment with vibration and temperature sensors; signal processing + FMEA analysis.',
      'Translated equipment behaviour data into concrete maintenance and operational recommendations.',
    ],
  },
  {
    variant: 'blue',
    where: 'École des Mines de Saint-Étienne · Project',
    when: 'Feb – Jun 2025',
    title: 'Microstructural image segmentation for materials',
    bullets: [
      'Processed and segmented microstructural images (Python, OpenCV, SciPy).',
      'Extracted geometric features and performed statistical characterisation of material phases.',
      'Directly transferable to characterising scrap composition and morphology.',
    ],
  },
  {
    variant: '',
    where: 'Centrale Lyon — ENISE · Project',
    when: '2025 – 2026',
    title: 'Fatigue predictor — Dang Van multiaxial criterion',
    bullets: [
      'Implemented and cross-validated two Python approaches to a multiaxial fatigue criterion.',
      'Benchmarked a cheaper geometric formulation (~160× faster) against a rigorous reference.',
      'Hands-on experience trading off accuracy vs. computational cost — relevant to optimising discharge sequences.',
    ],
  },
]

export default function SlideExperience({ slide }) {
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }}>
        {experiences.map((e, i) => (
          <motion.div key={i} variants={item} className={`exp-card ${e.variant}`}>
            <div className="head">
              <div>
                <div className="where">{e.where}</div>
                <h4 style={{ marginTop: 6 }}>{e.title}</h4>
              </div>
              <div className="when">{e.when}</div>
            </div>
            <ul>
              {e.bullets.map((b, j) => (
                <li key={j}>{b}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
