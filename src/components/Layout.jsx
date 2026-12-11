// Page-wide pieces: smooth scroll, preloader, header, shared animation helpers.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Lenis from 'lenis'
import { motion, AnimatePresence, useInView, useScroll, useTransform, animate } from 'framer-motion'
import { nav, LOGO, email, INSTAGRAM, FRANCHISE_URL } from '../data'

const EASE = [0.76, 0, 0.24, 1]
const SOFT = [0.22, 1, 0.36, 1]

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09, anchors: true })
    let id
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    window.__lenis = lenis
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [])
}

export const Arrow = ({ className = '' }) => (
  <svg className={`arrow ${className}`} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
)

/** Text lines that slide up from behind a mask when scrolled into view. */
export function Lines({ lines, delay = 0, inView = false, className = '' }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.5 })
  const go = inView ? seen : true
  return (
    <span ref={ref} className={className}>
      {lines.map((l, i) => (
        <span className="line-mask" key={i}>
          <motion.span className="d-block" initial={{ y: '110%' }} animate={go ? { y: 0 } : {}} transition={{ duration: 1.05, delay: delay + i * 0.09, ease: SOFT }}>
            {l}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function Fade({ children, delay = 0, className = '', y = 30 }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, delay, ease: SOFT }}>
      {children}
    </motion.div>
  )
}

/** Flips up out of the page in 3D the first time it scrolls into view. */
export function Reveal3D({ children, delay = 0, className = '', from = 45 }) {
  return (
    <motion.div
      className={className}
      style={{ transformOrigin: '50% 100%' }}
      initial={{ opacity: 0, rotateX: from, y: 70, transformPerspective: 1200 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.1, delay, ease: SOFT }}
    >
      {children}
    </motion.div>
  )
}

/** Leans back in 3D and straightens up as it scrolls towards the middle of the screen. */
export function ScrollTilt({ children, className = '', max = 22 }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [max, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1])
  const y = useTransform(scrollYProgress, [0, 1], [80, 0])
  return (
    <div ref={ref} className={className} style={{ perspective: 1600 }}>
      <motion.div style={{ rotateX, scale, y, transformOrigin: '50% 0%' }}>{children}</motion.div>
    </div>
  )
}

export function Counter({ value, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 2, ease: SOFT, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, value])
  return <span ref={ref}>{n}{suffix}</span>
}

const PRE_WORDS = ['Amritsari', 'Tawa', 'Vada', 'Bheega', 'Garlic']

/** Calls fn once the 3D stage has drawn (see ThaliScene), or after a short timeout at most. */
function whenStageReady(fn) {
  let fired = false
  const go = () => { if (fired) return; fired = true; window.removeEventListener('stage-ready', go); setTimeout(fn, 200) }
  if (window.__stageReady) return go()
  window.addEventListener('stage-ready', go)
  setTimeout(go, 3000)
}

/**
 * Tandoor-dark intro: the logo sharpens into view, a word ticker runs through the kulchas while a
 * hairline bar fills, then the dark panel and a yellow curtain wipe upwards to reveal the site.
 */
export function Preloader({ onReady, onDone }) {
  const [n, setN] = useState(0)
  // mount the site underneath at ~40% so the heavy 3D setup is done before the curtain lifts
  const readyRef = useRef(false)
  useEffect(() => {
    if (n >= 40 && !readyRef.current) { readyRef.current = true; onReady?.() }
  }, [n, onReady])
  useEffect(() => {
    const c = animate(0, 100, { duration: 2.4, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setN(Math.round(v)), onComplete: () => whenStageReady(onDone) })
    return () => c.stop()
  }, [onDone])
  const word = PRE_WORDS[Math.min(Math.floor(n / 20), PRE_WORDS.length - 1)]
  return (
    <motion.div className="preloader" exit={{ opacity: 1 }} transition={{ duration: 1.35 }}>
      <motion.div className="pre-curtain" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 1, delay: 0.3, ease: EASE }} />
      <motion.div className="pre-panel" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.95, ease: EASE }}>
        <div className="pre-glow" />
        <motion.div className="pre-center" exit={{ y: -60, opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <motion.img
            src={LOGO} alt="" className="pre-logo"
            initial={{ opacity: 0, scale: 0.92, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, ease: SOFT }}
          />
          <motion.p className="pre-line" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9, ease: SOFT }}>
            Hot off the tawa:
            <span className="pre-word">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={word} className="accent" initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '-105%' }} transition={{ duration: 0.55, ease: SOFT }}>{word}</motion.span>
              </AnimatePresence>
            </span>
          </motion.p>
        </motion.div>
        <motion.div className="pre-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.2, duration: 0.8 }}>
          <span>Koolchaas <i>·</i> Since 2018</span>
          <span>100% Pure Veg <i>·</i> Open kitchen</span>
          <span className="pre-num">{String(n).padStart(3, '0')}</span>
        </motion.div>
        <div className="pre-bar"><span style={{ transform: `scaleX(${n / 100})` }} /></div>
      </motion.div>
    </motion.div>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  useEffect(() => { if (open) window.__lenis?.stop(); else window.__lenis?.start() }, [open])
  return (
    <>
      <motion.header className="site-header" initial={{ y: -90 }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: SOFT }}>
        <div className="nav-pill">
          <a href="#top" className="logo" aria-label="Koolchaas home"><img src={LOGO} alt="Koolchaas" /></a>
          <nav className="d-none d-md-flex">
            {nav.map((n) => <a key={n.label} href={n.href} className="nav-a">{n.label}</a>)}
          </nav>
          <a href={FRANCHISE_URL} target="_blank" rel="noreferrer" className="btn-yellow sm d-none d-md-inline-flex">Own a franchise <Arrow /></a>
          <button className="menu-btn d-md-none" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>
            <span className={open ? 'x' : ''} />
          </button>
        </div>
      </motion.header>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="menu-overlay" initial={{ clipPath: 'circle(0% at 90% 5%)' }} animate={{ clipPath: 'circle(150% at 90% 5%)' }} exit={{ clipPath: 'circle(0% at 90% 5%)' }} transition={{ duration: 0.8, ease: EASE }}>
              <nav>
                {[...nav, { label: 'Contact', href: '#contact' }].map((n, i) => (
                  <div className="line-mask" key={n.label}>
                    <motion.a href={n.href} onClick={() => setOpen(false)} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: SOFT }}>{n.label}</motion.a>
                  </div>
                ))}
              </nav>
              <div className="menu-foot">
                <a href={`mailto:${email}`}>{email}</a>
                <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram @koolchaas01</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
