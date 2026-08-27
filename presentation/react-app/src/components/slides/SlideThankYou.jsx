import { motion } from 'framer-motion'

export default function SlideThankYou({ slide }) {
  return (
    <motion.div
      className="thankyou"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="slide-eyebrow"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <span className="dot" /> {slide.eyebrow}
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        Thank you.
      </motion.h1>

      <motion.p
        className="tag"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        I would welcome the opportunity to discuss how my DEM and multiscale modelling
        experience could contribute to the <strong style={{ color: 'var(--color-text)' }}>Groeien met Groen Staal</strong> project.
      </motion.p>

      <motion.div
        className="contact"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
      >
        <span className="chip">📧 tonguekevin00@gmail.com</span>
        <span className="chip">📱 +33 6 98 06 37 69</span>
        <span className="chip warm">Saint-Étienne, France → Delft, NL</span>
        <span className="chip blue">Available October 2026</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        style={{
          marginTop: 40,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          color: 'var(--color-text-muted)',
          fontSize: 12,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        <div>Kevin Tongue · PhD Application</div>
        <div>Machines &amp; Materials Interactions · TU Delft</div>
        <div style={{ color: 'var(--color-text-muted)', textTransform: 'none', letterSpacing: 0, fontSize: 11, marginTop: 6 }}>
          Use ← → keys, or the dots below, to navigate.
        </div>
      </motion.div>
    </motion.div>
  )
}
