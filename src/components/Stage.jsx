// Pinned scroll stage: hero + one chapter per signature dish. The 3D thali flips between them,
// the background eases to a colour per chapter with a giant word behind the thali.
import { lazy, Suspense, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent } from 'framer-motion'
import { chapters, HERO_BG, heroText, STORES_URL, MENU_URL } from '../data'
import { STEPS, stepValue } from '../three/step'
import { Arrow } from './Layout'

const ThaliScene = lazy(() => import('../three/ThaliScene'))
const COLORS = [HERO_BG, ...chapters.map((c) => c.color)]
const SOFT = [0.22, 1, 0.36, 1]

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function colorAt(q) {
  const k = Math.min(Math.floor(q), STEPS - 1)
  const t = Math.min(q - k, 1)
  const a = hex(COLORS[k]), b = hex(COLORS[k + 1])
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`
}

export default function Stage() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.round(stepValue(v))))
  const bg = useTransform(scrollYProgress, (v) => colorAt(stepValue(v)))
  const heroOpacity = useTransform(scrollYProgress, (v) => 1 - Math.min(stepValue(v) / 0.45, 1))
  const heroY = useTransform(scrollYProgress, (v) => Math.min(stepValue(v), 1) * -120)
  const ch = chapters[active - 1]

  return (
    <section className="stage" ref={ref} style={{ height: `${(STEPS + 1) * 100}vh` }}>
      <span id="dishes" className="stage-anchor" />
      <motion.div className="stage-sticky" style={{ backgroundColor: bg, '--ink': ch ? ch.ink : '#2c1503', '--ink-inv': ch && ch.ink === '#ffffff' ? '#2c1503' : '#ffffff' }}>
        {/* giant word behind the thali */}
        <div className="giant-word-wrap" aria-hidden>
          <AnimatePresence mode="popLayout">
            {ch && (
              <motion.div key={ch.word} className="giant-word" style={{ '--stroke': ch.wordInk }}>
                {ch.word.split('').map((l, i) => (
                  <motion.span key={i} initial={{ y: '110%', rotate: 8 }} animate={{ y: 0, rotate: 0 }} exit={{ y: '-110%', rotate: -8 }} transition={{ duration: 0.7, delay: i * 0.04, ease: SOFT }}>
                    {l}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div className="hero-glow" style={{ opacity: heroOpacity }} aria-hidden />
        <div className="stage-sheen" aria-hidden />
        <div className="stage-canvas">
          <Suspense fallback={null}><ThaliScene progress={scrollYProgress} /></Suspense>
        </div>

        {/* hero copy */}
        <motion.div className="hero-copy" style={{ opacity: heroOpacity, y: heroY, pointerEvents: active === 0 ? 'auto' : 'none' }}>
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: SOFT }}>
            <span className="veg" aria-hidden /> 100% Pure Veg <i className="city" /><span className="city">India's No. 1 Kulcha Brand</span>
          </motion.p>
          <h1 className="hero-h1">
            {['Kulcha Khao,', 'Baaki Sab', 'Bhool Jao.'].map((l, i) => (
              <span className="line-mask" key={l}>
                <motion.span className={`d-block ${i > 0 ? 'accent' : ''}`} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.4 + i * 0.1, duration: 1, ease: SOFT }}>{l}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero-p" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8, ease: SOFT }}>
            {heroText}
          </motion.p>
          <motion.div className="d-flex flex-wrap gap-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.8, ease: SOFT }}>
            <a href={STORES_URL} target="_blank" rel="noreferrer" className="btn-red">Find a store near you <Arrow /></a>
            <a href="#menu" className="btn-line">See the menu</a>
          </motion.div>
          <motion.div className="hero-scroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 0.8 }}>
            <span className="scroll-cue" /> Scroll to taste
          </motion.div>
        </motion.div>

        {/* chapter copy */}
        <AnimatePresence mode="wait">
          {ch && (
            <motion.div key={ch.word} className="chapter-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="chapter-top">
                <span className="small-label">Signature plates</span>
                <span className="counter">{String(active).padStart(2, '0')} <i>/ {String(STEPS).padStart(2, '0')}</i></span>
              </div>
              <div className="chapter-bottom">
                <motion.div className="chapter-text" initial={{ y: 30 }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: SOFT }}>
                  <h2>{ch.title}</h2>
                  <p>{ch.text}</p>
                </motion.div>
                <div className="chapter-actions">
                  <a href={MENU_URL} target="_blank" rel="noreferrer" className="btn-chip">See full menu <Arrow /></a>
                  <div className="bars">{chapters.map((c, i) => <span key={c.word} className={i < active ? 'on' : ''} />)}</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
