import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useMotionValueEvent, useInView, useSpring, useVelocity } from 'framer-motion'
import {
  ribbon, manifesto, manifestoHighlights, anatomy, kulchas, curries, meals, signatures, stats, reasons, stores, gallery,
  varieties, footerLinks, enquiryChoices, email, address, MASCOT, STOREFRONT, STORE_MAP, INSTAGRAM, MENU_URL, FRANCHISE_URL,
  STORES_URL, ABOUT_URL, SITE,
} from '../data'
import { Arrow, Lines, Fade, Counter, Magnetic, SOFT, EASE } from './Layout'
import { anatomyStep } from '../three/anatomyStep'
import KulchaGame from './KulchaGame'

const HeroScene = lazy(() => import('../three/HeroScene'))
const AnatomyScene = lazy(() => import('../three/AnatomyScene'))
const MealScene = lazy(() => import('../three/MealScene'))

/** Mounts a 3D scene once it nears the viewport and pauses it while off screen. */
function Scene3D({ Comp, className, ...props }) {
  const ref = useRef(null)
  const near = useInView(ref, { margin: '300px 0px' })
  const mounted = useInView(ref, { margin: '400px 0px', once: true })
  return (
    <div ref={ref} className={className}>
      {mounted && <Suspense fallback={null}><Comp active={near} running={near} {...props} /></Suspense>}
    </div>
  )
}

/** A spiky sticker like the ones on a takeaway bag. */
const burst = (n = 22, inner = 0.84) => `polygon(${Array.from({ length: n * 2 }, (_, i) => {
  const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? inner : 1
  return `${(50 + Math.cos(a) * r * 50).toFixed(2)}% ${(50 + Math.sin(a) * r * 50).toFixed(2)}%`
}).join(',')})`
const BURST = burst()
export function Sticker({ children, className = '', color = 'red' }) {
  return (
    <span className={`sticker ${color} ${className}`} style={{ clipPath: BURST }} aria-hidden>
      <span>{children}</span>
    </span>
  )
}

/** Text running round a circle, turned by scroll. */
function Stamp({ text, children, className = '' }) {
  const { scrollY } = useScroll()
  const rotate = useTransform(scrollY, (v) => v * 0.12)
  return (
    <div className={`stamp ${className}`}>
      <motion.svg viewBox="0 0 200 200" style={{ rotate }}>
        <defs><path id={`c-${className}`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
        <text><textPath href={`#c-${className}`}>{text}</textPath></text>
      </motion.svg>
      <div className="stamp-in">{children}</div>
    </div>
  )
}

/* ================= HERO: sunburst, giant word, the kulcha ================= */
export function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '45%'])
  const wordScale = useTransform(scrollYProgress, [0, 1], [1, 1.25])
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const canvasRef = useRef(null)
  const heroOn = useInView(canvasRef)
  return (
    <section className="hero" ref={ref} id="top">
      <div className="rays" aria-hidden />
      <div className="hero-vignette" aria-hidden />
      <motion.h1 className="hero-word" style={{ y: wordY, scale: wordScale, opacity: fade }} aria-label="Kulcha khao, baaki sab bhool jao">
        {'KULCHA'.split('').map((l, i) => (
          <motion.span key={i} aria-hidden initial={{ y: '-120%', rotate: -12 + i * 5 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 13, delay: 0.25 + i * 0.07 }}>{l}</motion.span>
        ))}
      </motion.h1>
      <div className="hero-canvas" ref={canvasRef}><Suspense fallback={null}><HeroScene progress={scrollYProgress} running={heroOn} /></Suspense></div>
      <motion.p className="hero-script" style={{ opacity: fade }} initial={{ opacity: 0, scale: 0.6, rotate: -14 }} animate={{ opacity: 1, scale: 1, rotate: -6 }} transition={{ delay: 1, type: 'spring', stiffness: 160, damping: 12 }}>
        khao, baaki sab bhool jao!
      </motion.p>
      <motion.div className="hero-sticker-wrap" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1.3, type: 'spring', stiffness: 180, damping: 11 }}>
        <Sticker>100%<br />Pure Veg</Sticker>
      </motion.div>
      <motion.div className="hero-foot" style={{ opacity: fade }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8, ease: SOFT }}>
        <div className="hero-meta">
          <span>India's No. 1 Kulcha Brand</span>
          <span>Since 2018 · 7 outlets · 3 cities</span>
        </div>
        <div className="hero-cta">
          <Magnetic><a href="#build" className="btn-yellow">Build your meal <Arrow /></a></Magnetic>
          <Magnetic><a href={STORES_URL} target="_blank" rel="noreferrer" className="btn-ghost">Find a store</a></Magnetic>
        </div>
        <a href="#story" className="hero-scroll">Scroll for the good part <span>↓</span></a>
      </motion.div>
      <span className="drag-hint" aria-hidden>← Drag to spin →</span>
    </section>
  )
}

/* ================= Ribbons ================= */
function Ribbon({ items, reverse, className }) {
  return (
    <div className={`ribbon ${className}`}>
      <div className={`ribbon-track ${reverse ? 'rev' : ''}`}>
        {[0, 1].map((k) => (
          <span key={k} className="ribbon-set" aria-hidden={k === 1}>
            {[...items, ...items].map((t, i) => <span key={i} className="ribbon-item">{t}<i>✺</i></span>)}
          </span>
        ))}
      </div>
    </div>
  )
}
export function Ribbons() {
  return (
    <section className="ribbons" aria-label="Why people love Koolchaas">
      <Ribbon items={ribbon} className="r-yellow" />
      <Ribbon items={varieties} reverse className="r-red" />
    </section>
  )
}

/* ================= Manifesto: words light up as you read ================= */
function Word({ w, i, n, progress, hl }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.14, 1])
  return <motion.span className={hl ? 'hl' : ''} style={{ opacity }}>{w} </motion.span>
}
export function Manifesto() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })
  const { scrollYProgress: pass } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(pass, [0, 1], [120, -160])
  const y2 = useTransform(pass, [0, 1], [-40, 120])
  const words = manifesto.split(' ')
  return (
    <section className="manifesto" id="story">
      <div className="wrap">
        <p className="eyebrow-tag"><span>01</span> Our story</p>
        <p className="manifesto-text" ref={ref}>
          {words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} progress={scrollYProgress} hl={manifestoHighlights.includes(w)} />)}
        </p>
        <div className="manifesto-foot">
          <Fade><p className="script">Come. Taste. Celebrate.</p></Fade>
          <Fade delay={0.1}><Magnetic><a href={ABOUT_URL} target="_blank" rel="noreferrer" className="btn-dark">The full story <Arrow /></a></Magnetic></Fade>
        </div>
      </div>
      <motion.div className="m-badge b1" style={{ y: y1 }}><Stamp text="PURE VEG ✺ PURE VEG ✺ PURE VEG ✺ " className="s1"><b>100%</b>veg</Stamp></motion.div>
      <motion.div className="m-badge b2" style={{ y: y2 }}><Stamp text="SINCE 2018 ✺ SAME TASTE ✺ SINCE 2018 ✺ " className="s2"><b>2018</b>est.</Stamp></motion.div>
    </section>
  )
}

/* ================= Anatomy: exploded kulcha, pinned ================= */
export function Anatomy() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(-1)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(anatomyStep(v).active))
  const layer = anatomy[active]
  return (
    <section className="anatomy" id="anatomy" ref={ref}>
      <div className="anatomy-sticky">
        <div className="rays dim" aria-hidden />
        <div className="anatomy-word" aria-hidden>
          <AnimatePresence mode="popLayout">
            <motion.span key={layer ? layer.word : 'intro'} initial={{ y: '100%', opacity: 0, skewY: 8 }} animate={{ y: 0, opacity: 1, skewY: 0 }} exit={{ y: '-100%', opacity: 0, skewY: -8 }} transition={{ duration: 0.7, ease: SOFT }}>
              {layer ? layer.word : 'Anatomy.'}
            </motion.span>
          </AnimatePresence>
        </div>
        <Scene3D Comp={AnatomyScene} progress={scrollYProgress} className="anatomy-canvas" />
        <div className="anatomy-side">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.45, ease: SOFT }}>
              {layer ? (
                <>
                  <span className="pill-tag">#{String(active + 1).padStart(2, '0')} layer</span>
                  <h3>{layer.name}</h3>
                  <p>{layer.text}</p>
                </>
              ) : (
                <>
                  <span className="pill-tag">Anatomy of a kulcha</span>
                  <h3>What makes it Koolchaas?</h3>
                  <p>Five layers, zero shortcuts. Keep scrolling and we'll pull one apart for you.</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="anatomy-dots" aria-hidden>{anatomy.map((a, i) => <span key={a.word} className={i === active ? 'on' : i < active ? 'done' : ''} />)}</div>
        <div className="anatomy-foot"><span className="eyebrow-tag light"><span>02</span> Anatomy</span><span>Scroll to pull it apart</span></div>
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
      <div className="build-giant" aria-hidden>
        <AnimatePresence mode="popLayout">
          <motion.span key={c} initial={{ y: '60%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-60%', opacity: 0 }} transition={{ duration: 0.6, ease: SOFT }}>{curry.name.split(' ')[0]}</motion.span>
        </AnimatePresence>
      </div>
      <div className="wrap build-grid">
        <div className="build-left">
          <p className="eyebrow-tag light"><span>03</span> Build your meal</p>
          <h2 className="h-xl light"><Lines lines={['Pick a kulcha.', 'Pick a curry.']} /></h2>
          <div className="step">
            <span className="step-n">Step 1 · Your kulcha</span>
            <div className="seg">
              {kulchas.map((x) => (
                <button key={x.id} className={k === x.id ? 'on' : ''} onClick={() => pickKulcha(x.id)} aria-pressed={k === x.id}>
                  {k === x.id && <motion.span layoutId="seg" className="seg-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="seg-t">{x.id === 'amritsari' ? 'Amritsari' : 'Tawa'}</span>
                </button>
              ))}
            </div>
            <p className="step-note">{kulcha.note}</p>
          </div>
        </div>
        <Scene3D Comp={MealScene} kulcha={k} curry={c} className="build-canvas" />
        <div className="build-right">
          <span className="script light">your plate</span>
          <AnimatePresence mode="wait">
            <motion.div key={k + c} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.4, ease: SOFT }}>
              <h3 className="plate-name">{kulcha.name} <em>with</em> {curry.name}</h3>
              <p className="plate-text">{meals[`${k}-${c}`]}</p>
            </motion.div>
          </AnimatePresence>
          <Magnetic><a href={STORES_URL} target="_blank" rel="noreferrer" className="btn-yellow">Order at a store near you <Arrow /></a></Magnetic>
        </div>
      </div>
      <div className="wrap">
        <div className="swatches" role="group" aria-label="Step 2: your curry">
          <span className="step-n">Step 2 · Your curry</span>
          <div className="swatch-row">
            {curries.map((cu) => (
              <button key={cu.id} className={`swatch ${c === cu.id ? 'on' : ''}`} onClick={() => pickCurry(cu)} aria-pressed={c === cu.id}>
                <span className="sw-dot" style={{ background: cu.color }} />
                <span className="sw-name">{cu.name}</span>
                {cu.tawaOnly && <small>Tawa only</small>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ================= Signatures: horizontal reel that leans with scroll speed ================= */
export function Signatures() {
  const sec = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  useLayoutEffect(() => {
    const measure = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth))
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, (v) => -v * dist)
  const vel = useVelocity(scrollYProgress)
  const skew = useSpring(useTransform(vel, [-1.5, 1.5], [-7, 7], { clamp: true }), { stiffness: 220, damping: 30 })
  return (
    <section className="sig" id="signatures" ref={sec} style={{ height: `calc(${dist}px + 100vh)` }}>
      <div className="sig-sticky">
        <div className="wrap sig-head">
          <div>
            <p className="eyebrow-tag"><span>04</span> Signature plates</p>
            <h2 className="h-serif">Plates worth <em>the drive.</em></h2>
          </div>
          <Magnetic><a href={MENU_URL} target="_blank" rel="noreferrer" className="btn-dark">Full menu <Arrow /></a></Magnetic>
        </div>
        <motion.div className="sig-track" ref={track} style={{ x }}>
          {signatures.map((s, i) => (
            <motion.figure key={s.name} className="sig-card" style={{ skewX: skew }} data-cursor="Yum!">
              <div className="sig-img"><img src={s.img} alt={s.name} loading="lazy" draggable="false" /></div>
              <figcaption>
                <span className="sig-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="sig-name">{s.name}</span>
                <span className="sig-tag">{s.tag}</span>
              </figcaption>
            </motion.figure>
          ))}
          <div className="sig-end">
            <Sticker color="yellow">See the<br />full menu</Sticker>
            <a href={MENU_URL} target="_blank" rel="noreferrer" className="sig-end-link">…and there's more on the menu <Arrow /></a>
          </div>
        </motion.div>
        <div className="wrap"><div className="sig-bar"><motion.span style={{ scaleX: scrollYProgress }} /></div></div>
      </div>
    </section>
  )
}

/* ================= Proof: numbers + reasons with a photo that follows the cursor ================= */
export function Proof() {
  const [hover, setHover] = useState(-1)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 220, damping: 24 }), sy = useSpring(my, { stiffness: 220, damping: 24 })
  const vx = useVelocity(sx)
  const rot = useTransform(vx, [-1500, 1500], [-14, 14], { clamp: true })
  const list = useRef(null)
  const move = (e) => {
    const r = list.current.getBoundingClientRect()
    mx.set(e.clientX - r.left); my.set(e.clientY - r.top)
  }
  return (
    <section className="proof" id="trust">
      <div className="wrap">
        <div className="proof-top">
          <p className="eyebrow-tag light"><span>05</span> India's No. 1 Kulcha Brand</p>
          <Stamp text="EQUINOX LABS ✺ FOOD SAFETY AUDIT ✺ EQUINOX LABS ✺ FOOD SAFETY AUDIT ✺ " className="s3"><b>98.53</b>%</Stamp>
        </div>
        <div className="stats">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <span className="stat-num"><Counter value={s.value} suffix={s.suffix} /></span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
        <h2 className="h-xl light proof-h"><Lines lines={['A kitchen that leaves', <span key="k">no room for <span className="yel">doubt.</span></span>]} /></h2>
        <div className="reasons" ref={list} onPointerMove={move} onPointerLeave={() => setHover(-1)}>
          {reasons.map((r, i) => (
            <div key={r.title} className={`reason ${hover === i ? 'on' : ''}`} onPointerEnter={() => setHover(i)}>
              <span className="reason-n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
          <motion.div className="reason-float" style={{ x: sx, y: sy, rotate: rot }} aria-hidden>
            <AnimatePresence>
              {hover >= 0 && (
                <motion.img key={hover} src={reasons[hover].img} alt="" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.35, ease: SOFT }} />
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ================= Stores ================= */
export function Stores() {
  const rx = useSpring(0, { stiffness: 140, damping: 16 }), ry = useSpring(0, { stiffness: 140, damping: 16 })
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 14); rx.set((0.5 - (e.clientY - r.top) / r.height) * 10)
  }
  return (
    <section className="stores" id="stores">
      <div className="wrap stores-grid">
        <div>
          <p className="eyebrow-tag"><span>06</span> Store locator</p>
          <h2 className="h-xl"><Lines lines={['Thinking about', 'kulchas?']} /></h2>
          <Fade><p className="lead">There's a good chance a Koolchaas is just around the corner. Come on over, your kulchas are waiting.</p></Fade>
          <div className="store-list">
            {stores.map((s, i) => (
              <Fade key={s.city} delay={i * 0.08} y={20}>
                <a href={s.map} target="_blank" rel="noreferrer" className="store-row" data-cursor="Go!">
                  <span className="store-city">{s.city}{s.isNew && <i>New</i>}</span>
                  <span className="store-meta"><b>{s.region}</b>{s.note}</span>
                  <span className="store-go"><Arrow /></span>
                </a>
              </Fade>
            ))}
          </div>
          <Magnetic><a href={STORES_URL} target="_blank" rel="noreferrer" className="btn-dark mt-4">All 7 outlets <Arrow /></a></Magnetic>
        </div>
        <div className="map-stage" onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0) }}>
          <motion.div className="map-card" style={{ rotateX: rx, rotateY: ry }} initial={{ opacity: 0, rotateZ: 6, y: 60 }} whileInView={{ opacity: 1, rotateZ: -2, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.1, ease: SOFT }}>
            <img src={STORE_MAP} alt="Map of India with Koolchaas in Delhi, Gurugram and Rewa" loading="lazy" />
            <Sticker color="yellow" className="map-sticker">7<br />outlets</Sticker>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ================= Franchise: the storefront revealed under a spotlight ================= */
export function Franchise() {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <section className="fr" id="franchise" ref={ref} onPointerMove={move}>
      <div className="fr-bg" style={{ backgroundImage: `url(${STOREFRONT})` }} aria-hidden />
      <div className="fr-reveal" style={{ backgroundImage: `url(${STOREFRONT})` }} aria-hidden />
      <div className="wrap fr-inner">
        <p className="eyebrow-tag light"><span>07</span> Become a franchise partner</p>
        <h2 className="h-xxl light"><Lines lines={['Your city.', <span key="y" className="yel">Your Koolchaas.</span>]} /></h2>
        <Fade><p className="lead light">Great kulchas deserve to go places. Great partners help them get there. We've taken Koolchaas across seven outlets, and the next one is waiting to open, quite possibly in your city, hopefully with you.</p></Fade>
        <Fade delay={0.1}>
          <div className="fr-facts"><span><b>7</b>outlets</span><span><b>3</b>cities</span><span><b>2018</b>same recipe since</span></div>
          <Magnetic><a href={FRANCHISE_URL} target="_blank" rel="noreferrer" className="btn-yellow big">Partner with us <Arrow /></a></Magnetic>
        </Fade>
      </div>
      <motion.div className="fr-mascot" initial={{ y: '60%', rotate: 10 }} whileInView={{ y: '0%', rotate: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}>
        <span className="bubble">Partner banoge?</span>
        <img src={MASCOT} alt="The Koolchaas mascot" />
      </motion.div>
    </section>
  )
}

/* ================= Instagram strip ================= */
export function Feed() {
  return (
    <section className="feed">
      <div className="wrap feed-head">
        <h2 className="h-xl"><Lines lines={['Feed your feed.']} /></h2>
        <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="script link">@koolchaas01 →</a>
      </div>
      <div className="feed-strip">
        <div className="feed-track">
          {[...gallery, ...gallery].map((g, i) => (
            <a key={i} href={INSTAGRAM} target="_blank" rel="noreferrer" className="polaroid" style={{ '--r': `${((i * 37) % 9) - 4}deg` }} aria-hidden={i >= gallery.length} tabIndex={i >= gallery.length ? -1 : 0} data-cursor="Follow">
              <img src={g} alt="" loading="lazy" draggable="false" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ================= Mini game ================= */
export function Game() {
  return (
    <section className="game" id="game">
      <div className="wrap game-head">
        <div>
          <p className="eyebrow-tag"><span>08</span> Break time</p>
          <h2 className="h-xl"><Lines lines={['Grab the', 'kulcha!']} /></h2>
        </div>
        <p className="lead">Swipe or click the flying kulchas before they drop. How many can you catch?</p>
      </div>
      <KulchaGame />
    </section>
  )
}

/* ================= Footer with contact ================= */
const YEAR = new Date().getFullYear()
export function Footer() {
  const empty = { name: '', email: '', phone: '', message: '' }
  const [form, setForm] = useState(empty)
  const [picked, setPicked] = useState(['Franchise'])
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = (ev) => {
    ev.preventDefault()
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email'
    if (!/^[+\d][\d\s-]{7,}$/.test(form.phone)) e.phone = 'Enter a valid number'
    setErrors(e)
    // Mockup only: connect to your CRM / email endpoint before going live.
    if (!Object.keys(e).length) setSent(true)
  }
  const input = (k, label, type = 'text') => (
    <label className={`field ${errors[k] ? 'err' : ''}`}>
      <input type={type} placeholder=" " value={form[k]} onChange={set(k)} />
      <span>{label}</span>
      {errors[k] && <small>{errors[k]}</small>}
    </label>
  )
  return (
    <footer className="footer" id="contact">
      <div className="rays dim" aria-hidden />
      <div className="wrap foot-cta">
        <div>
          <h2 className="h-xxl light"><Lines lines={['Bhookh', 'lagi hai?']} /></h2>
          <p className="script yel big">Koolchaas chalein!</p>
        </div>
        <Magnetic strength={0.5}><a href={STORES_URL} target="_blank" rel="noreferrer" className="round-cta" data-cursor="Chalo!"><span>Find a<br />store</span><Arrow /></a></Magnetic>
      </div>
      <div className="wrap foot-grid">
        <div className="form-card">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <h3 className="sent-h">Shukriya, {form.name.split(' ')[0]}!</h3>
                <p>We'll be in touch soon. A kulcha might help in the meantime.</p>
                <button className="btn-dark mt-3" onClick={() => { setSent(false); setForm(empty) }}>Send another</button>
              </motion.div>
            ) : (
              <motion.form key="f" noValidate onSubmit={submit} exit={{ opacity: 0, y: -20 }}>
                <p className="form-h">Write to us</p>
                <div className="chips">
                  {enquiryChoices.map((c) => <button type="button" key={c} className={picked.includes(c) ? 'on' : ''} onClick={() => setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c])}>{c}</button>)}
                </div>
                <div className="row g-3">
                  <div className="col-md-6">{input('name', 'Your name')}</div>
                  <div className="col-md-6">{input('phone', 'Phone', 'tel')}</div>
                </div>
                {input('email', 'Email', 'email')}
                <label className="field"><textarea rows="2" placeholder=" " value={form.message} onChange={set('message')} /><span>Message</span></label>
                <button type="submit" className="btn-red w-100 justify-content-center">Send <Arrow /></button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
        <div className="foot-cols">
          <div>
            <p className="foot-h">Kulchas</p>
            {varieties.map((v) => <a key={v} href={MENU_URL} target="_blank" rel="noreferrer" className="foot-a">{v}</a>)}
          </div>
          <div>
            <p className="foot-h">Koolchaas</p>
            {footerLinks.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="foot-a">{l.label}</a>)}
          </div>
          <div>
            <p className="foot-h">Say hello</p>
            <a href={`mailto:${email}`} className="foot-a">{email}</a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="foot-a">Instagram</a>
            <p className="foot-addr">KOOLCHAAS · Mera Wala Kulcha<br />{address}</p>
          </div>
        </div>
      </div>
      <div className="wordmark" aria-label="Koolchaas">
        {'KOOLCHAAS'.split('').map((c, i) => (
          <motion.span key={i} aria-hidden initial={{ y: '100%' }} whileInView={{ y: '0%' }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.05, ease: EASE }}>{c}</motion.span>
        ))}
      </div>
      <div className="wrap foot-bottom">
        <span>© 2018–{YEAR} KOOLCHAAS. Made fresh, served hot. Always.</span>
        <span>Designed & developed by Social Eyes · <a href={`${SITE}/privacy-policy/`} target="_blank" rel="noreferrer">Privacy</a></span>
        <button onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))}>Back to top ↑</button>
      </div>
    </footer>
  )
}
