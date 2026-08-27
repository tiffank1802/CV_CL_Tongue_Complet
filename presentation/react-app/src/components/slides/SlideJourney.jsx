import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
}
const item = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const steps = [
  {
    year: '2020 – 2023',
    title: 'Engineering cycle — Mechanical Engineering',
    where: 'ENSPY — University of Yaoundé I, Cameroon',
    desc: 'Foundations in continuum mechanics, manufacturing processes, applied thermodynamics and numerical analysis. First serious exposure to engineering for industry.',
  },
  {
    year: '2023 – 2026',
    title: 'Double degree — Centrale Lyon & ENISE',
    where: 'Saint-Étienne, France',
    desc: 'Mechanical engineering diploma combined with a Master 2 in Numerical Solid Mechanics: FEM, contact mechanics & tribology, fracture, uncertainty quantification, Design of Experiments, scientific ML.',
  },
  {
    year: '2024',
    title: 'SOPECAM — industrial diagnostics internship',
    where: 'Yaoundé, Cameroon',
    desc: 'Investigated pump and equipment failures on industrial printing machinery, instrumented with vibration and temperature sensors, FMEA-based recommendations.',
  },
  {
    year: '2025 – 2026',
    title: 'Research & academic projects',
    where: 'Centrale Lyon · Mines Saint-Étienne',
    desc: 'Image segmentation for materials characterisation, Dang Van fatigue predictor (160× speedup), and currently: DEM + Markov chain coupling for granular segregation at IMT Mines Albi / Saint-Étienne.',
  },
  {
    year: '2026 →',
    title: 'PhD — Particle-based modelling of scrap handling',
    where: 'TU Delft · GGS consortium · Tata Steel NL',
    desc: 'Bring everything together: industrial DEM modelling, multiscale analysis and design of optimised discharge strategies for green steel production.',
  },
]

export default function SlideJourney({ slide }) {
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

      <div className="two-col">
        <motion.div className="col" variants={item}>
          <div className="timeline">
            {steps.map((s) => (
              <div key={s.year} className="timeline-item">
                <div className="timeline-year">{s.year}</div>
                <div className="timeline-title">{s.title}</div>
                <div className="timeline-sub">{s.where}</div>
                <div className="timeline-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className="col" variants={item} style={{ justifyContent: 'center' }}>
          <div
            className="card"
            style={{
              background: 'linear-gradient(180deg, rgba(99,102,241,0.06) 0%, rgba(99,102,241,0.02) 100%)',
              borderColor: 'rgba(99, 102, 241, 0.2)',
            }}
          >
            <h4 style={{ fontSize: 16, marginBottom: 10, color: 'var(--color-text)' }}>
              A coherent thread, not a CV
            </h4>
            <p style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              Every step in this journey converges on the same problem family:
              <strong style={{ color: 'var(--color-accent-3)' }}> particle systems, mechanics
              and industrial decision-making</strong>. From manufacturing process courses in
              Yaoundé, to image-based materials characterisation in Saint-Étienne, to vibration
              diagnostics on real machines, to DEM simulations of segregation — I have been
              preparing, often without naming it, for exactly this PhD.
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <span className="chip">Continuum mechanics</span>
              <span className="chip">FEM</span>
              <span className="chip warm">DEM</span>
              <span className="chip blue">Stochastic modelling</span>
              <span className="chip">DoE</span>
              <span className="chip muted">Sensors &amp; FMEA</span>
            </div>
          </div>

          <div className="quote">
            "I want to spend four years on a problem that matters, with a method I love,
            alongside people who care about both rigour and impact."
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
