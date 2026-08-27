import { motion } from 'framer-motion'
import ScrapVisual from '../visuals/ScrapVisual.jsx'

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }),
}

export default function SlideTitle({ slide }) {
  return (
    <div className="title-slide">
      <div className="left">
        <motion.div className="pre-title" variants={fadeUp} initial="hidden" animate="show" custom={0}>
          {slide.eyebrow}
        </motion.div>

        <motion.h1 variants={fadeUp} initial="hidden" animate="show" custom={1}>
          {slide.titleTop}<br />
          <span className="accent">{slide.titleAccent}</span><br />
          {slide.titleBottom}
        </motion.h1>

        <motion.p className="desc" variants={fadeUp} initial="hidden" animate="show" custom={2}>
          {slide.description}
        </motion.p>

        <motion.div className="title-meta" variants={fadeUp} initial="hidden" animate="show" custom={3}>
          {slide.tags.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </motion.div>

        <motion.div className="title-author" variants={fadeUp} initial="hidden" animate="show" custom={4}>
          <div className="name">{slide.author}</div>
          <div className="role">{slide.role}</div>
        </motion.div>
      </div>

      <motion.div
        className="title-right"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        <ScrapVisual />
      </motion.div>
    </div>
  )
}
