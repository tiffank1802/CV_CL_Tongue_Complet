import { useEffect, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import './App.css'

import { slides } from './slides/data.jsx'
import Background from './components/Background.jsx'
import Navigation from './components/Navigation.jsx'
import ProgressBar from './components/ProgressBar.jsx'
import SlideTitle from './components/slides/SlideTitle.jsx'
import SlideContext from './components/slides/SlideContext.jsx'
import SlideMission from './components/slides/SlideMission.jsx'
import SlideApproach from './components/slides/SlideApproach.jsx'
import SlideProfile from './components/slides/SlideProfile.jsx'
import SlideJourney from './components/slides/SlideJourney.jsx'
import SlideExperience from './components/slides/SlideExperience.jsx'
import SlideSkills from './components/slides/SlideSkills.jsx'
import SlideAlignment from './components/slides/SlideAlignment.jsx'
import SlideMotivation from './components/slides/SlideMotivation.jsx'
import SlideThankYou from './components/slides/SlideThankYou.jsx'

const slideComponents = {
  title: SlideTitle,
  context: SlideContext,
  mission: SlideMission,
  approach: SlideApproach,
  profile: SlideProfile,
  journey: SlideJourney,
  experience: SlideExperience,
  skills: SlideSkills,
  alignment: SlideAlignment,
  motivation: SlideMotivation,
  thankyou: SlideThankYou,
}

function App() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  const total = slides.length
  const current = slides[index]
  const SlideComponent = slideComponents[current.type]

  const goTo = useCallback(
    (i) => {
      setDirection(i > index ? 1 : -1)
      setIndex(((i % total) + total) % total)
    },
    [index, total],
  )

  const next = useCallback(() => {
    setDirection(1)
    setIndex((i) => (i + 1) % total)
  }, [total])

  const prev = useCallback(() => {
    setDirection(-1)
    setIndex((i) => (i - 1 + total) % total)
  }, [total])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        prev()
      } else if (e.key === 'Home') {
        goTo(0)
      } else if (e.key === 'End') {
        goTo(total - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, goTo, total])

  const variants = {
    enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
  }

  return (
    <div className="app">
      <Background />

      <div className="stage">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={index}
            className="slide"
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <SlideComponent slide={current} index={index} total={total} goTo={goTo} />
          </motion.div>
        </AnimatePresence>
      </div>

      <Navigation
        current={index}
        total={total}
        labels={slides.map((s) => s.shortLabel || s.title)}
        onSelect={goTo}
        onPrev={prev}
        onNext={next}
      />

      <ProgressBar current={index} total={total} />
    </div>
  )
}

export default App
