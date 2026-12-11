// Page-wide pieces: smooth scroll, custom cursor, magnetic buttons, preloader, header + menu, reveal helpers.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Lenis from 'lenis'
import { motion, AnimatePresence, useInView, useMotionValue, useSpring, useScroll, animate } from 'framer-motion'
import { nav, LOGO, KULCHA_TOP, email, INSTAGRAM, address, STORES_URL } from '../data'

export const EASE = [0.76, 0, 0.24, 1]
export const SOFT = [0.22, 1, 0.36, 1]
const TOUCH = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.085, anchors: true })
    let id
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    window.__lenis = lenis
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [])
}

export const Arrow = ({ className = '' }) => (
  <svg className={`arrow ${className}`} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/** A dot that trails the pointer; grows into a ring over links, or a labelled disc over [data-cursor] items. */
export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.4 })
  const [state, setState] = useState({ hover: false, label: '' })
  useEffect(() => {
    if (TOUCH) return
    const move = (e) => { x.set(e.clientX); y.set(e.clientY) }
    const check = (el) => {
      const t = el?.closest?.('a, button, [data-cursor], input, textarea')
      const label = t?.dataset?.cursor || ''
      setState((s) => (s.hover === !!t && s.label === label ? s : { hover: !!t, label }))
    }
    const over = (e) => check(e.target)
    // content slides under a still pointer while scrolling, so look again
    const scroll = () => check(document.elementFromPoint(x.get(), y.get()))
    const leave = () => { x.set(-100); y.set(-100); check(null) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    window.addEventListener('scroll', scroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    document.documentElement.classList.add('has-cursor')
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('scroll', scroll)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [x, y])
  if (TOUCH) return null
  return (
    <motion.div className={`cursor ${state.hover ? 'hover' : ''} ${state.label ? 'label' : ''}`} style={{ x: sx, y: sy }} aria-hidden>
      <span>{state.label}</span>
    </motion.div>
  )
}

/** Pulls its child towards the pointer while hovered. */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const x = useSpring(0, { stiffness: 180, damping: 14 })
  const y = useSpring(0, { stiffness: 180, damping: 14 })
  const move = (e) => {
    if (TOUCH) return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  return (
    <motion.div className={`magnetic ${className}`} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.div>
  )
}

/** Text lines that slide up from behind a mask when scrolled into view. */
export function Lines({ lines, delay = 0, className = '' }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  return (
    <span ref={ref} className={className}>
      {lines.map((l, i) => (
        <span className="line-mask" key={i}>
          <motion.span className="d-block" initial={{ y: '115%', rotate: 3 }} animate={seen ? { y: 0, rotate: 0 } : {}} transition={{ duration: 1.1, delay: delay + i * 0.08, ease: SOFT }}>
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

export function Counter({ value, suffix = '', pad = 2 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 2.2, ease: SOFT, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, value])
  return <span ref={ref}>{String(n).padStart(pad, '0')}{suffix}</span>
}

/** Calls fn once the hero 3D has drawn, or after a short timeout at most. */
function whenStageReady(fn) {
  let fired = false
  const go = () => { if (fired) return; fired = true; window.removeEventListener('stage-ready', go); setTimeout(fn, 150) }
  if (window.__stageReady) return go()
  window.addEventListener('stage-ready', go)
  setTimeout(go, 3000)
}

/** The kulcha "bakes" from pale dough to golden while the counter runs, then the screen splits open. */
export function Preloader({ onReady, onDone }) {
  const [n, setN] = useState(0)
  const readyRef = useRef(false)
  useEffect(() => {
    if (n >= 35 && !readyRef.current) { readyRef.current = true; onReady?.() }
  }, [n, onReady])
  useEffect(() => {
    const c = animate(0, 100, { duration: 2.6, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setN(Math.round(v)), onComplete: () => whenStageReady(onDone) })
    return () => c.stop()
  }, [onDone])
  const k = n / 100
  return (
    <motion.div className="preloader" exit={{ opacity: 1 }} transition={{ duration: 1.3 }}>
      <motion.div className="pre-half top" exit={{ y: '-100%' }} transition={{ duration: 1.1, ease: EASE, delay: 0.15 }} />
      <motion.div className="pre-half bottom" exit={{ y: '100%' }} transition={{ duration: 1.1, ease: EASE, delay: 0.15 }} />
      <motion.div className="pre-content" exit={{ opacity: 0, scale: 1.15 }} transition={{ duration: 0.6, ease: EASE }}>
        <div className="pre-kulcha" style={{ filter: `saturate(${0.1 + k}) brightness(${1.5 - k * 0.5}) contrast(${0.8 + k * 0.2})`, transform: `rotate(${k * 160}deg) scale(${0.85 + k * 0.15})` }}>
          <img src={KULCHA_TOP} alt="" />
          <span className="pre-glow" style={{ opacity: k }} />
        </div>
        <div className="pre-copy">
          <img src={LOGO} alt="Koolchaas" className="pre-logo" />
          <p>{n < 40 ? 'Kneading the dough' : n < 75 ? 'Into the tandoor' : 'Adding the makhan'}…</p>
        </div>
        <span className="pre-num">{String(n).padStart(3, '0')}</span>
      </motion.div>
    </motion.div>
  )
}

/** Thin progress line along the top of the page. */
function ScrollLine() {
  const { scrollYProgress } = useScroll()
  return <motion.div className="scroll-line" style={{ scaleX: scrollYProgress }} />
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(0)
  useEffect(() => { if (open) window.__lenis?.stop(); else window.__lenis?.start() }, [open])
  return (
    <>
      <ScrollLine />
      <motion.header className="site-header" initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.3, ease: SOFT }}>
        <button className={`menu-btn ${open ? 'x' : ''}`} onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          <span className="menu-lines"><i /><i /></span>
          <span className="menu-word">{open ? 'Close' : 'Menu'}</span>
        </button>
        <a href="#top" className="logo" aria-label="Koolchaas home"><img src={LOGO} alt="Koolchaas" /></a>
        <div className="head-right">
          <a href={STORES_URL} target="_blank" rel="noreferrer" className="head-pill"><span className="live-dot" /> <span className="d-none d-sm-inline">Find a store</span><span className="d-sm-none">Stores</span></a>
        </div>
      </motion.header>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="menu-overlay" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(100% 0 0 0)' }} transition={{ duration: 0.9, ease: EASE }}>
              <nav className="menu-nav">
                {nav.map((n, i) => (
                  <div className="line-mask" key={n.label}>
                    <motion.a href={n.href} onClick={() => setOpen(false)} onMouseEnter={() => setHover(i)} className={hover === i ? 'on' : ''} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.3 + i * 0.06, duration: 0.8, ease: SOFT }}>
                      <small>{String(i + 1).padStart(2, '0')}</small>{n.label}
                    </motion.a>
                  </div>
                ))}
              </nav>
              <div className="menu-preview d-none d-lg-block">
                <AnimatePresence mode="popLayout">
                  <motion.img key={nav[hover].img} src={nav[hover].img} alt="" initial={{ clipPath: 'inset(100% 0 0 0)', scale: 1.2 }} animate={{ clipPath: 'inset(0% 0 0 0)', scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }} />
                </AnimatePresence>
              </div>
              <motion.div className="menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                <a href={`mailto:${email}`}>{email}</a>
                <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram @koolchaas01</a>
                <span>{address}</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
