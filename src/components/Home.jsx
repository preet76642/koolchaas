import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useMotionValueEvent, useInView, useSpring, animate } from 'framer-motion'
import { extras, stats, stores, email, address, enquiryChoices, trust, meals, reasons, gallery, footerLinks, varieties, MASCOT, INSTAGRAM, MENU_URL, FRANCHISE_URL, STORES_URL, SITE } from '../data'
import { Arrow, Lines, Fade, Counter, Reveal3D, ScrollTilt } from './Layout'

const SOFT = [0.22, 1, 0.36, 1]

const Ingredients = lazy(() => import('../three/Ingredients'))
const Globe = lazy(() => import('../three/Globe'))
const Katori = lazy(() => import('../three/Katori'))

/** Mounts a 3D scene once it nears the viewport and pauses it while off screen. */
function Scene3D({ Comp, className, ...props }) {
  const ref = useRef(null)
  const near = useInView(ref, { margin: '300px 0px' })
  const mounted = useInView(ref, { margin: '300px 0px', once: true })
  return (
    <div ref={ref} className={className} aria-hidden>
      {mounted && <Suspense fallback={null}><Comp active={near} running={near} {...props} /></Suspense>}
    </div>
  )
}

/* ---------------- Trust ribbons: two crossing marquees ---------------- */
function Ribbon({ items, reverse, className }) {
  const row = [...items, ...items]
  return (
    <div className={`ribbon ${className}`}>
      <div className={`ribbon-track ${reverse ? 'rev' : ''}`}>
        {[0, 1].map((k) => (
          <span key={k} className="ribbon-set" aria-hidden={k === 1}>
            {row.map((t, i) => <span key={i} className="ribbon-item">{t}<i>✦</i></span>)}
          </span>
        ))}
      </div>
    </div>
  )
}

export function Trust() {
  return (
    <section className="trust" aria-label="Why people trust Koolchaas">
      <Ribbon items={trust} className="r-yellow" />
      <Ribbon items={varieties} reverse className="r-red" />
    </section>
  )
}

/* ---------------- Our story / numbers ---------------- */
export function Story() {
  return (
    <section className="why" id="about">
      <Scene3D Comp={Ingredients} className="why-3d" />
      <div className="wrap">
        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <p className="small-label mb-4">Our journey so far</p>
            <h2 className="h-display"><Lines inView lines={['One outlet.', 'One tawa.', <span className="accent" key="k">One strong belief.</span>]} /></h2>
            <Fade delay={0.2}><p className="lead-p mt-4">Good food has a way of getting around. Today Koolchaas has grown to 7 outlets across Delhi-NCR and Madhya Pradesh, with our newest in Rewa. Our open-kitchen concept and original recipes have not changed since day one.</p></Fade>
            <Fade delay={0.3}><p className="lead-p strong mt-3">Come. Taste. Celebrate.</p></Fade>
            <Fade delay={0.35}><a href={`${SITE}/about-us/`} target="_blank" rel="noreferrer" className="btn-line mt-3">The full story <Arrow /></a></Fade>
          </div>
          <div className="col-lg-6">
            <div className="stat-grid">
              {stats.map((s, i) => (
                <Reveal3D key={s.label} delay={i * 0.1} className={`stat-card ${i === 0 ? 'hero' : ''}`}>
                  <span className="stat-num"><Counter value={s.value} suffix={s.suffix} /></span>
                  <span className="stat-label">{s.label}</span>
                </Reveal3D>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Kulcha meals (accordion + 3D katori) ---------------- */
export function Meals() {
  const [open, setOpen] = useState(0)
  const cur = meals[Math.max(open, 0)]
  return (
    <section className="svc" id="menu">
      <div className="wrap svc-grid">
        <div className="svc-head">
          <p className="small-label mb-4">Explore our range of</p>
          <h2 className="h-display"><Lines inView lines={['Kulcha meals,', <span className="accent" key="k">hot off the tawa.</span>]} /></h2>
          <Fade delay={0.15}><p className="lead-p mt-4">Two kulchas, Amritsari and Street Style Tawa, each with your pick of curry. Open one to see what's in the katori.</p></Fade>
          <Fade delay={0.25}><a href={MENU_URL} target="_blank" rel="noreferrer" className="btn-line mt-4">See full menu <Arrow /></a></Fade>
          <div className="svc-3d">
            <div className="svc-3d-glow" style={{ '--curry': cur.curry }} />
            <Scene3D Comp={Katori} active={Math.max(open, 0)} className="svc-3d-canvas" />
            <AnimatePresence mode="wait">
              <motion.span key={cur.with} className="svc-3d-label" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>{cur.with}</motion.span>
            </AnimatePresence>
          </div>
        </div>
        <div className="svc-list">
          {meals.map((m, i) => {
            const on = open === i
            return (
              <Reveal3D key={i} delay={(i % 6) * 0.05} from={70} className={`svc-row ${on ? 'on' : ''}`}>
                <button className="svc-btn" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on}>
                  <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="svc-name"><small>{m.base} with</small>{m.with}</span>
                  <span className="svc-plus" aria-hidden />
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div className="svc-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.55, ease: SOFT }}>
                      <div className="svc-inner">
                        <p>{m.text}</p>
                        <div className="svc-links">
                          <span>100% Pure Veg</span><span>{m.base.startsWith('Amritsari') ? 'Tandoor baked' : 'Tawa toasted'}</span><span>Swiggy & Zomato</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal3D>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Reasons (3D tilt cards) ---------------- */
function TiltCard({ children, className = '' }) {
  const rx = useSpring(0, { stiffness: 200, damping: 20 })
  const ry = useSpring(0, { stiffness: 200, damping: 20 })
  const gx = useMotionValue(50), gy = useMotionValue(50)
  const glare = useTransform([gx, gy], ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.55), transparent 55%)`)
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 14); rx.set((0.5 - py) * 14); gx.set(px * 100); gy.set(py * 100)
  }
  const leave = () => { rx.set(0); ry.set(0) }
  return (
    <motion.div className={`tilt ${className}`} style={{ rotateX: rx, rotateY: ry }} onPointerMove={move} onPointerLeave={leave}>
      {children}
      <motion.span className="tilt-glare" style={{ background: glare }} aria-hidden />
    </motion.div>
  )
}

const REASON_ICONS = [
  <path key="0" d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zm0 0l7-7" />,
  <path key="1" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  <path key="2" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />,
  <path key="3" d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zm-3.5 9l2.5 2.5 4.5-5" />,
  <path key="4" d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />,
  <path key="5" d="M5 17a2 2 0 1 0 0 .1M19 17a2 2 0 1 0 0 .1M7 17h8l3-6h-5l-2-4H8M14 7h3" />,
]

export function Reasons() {
  return (
    <section className="reasons">
      <div className="wrap">
        <div className="reasons-head">
          <div>
            <p className="small-label mb-4">India's No. 1 Kulcha Brand</p>
            <h2 className="h-display"><Lines inView lines={['A kitchen that leaves', <span className="accent" key="k">no room for doubt.</span>]} /></h2>
          </div>
          <Fade delay={0.15}><p className="lead-p">We're India's most loved kulcha brand, not only because our kulchas taste delicious, though they really do, but because they come from a kitchen built on trust, hygiene and care.</p></Fade>
        </div>
        <div className="reasons-grid">
          {reasons.map((r, i) => (
            <Reveal3D key={r.title} delay={(i % 3) * 0.1}>
              <TiltCard className={i === 0 ? 'dark' : i === 3 ? 'gold' : ''}>
                <div className="reason-top">
                  <span className="reason-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{REASON_ICONS[i]}</svg></span>
                  <span className="reason-num">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </TiltCard>
            </Reveal3D>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Franchise (mascot on a 3D tilting card) ---------------- */
export function Franchise() {
  const rx = useSpring(0, { stiffness: 120, damping: 16 })
  const ry = useSpring(0, { stiffness: 120, damping: 16 })
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 22)
    rx.set((0.5 - (e.clientY - r.top) / r.height) * 16)
  }
  return (
    <section className="franchise" id="franchise">
      <div className="wrap fr-grid">
        <div>
          <p className="small-label light-label mb-4">Become a franchise partner</p>
          <h2 className="h-display light"><Lines inView lines={['Great kulchas', 'deserve to', <span className="accent" key="k">go places.</span>]} /></h2>
          <Fade delay={0.15}><p className="lead-p light mt-4">Great partners help them get there. We've taken Koolchaas across seven outlets, and the next one is waiting to open, quite possibly in your city, hopefully with you.</p></Fade>
          <Fade delay={0.25}>
            <div className="fr-points">
              <span><b>7</b> outlets running</span>
              <span><b>2018</b> same recipes since</span>
              <span><b>98.53%</b> food safety audit</span>
            </div>
            <a href={FRANCHISE_URL} target="_blank" rel="noreferrer" className="btn-yellow mt-4">Partner with us <Arrow /></a>
          </Fade>
        </div>
        <div className="fr-stage" onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0) }}>
          <motion.div className="fr-card" style={{ rotateX: rx, rotateY: ry }} initial={{ opacity: 0, rotateY: -40, y: 60 }} whileInView={{ opacity: 1, rotateY: 0, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.2, ease: SOFT }}>
            <div className="fr-rays" aria-hidden />
            <span className="fr-tag t1">Mera wala kulcha</span>
            <span className="fr-tag t2">Open kitchen</span>
            <span className="fr-tag t3">Your city next?</span>
            <img src={MASCOT} alt="The Koolchaas mascot holding a kulcha" className="fr-mascot" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Gallery: hover a title, the 3D deck brings that photo to the front ---------------- */
export function Gallery() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = gallery.length
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setActive((a) => (a + 1) % n), 4200)
    return () => clearInterval(id)
  }, [paused, n])
  const rx = useSpring(0, { stiffness: 120, damping: 18 })
  const ry = useSpring(0, { stiffness: 120, damping: 18 })
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 16)
    rx.set((0.5 - (e.clientY - r.top) / r.height) * 12)
  }
  return (
    <section className="blog" id="gallery">
      <div className="wrap blog-grid">
        <div className="blog-side">
          <p className="small-label light-label mb-4">Feed your feed</p>
          <h2 className="h-display light"><Lines inView lines={['Made to be', <span className="accent" key="k">eaten first.</span>]} /></h2>
          <ol className="blog-list" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {gallery.map((p, i) => (
              <li key={p.img} className={i === active ? 'on' : ''}>
                <button type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
                  <span className="bl-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="bl-title">{p.title}</span>
                  <Arrow className="bl-arrow" />
                  <span className="bl-bar" />
                </button>
              </li>
            ))}
          </ol>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn-light mt-4">Follow @koolchaas01 <Arrow /></a>
        </div>
        <div className="deck-stage" onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0) }}>
          <div className="deck-glow" />
          <motion.div className="deck" style={{ rotateX: rx, rotateY: ry }}>
            {gallery.map((p, i) => {
              const k = (i - active + n) % n // 0 = front card
              const hidden = k > 3
              return (
                <motion.a
                  key={p.img} href={INSTAGRAM} target="_blank" rel="noreferrer" className="deck-card"
                  tabIndex={k === 0 ? 0 : -1} aria-hidden={k !== 0}
                  animate={{ z: -k * 120, y: -k * 46, x: k === 0 ? 0 : (k % 2 ? 1 : -1) * k * 26, rotateX: k * 4, rotateZ: k === 0 ? 0 : (k % 2 ? 3 : -3) * k, scale: 1 - k * 0.04, opacity: hidden ? 0 : 1 - k * 0.18 }}
                  transition={{ type: 'spring', stiffness: 110, damping: 18 }}
                  style={{ zIndex: n - k, pointerEvents: k === 0 ? 'auto' : 'none' }}
                >
                  <img src={p.img} alt={p.title} loading="lazy" />
                  <div className="deck-info">
                    <span className="post-tag">{p.tag}</span>
                    <h3>{p.title}</h3>
                    <span className="post-more">See it on Instagram <Arrow /></span>
                  </div>
                </motion.a>
              )
            })}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Drag-to-turn wheel: tikkas, chaat and drinks ---------------- */
export function ExtrasWheel() {
  const sec = useRef(null)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start end', 'end start'] })
  const tiltX = useTransform(scrollYProgress, [0, 0.5, 1], [38, 12, -10])
  const tiltY = useTransform(scrollYProgress, [0, 0.5, 1], [-18, -8, 6])
  const N = extras.length
  const STEP = 360 / N
  const rot = useMotionValue(0)
  const counter = useTransform(rot, (v) => -v)
  const [active, setActive] = useState(0)
  const [dragging, setDragging] = useState(false)
  const wheel = useRef(null)
  const drag = useRef(null)
  useMotionValueEvent(rot, 'change', (v) => setActive((((Math.round(-v / STEP)) % N) + N) % N))

  const angleOf = (e) => {
    const r = wheel.current.getBoundingClientRect()
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI
  }
  const snap = (to) => animate(rot, to, { type: 'spring', stiffness: 120, damping: 20 })
  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { last: angleOf(e) }
    setDragging(true)
  }
  const onMove = (e) => {
    if (!drag.current) return
    const a = angleOf(e)
    let d = a - drag.current.last
    if (d > 180) d -= 360
    if (d < -180) d += 360
    drag.current.last = a
    rot.set(rot.get() + d)
  }
  const onUp = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    snap(Math.round(rot.get() / STEP) * STEP)
  }
  const go = (dir) => snap(Math.round(rot.get() / STEP) * STEP - dir * STEP)
  const p = extras[active]

  return (
    <section className="wheel-sec" id="extras" ref={sec}>
      <div className="wrap wheel-grid">
        <div className="wheel-copy">
          <p className="small-label">Beyond the kulcha · {String(active + 1).padStart(2, '0')} of {String(N).padStart(2, '0')}</p>
          <AnimatePresence mode="wait">
            <motion.div key={p.name} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.5, ease: SOFT }}>
              <span className="wheel-name">{p.name}</span>
              <h2 className="h-display light">{p.title}</h2>
              <p className="lead-p light">{p.text}</p>
            </motion.div>
          </AnimatePresence>
          <div className="d-flex flex-wrap gap-2 align-items-center mt-4">
            <a href={MENU_URL} target="_blank" rel="noreferrer" className="btn-light">See full menu <Arrow /></a>
            <button className="btn-round" onClick={() => go(-1)} aria-label="Previous dish">←</button>
            <button className="btn-round" onClick={() => go(1)} aria-label="Next dish">→</button>
          </div>
          <p className="drag-hint">Drag the wheel or use the arrows</p>
        </div>
        <motion.div className="wheel-area" style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1800 }}>
          <motion.div
            ref={wheel}
            className={`wheel ${dragging ? 'grabbing' : ''}`}
            style={{ rotate: rot }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <div className="wheel-hub" />
            {extras.map((item, i) => (
              <div key={item.name} className="plate-pos" style={{ transform: `rotate(${180 + i * STEP}deg) translateX(var(--orbit)) rotate(${-(180 + i * STEP)}deg)` }}>
                <motion.div className={`plate ${i === active ? 'on' : ''}`} style={{ rotate: counter }}>
                  <img src={item.img} alt={item.name} draggable="false" />
                </motion.div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------------- Stores on a 3D globe ---------------- */
export function Stores() {
  return (
    <section className="offices" id="stores">
      <div className="wrap offices-grid">
        <div className="offices-copy">
          <p className="small-label mb-4">Store locator</p>
          <h2 className="h-display"><Lines inView lines={['Thinking about kulchas?', <span className="accent" key="k">We're near you.</span>]} /></h2>
          <Fade delay={0.15}><p className="lead-p mt-4">There's a good chance a Koolchaas outlet is just around the corner. 7 outlets across Delhi-NCR and Madhya Pradesh. Come on over, your kulchas are waiting.</p></Fade>
          <div className="office-list">
            {stores.map((l, i) => (
              <Fade key={l.city} delay={0.2 + i * 0.08} y={16}>
                <div className="office-row">
                  <span className="office-dot" />
                  <span className="office-city">{l.city}<small>{l.region}</small></span>
                  <span className="loc-time">{l.note}</span>
                </div>
              </Fade>
            ))}
          </div>
          <Fade delay={0.4}><a href={STORES_URL} target="_blank" rel="noreferrer" className="btn-red mt-4">Find a store <Arrow /></a></Fade>
        </div>
        <div className="globe-wrap">
          <div className="globe-halo" />
          <Scene3D Comp={Globe} cities={stores} className="globe-canvas" />
          <span className="globe-hint">Drag to spin</span>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Contact / enquiries ---------------- */
export function Contact() {
  const empty = { name: '', email: '', phone: '', city: '', message: '' }
  const [form, setForm] = useState(empty)
  const [picked, setPicked] = useState([])
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const toggle = (c) => setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c])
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
    <section className="contact" id="contact">
      <div className="wrap">
        <ScrollTilt>
        <div className="contact-panel">
          <div className="row g-5 position-relative">
            <div className="col-lg-5 d-flex flex-column">
              <p className="small-label light-label mb-4">Contact us</p>
              <h2 className="h-display light"><Lines inView lines={['Bhookh lagi hai?', <span className="accent" key="k">Baat karte hain.</span>]} /></h2>
              <p className="lead-p light mt-4">Franchise enquiries, bulk orders, feedback or a job in the kitchen. Tell us and the team will get back to you.</p>
              <div className="contact-links">
                <a href={`mailto:${email}`} className="big-link">{email} <Arrow /></a>
                <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="big-link">@koolchaas01 <Arrow /></a>
              </div>
              <div className="locs mt-auto">
                <div>
                  <p className="loc-city">KOOLCHAAS · Mera Wala Kulcha</p>
                  <p className="loc-addr">{address}</p>
                </div>
              </div>
            </div>
            <div className="col-lg-6 offset-lg-1">
              <div className="form-card">
                <AnimatePresence mode="wait">
                  {sent ? (
                    <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                      <h3 className="sent-h">Thank you, {form.name.split(' ')[0]}!</h3>
                      <p>We'll be in touch soon. Meanwhile, a kulcha might help.</p>
                      <button className="btn-dark mt-3" onClick={() => { setSent(false); setForm(empty); setPicked([]) }}>Send another</button>
                    </motion.div>
                  ) : (
                    <motion.form key="f" noValidate onSubmit={submit} exit={{ opacity: 0, y: -20 }}>
                      <p className="small-label mb-3">I'm writing about</p>
                      <div className="chips">
                        {enquiryChoices.map((c) => <button type="button" key={c} className={picked.includes(c) ? 'on' : ''} onClick={() => toggle(c)}>{c}</button>)}
                      </div>
                      {input('name', 'Your name')}
                      {input('email', 'Email', 'email')}
                      {input('phone', 'Phone', 'tel')}
                      {input('city', 'City (optional)')}
                      <label className="field"><textarea rows="3" placeholder=" " value={form.message} onChange={set('message')} /><span>Your message</span></label>
                      <button type="submit" className="btn-red w-100 justify-content-center">Send enquiry <Arrow /></button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
        </ScrollTilt>
      </div>
    </section>
  )
}

/* ---------------- Footer ---------------- */
const YEAR = new Date().getFullYear()
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-cta">
        <h2 className="h-display light">Bhookh lagi hai? <span className="accent">Koolchaas chalein.</span></h2>
        <a href={STORES_URL} target="_blank" rel="noreferrer" className="btn-yellow">Find a store <Arrow /></a>
      </div>
      <div className="wrap footer-cols">
        <div>
          <p className="foot-h">Koolchaas</p>
          <p className="foot-about">Good kulchas, made with love in a kitchen you can trust. That's been our promise since day one, and it always will be.</p>
          <div className="foot-social"><a href={INSTAGRAM} target="_blank" rel="noreferrer" className="link-under">Instagram</a></div>
        </div>
        <div>
          <p className="foot-h">Variety of kulchas</p>
          {varieties.map((v) => <a key={v} href={MENU_URL} target="_blank" rel="noreferrer" className="foot-a">{v}</a>)}
        </div>
        <div>
          <p className="foot-h">Company</p>
          {footerLinks.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="foot-a">{l.label}</a>)}
        </div>
        <div>
          <p className="foot-h">Contact us</p>
          <p className="foot-loc"><strong>KOOLCHAAS · Mera Wala Kulcha</strong>{address}</p>
          <p className="foot-loc"><a href={`mailto:${email}`} className="link-under">{email}</a></p>
        </div>
      </div>
      <div className="wrap footer-row">
        <span>Made fresh, served hot. Always.</span>
        <button className="link-under" onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))}>Back to top ↑</button>
      </div>
      <motion.div className="wordmark-wrap" aria-hidden initial="hide" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
        <div className="wordmark">
          {'koolchaas'.split('').map((c, i) => (
            <motion.span key={i} variants={{ hide: { rotateX: -95, y: '30%', opacity: 0 }, show: { rotateX: 0, y: '0%', opacity: 1, transition: { duration: 1.2, delay: i * 0.05, ease: SOFT } } }}>{c}</motion.span>
          ))}
        </div>
      </motion.div>
      <div className="wrap footer-bottom">
        <span>© 2018–{YEAR} KOOLCHAAS. Designed & developed by Social Eyes</span>
        <span><a href={`${SITE}/privacy-policy/`} target="_blank" rel="noreferrer">Privacy Policy</a></span>
      </div>
    </footer>
  )
}
