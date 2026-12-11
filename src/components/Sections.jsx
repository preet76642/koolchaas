import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, useInView } from 'framer-motion'
import {
  anatomy, kulchas, curries, meals, featured, menu, menuTabs, stats, reasons, stores, footerLinks, email, address,
  STOREFRONT, INSTAGRAM, MENU_URL, FRANCHISE_URL, STORES_URL, ABOUT_URL, SITE,
} from '../data'
import { Arrow, Lines, Fade, Counter, SOFT } from './Layout'
import { anatomyStep, layerAt } from '../three/anatomyStep'
import KulchaGame from './KulchaGame'

const HeroScene = lazy(() => import('../three/HeroScene'))
const AnatomyScene = lazy(() => import('../three/AnatomyScene'))
const MealScene = lazy(() => import('../three/MealScene'))

/** Mounts a 3D scene once it nears the viewport and pauses it while off screen. */
function Scene3D({ Comp, className, ...props }) {
  const ref = useRef(null)
  const near = useInView(ref, { margin: '300px 0px' })
  const mounted = useInView(ref, { margin: '1400px 0px', once: true })
  return (
    <div ref={ref} className={className}>
      {mounted && <Suspense fallback={null}><Comp active={near} running={near} {...props} /></Suspense>}
    </div>
  )
}

/** Small label above a heading. */
const Label = ({ children }) => <p className="label">{children}</p>

/* ================= Hero: headline on the left, the kulcha on the right ================= */
export function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const on = useInView(ref)
  return (
    <section className="hero" ref={ref} id="top">
      <div className="hero-glow" aria-hidden />
      <div className="hero-canvas"><Suspense fallback={null}><HeroScene progress={scrollYProgress} running={on} /></Suspense></div>
      <motion.div className="wrap hero-in" style={{ y: textY, opacity: fade }}>
        <div className="hero-copy">
          <Label>Mera wala kulcha · Since 2018</Label>
          <h1 className="hero-h"><Lines delay={0.1} lines={[<span key="k"><em>Kulcha</em> khao,</span>, 'baaki sab', 'bhool jao.']} /></h1>
          <motion.p className="hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: SOFT }}>
            India's No. 1 kulcha brand. Stuffed, layered and baked crisp, served with love at 7 outlets.
          </motion.p>
          <motion.div className="hero-cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.9, ease: SOFT }}>
            <a href="#featured" className="kbtn kbtn-primary">Explore the menu <Arrow /></a>
            <a href="#visit" className="kbtn kbtn-line">Find a store</a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

/* ================= Story: one compact strip ================= */
export function Intro() {
  return (
    <section className="story" id="story">
      <div className="wrap story-in">
        <div className="story-copy">
          <Label>Our story</Label>
          <p>Since 2018, one tawa and one belief: a kulcha should be flavourful, and made in a kitchen you can trust.</p>
          <a href={ABOUT_URL} target="_blank" rel="noreferrer" className="link">Read our story <Arrow /></a>
        </div>
        <div className="story-stats">
          {stats.filter((s) => s.label !== 'Years').map((s) => (
            <div key={s.label}>
              <span className="num"><Counter value={s.value} suffix={s.suffix} pad={1} /></span>
              <span className="cap">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ================= Anatomy ================= */
export function Anatomy() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(-1)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(anatomyStep(v).active))
  const go = (i) => {
    const el = ref.current
    const top = el.getBoundingClientRect().top + window.scrollY
    const target = top + layerAt(i) * (el.offsetHeight - window.innerHeight)
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.2 })
    else window.scrollTo({ top: target, behavior: 'smooth' })
  }
  return (
    <section className="anatomy" id="anatomy" ref={ref}>
      <div className="anatomy-sticky">
        <Scene3D Comp={AnatomyScene} progress={scrollYProgress} className="anatomy-canvas" />
        <div className="anatomy-panel">
          <Label>Anatomy of a kulcha</Label>
          <h2 className="h2">What makes it Koolchaas?</h2>
          <ol className="layers">
            {anatomy.map((a, i) => (
              <li key={a.name} className={i === active ? 'on' : ''}>
                <button onClick={() => go(i)} aria-current={i === active}>
                  <span>{String(i + 1).padStart(2, '0')}</span>{a.name}
                </button>
                <div className="layer-body"><p>{a.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ================= Featured: one dish, big, on its own colour ================= */
const FEAT_MS = 5500
export function Featured() {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [paused, setPaused] = useState(false)
  const box = useRef(null)
  const visible = useInView(box, { amount: 0.35 })
  const run = visible && !paused
  const dish = featured[i]
  const go = (n, d) => { setDir(d); setI((n + featured.length) % featured.length) }
  useEffect(() => {
    if (!run) return
    const t = setTimeout(() => go(i + 1, 1), FEAT_MS)
    return () => clearTimeout(t)
  }, [run, i])
  return (
    <section className="feat" id="featured" ref={box} style={{ '--fc': dish.color }} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="feat-word" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={dish.word} initial={{ y: '40%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-40%', opacity: 0 }} transition={{ duration: 0.8, ease: SOFT }}>{dish.word}</motion.span>
        </AnimatePresence>
      </div>
      <div className="feat-stage">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.img key={dish.img} src={dish.img} alt={`${dish.name}, ${dish.tag.toLowerCase()}`} className="feat-img" custom={dir}
            variants={{
              enter: (d) => ({ x: `${d * 60}%`, rotate: d * 40, opacity: 0, scale: 0.8 }),
              center: { x: 0, rotate: 0, opacity: 1, scale: 1 },
              exit: (d) => ({ x: `${-d * 60}%`, rotate: -d * 40, opacity: 0, scale: 0.8 }),
            }}
            initial="enter" animate="center" exit="exit" transition={{ duration: 0.9, ease: SOFT }} draggable="false" />
        </AnimatePresence>
        <span className="badge b1"><b>100%</b>pure veg</span>
        <span className="badge b2"><b>{dish.kind}</b>{dish.tag}</span>
      </div>
      <div className="wrap feat-bar">
        <div className="feat-info">
          <p className="label">Featured · {String(i + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={dish.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: SOFT }}>
              <h2>{dish.name}</h2>
              <p>{dish.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="feat-nav">
          <div className="feat-thumbs">
            {featured.map((f, n) => (
              <button key={f.name} className={n === i ? 'on' : ''} onClick={() => go(n, n > i ? 1 : -1)} aria-label={f.name} aria-pressed={n === i}>
                <img src={f.img} alt="" />
              </button>
            ))}
          </div>
          <div className="arrows">
            <button onClick={() => go(i - 1, -1)} aria-label="Previous dish">←</button>
            <button onClick={() => go(i + 1, 1)} aria-label="Next dish">→</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ================= Menu: every dish as a card, by category ================= */
export function Menu() {
  const [tab, setTab] = useState(menuTabs[0])
  const items = menu.filter((m) => m.tab === tab)
  return (
    <section className="menu-sec" id="menu">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <Label>Our menu</Label>
            <h2 className="h2"><Lines lines={['Pick your plate']} /></h2>
          </div>
          <a href={MENU_URL} target="_blank" rel="noreferrer" className="link">Full menu with prices <Arrow /></a>
        </div>
        <div className="tabs" role="tablist" aria-label="Menu categories">
          {menuTabs.map((t) => (
            <button key={t} role="tab" aria-selected={t === tab} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>
              {t === tab && <motion.span layoutId="tab" className="tab-bg" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
              <span>{t}</span>
            </button>
          ))}
        </div>
        <motion.div className="cards" layout>
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((m, n) => (
              <motion.a key={m.img} href={MENU_URL} target="_blank" rel="noreferrer" className="card" layout
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: SOFT, delay: n * 0.04 }}>
                <div className="card-img"><img src={m.img} alt={`${m.name}, ${m.tag.toLowerCase()}`} loading="lazy" /></div>
                <h3>{m.name}</h3>
                <span>{m.tag}</span>
              </motion.a>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

/* ================= Build your meal ================= */
export function BuildMeal() {
  const [k, setK] = useState('amritsari')
  const [c, setC] = useState('paneer')
  const curry = curries.find((x) => x.id === c)
  const kulcha = kulchas.find((x) => x.id === k)
  const pickKulcha = (id) => { setK(id); if (id === 'amritsari' && c === 'matar') setC('chana') }
  const pickCurry = (cu) => { setC(cu.id); if (cu.tawaOnly) setK('tawa') }
  return (
    <section className="build" id="build" style={{ '--c': curry.color }}>
      <div className="build-bg" aria-hidden />
      <div className="wrap build-in">
        <div className="build-head">
          <Label>Build your meal</Label>
          <h2 className="h2"><Lines lines={['Make it yours']} /></h2>
        </div>
        <Scene3D Comp={MealScene} kulcha={k} curry={c} className="build-canvas" />
        <div className="choices">
          <div className="seg" role="group" aria-label="Kulcha">
            {kulchas.map((x) => (
              <button key={x.id} className={k === x.id ? 'on' : ''} onClick={() => pickKulcha(x.id)} aria-pressed={k === x.id}>
                {k === x.id && <motion.span layoutId="seg" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
                <span className="seg-t">{x.id === 'amritsari' ? 'Amritsari' : 'Tawa'}</span>
              </button>
            ))}
          </div>
          <div className="curries" role="group" aria-label="Curry">
            {curries.map((cu) => (
              <button key={cu.id} className={c === cu.id ? 'on' : ''} onClick={() => pickCurry(cu)} aria-pressed={c === cu.id}>
                <i style={{ background: cu.color }} />{cu.name}
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={k + c} className="plate" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: SOFT }}>
            <h3>{kulcha.name} with {curry.name}</h3>
            <p>{meals[`${k}-${c}`]}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ================= Trust ================= */
export function Trust() {
  return (
    <section className="trust" id="trust">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <Label>Why Koolchaas</Label>
            <h2 className="h2"><Lines lines={['Made fresh. Served hot.', 'Always.']} /></h2>
          </div>
        </div>
        <div className="trust-grid">
          {reasons.map((r, i) => (
            <Fade key={r.title} delay={(i % 3) * 0.08} y={24}>
              <div className="trust-item">
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            </Fade>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ================= Game ================= */
export function Game() {
  return (
    <section className="game" id="game">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <Label>Break time</Label>
            <h2 className="h2"><Lines lines={['Catch the kulcha']} /></h2>
          </div>
          <p className="sec-note">Swipe or click the flying kulchas before they drop.</p>
        </div>
        <KulchaGame />
      </div>
    </section>
  )
}

/* ================= Visit + franchise ================= */
export function Visit() {
  return (
    <section className="visit" id="visit">
      <div className="wrap visit-grid">
        <div id="stores">
          <Label>Visit us</Label>
          <h2 className="h2"><Lines lines={['Find a Koolchaas']} /></h2>
          <ul className="stores">
            {stores.map((s) => (
              <li key={s.city}>
                <a href={s.map} target="_blank" rel="noreferrer">
                  <span className="city">{s.city}</span>
                  <span className="meta">{s.note || s.region}</span>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <a href={STORES_URL} target="_blank" rel="noreferrer" className="link">All 7 outlets <Arrow /></a>
        </div>
        <a href={FRANCHISE_URL} target="_blank" rel="noreferrer" className="fr-card" id="franchise">
          <img src={STOREFRONT} alt="A Koolchaas outlet" loading="lazy" />
          <div className="fr-text">
            <Label>Franchise</Label>
            <h3>Bring Koolchaas to your city.</h3>
            <span className="kbtn kbtn-primary">Partner with us <Arrow /></span>
          </div>
        </a>
      </div>
    </section>
  )
}

/* ================= Footer ================= */
const YEAR = new Date().getFullYear()
export function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap">
        <div className="foot-top">
          <h2 className="foot-h"><Lines lines={['Bhookh lagi hai?']} /></h2>
          <a href={STORES_URL} target="_blank" rel="noreferrer" className="kbtn kbtn-primary">Find a store <Arrow /></a>
        </div>
        <div className="foot-cols">
          <div>
            <p className="foot-t">Koolchaas</p>
            {footerLinks.slice(0, 4).map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
          </div>
          <div>
            <p className="foot-t">More</p>
            {footerLinks.slice(4).map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
          </div>
          <div>
            <p className="foot-t">Say hello</p>
            <a href={`mailto:${email}`}>{email}</a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
            <span>{address}</span>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2018–{YEAR} Koolchaas</span>
          <a href={`${SITE}/privacy-policy/`} target="_blank" rel="noreferrer">Privacy</a>
        </div>
      </div>
    </footer>
  )
}
