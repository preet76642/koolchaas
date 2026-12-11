import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, useInView } from 'framer-motion'
import {
  anatomy, kulchas, curries, meals, featured, menu, menuTabs, menuNotes, stats, reasons, stores, storeCities, footerLinks, email, address,
  STOREFRONT, SWIGGY_LOGO, ZOMATO_LOGO, MASCOT, MOOD, INSTAGRAM, MENU_URL, FRANCHISE_URL, STORES_URL, ABOUT_URL, SITE,
} from '../data'
import { Arrow, Lines, Fade, Counter, SOFT } from './Layout'
import { anatomyStep, layerAt } from '../three/anatomyStep'
import KulchaGame from './KulchaGame'

const AnatomyScene = lazy(() => import('../three/AnatomyScene'))
const MealScene = lazy(() => import('../three/MealScene'))

/** Mounts a 3D scene once it nears the viewport and pauses it while off screen. */
function Scene3D({ Comp, className, slot, ...props }) {
  const ref = useRef(null)
  const near = useInView(ref, { margin: '300px 0px' })
  const mounted = useInView(ref, { margin: '1400px 0px', once: true })
  return (
    <div ref={ref} className={className} {...(slot ? { 'data-slot': '', 'data-hide': '' } : {})}>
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
  return (
    <section className="hero" ref={ref} id="top">
      <div className="hero-glow" aria-hidden />
      <div className="hero-slot" data-slot aria-hidden />
      <motion.div className="wrap hero-in" style={{ y: textY, opacity: fade }}>
        <div className="hero-copy">
          <Label>Mera wala kulcha · Since 2018</Label>
          <h1 className="hero-h"><Lines delay={0.1} lines={[<span key="k"><em>Kulcha</em> khao,</span>, 'baaki sab', 'bhool jao.']} /></h1>
          <motion.p className="hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: SOFT }}>
            India's No. 1 Kulcha Brand. Good Kulchas, made with love in a kitchen you can trust.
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
        <div className="story-slot" data-slot data-drink="chaach" aria-hidden />
        <div className="story-copy">
          <Label>Our story</Label>
          <p>It began in 2018 with one outlet, one tawa, and one strong belief that a Kulcha should be flavourful and made in a kitchen you can trust.</p>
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
        <Scene3D Comp={AnatomyScene} progress={scrollYProgress} className="anatomy-canvas" slot />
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
      <div className="feat-stage" data-slot data-hide>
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
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={dish.name} className="price-tag" initial={{ opacity: 0, y: 10, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: -3 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45, ease: SOFT }}>
            <small>{dish.tag}</small>
            <b>{dish.kind}</b>
          </motion.span>
        </AnimatePresence>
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
            <h2 className="h2"><Lines lines={[<span key="p">Our <em className="serif">menu</em></span>]} /></h2>
          </div>
          <div className="menu-slot" data-slot aria-hidden />
          <a href={MENU_URL} target="_blank" rel="noreferrer" className="link">View the menu card <Arrow /></a>
        </div>
        <div className="tabs" role="tablist" aria-label="Menu categories" data-slot data-hide>
          {menuTabs.map((t) => (
            <button key={t} role="tab" aria-selected={t === tab} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>
              {t === tab && <motion.span layoutId="tab" className="tab-bg" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
              <span>{t}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={tab} className="menu-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>{menuNotes[tab]}</motion.p>
        </AnimatePresence>
        <motion.div className="cards" layout>
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((m, n) => (
              <motion.a key={m.name} href={MENU_URL} target="_blank" rel="noreferrer" className="card" layout
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: SOFT, delay: n * 0.04 }}>
                <div className="card-img">
                  <img src={m.img} alt={m.name} loading="lazy" />
                  {m.badge && <span className={`card-badge ${m.badge === 'New' ? 'new' : ''}`}>{m.badge === 'New' ? 'Newly introduced' : '★ Bestseller'}</span>}
                </div>
                <h3>{m.name}</h3>
                {m.desc && <p className="card-desc">{m.desc}</p>}
                <div className="prices">
                  {m.prices.map((x) => (
                    <span key={x.l}><small>{x.l === 'Price' ? 'Price' : x.l}</small>₹{x.v}</span>
                  ))}
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        </motion.div>
        <p className="menu-fine">100% pure vegetarian · Rates inclusive of taxes · T&amp;C apply · Items subject to availability</p>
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
        <Scene3D Comp={MealScene} kulcha={k} curry={c} className="build-canvas" slot />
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

/* ================= Why: the kulcha and lassi centre stage, reasons around them ================= */
const RING = 'Made fresh · Served hot · Always · 100% pure veg · Since 2018 · '
function WhyItem({ r, i }) {
  return (
    <Fade delay={(i % 3) * 0.1} y={24}>
      <div className="why-item">
        <span className="why-n">{String(i + 1).padStart(2, '0')}</span>
        <div>
          <h3>{r.title}</h3>
          <p>{r.text}</p>
        </div>
      </div>
    </Fade>
  )
}
export function Trust() {
  return (
    <section className="why" id="trust">
      <div className="why-glow" aria-hidden />
      <div className="wrap">
        <div className="why-head">
          <Label>Why Koolchaas</Label>
          <h2 className="h2"><Lines lines={['Made fresh. Served hot.', <em key="a" className="serif">Always.</em>]} /></h2>
        </div>
        <div className="why-grid">
          <div className="why-col l">{reasons.slice(0, 3).map((r, i) => <WhyItem key={r.title} r={r} i={i} />)}</div>
          <div className="why-stage">
            <svg className="why-ring" viewBox="0 0 400 400" aria-hidden>
              <defs><path id="why-ring" d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0" /></defs>
              <circle cx="200" cy="200" r="150" />
              <text><textPath href="#why-ring" textLength="1100">{RING.toUpperCase()}</textPath></text>
            </svg>
            <div className="why-slot" data-slot data-drink="lassi" aria-hidden />
          </div>
          <div className="why-col r">{reasons.slice(3).map((r, i) => <WhyItem key={r.title} r={r} i={i + 3} />)}</div>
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
        <div data-slot data-hide><KulchaGame /></div>
      </div>
    </section>
  )
}

/* ================= Visit: real stores, delivery and franchise ================= */
export function Visit() {
  const [city, setCity] = useState('All')
  const list = stores.filter((s) => city === 'All' || s.city === city)
  return (
    <section className="visit" id="visit">
      <div className="wrap">
        <div className="visit-head">
          <Label>Visit us</Label>
          <h2 className="h2"><Lines lines={[<span key="f">Find a <em className="serif">Koolchaas</em></span>, 'near you']} /></h2>
          <p>7 outlets: 6 in Delhi-NCR and 1 in Rewa, Madhya Pradesh. There's a good chance a Koolchaas outlet is just around the corner.</p>
        </div>
        <div className="visit-grid">
          <Fade className="visit-photo" y={40}>
            <div className="visit-slot" data-slot data-hide aria-hidden />
            <img src={MOOD.thali} alt="An Amritsari kulcha thali with chana and onions on a wooden table" loading="lazy" />
            <span className="open-pill"><i /> Open now · 11am to 11pm</span>
          </Fade>
          <div className="visit-list" id="stores">
            <div className="tabs city-tabs" role="tablist" aria-label="Filter stores by city">
              {storeCities.map((c) => (
                <button key={c} role="tab" aria-selected={c === city} className={c === city ? 'on' : ''} onClick={() => setCity(c)}>
                  {c === city && <motion.span layoutId="city" className="tab-bg" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
                  <span>{c}</span>
                </button>
              ))}
            </div>
            <ul className="stores">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((s, i) => (
                  <motion.li key={s.name} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45, ease: SOFT, delay: i * 0.04 }}>
                    <a href={s.map} target="_blank" rel="noreferrer">
                      <span className="st-city">{s.city}{s.isNew && <b>New</b>}</span>
                      <span className="st-name">{s.name}</span>
                      <span className="st-addr">{s.address}</span>
                      <span className="st-go">Directions <Arrow /></span>
                    </a>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <a href={STORES_URL} target="_blank" rel="noreferrer" className="link">Open the store locator <Arrow /></a>
          </div>
        </div>
        <div className="visit-cards">
          <div className="deliver">
            <div className="deliver-text">
              <Label>Home delivery</Label>
              <h3>Bahar jaane ka mann nahi? <em className="serif">Koi baat nahi.</em></h3>
              <p>We'll send your Kulcha your way right away, and it'll taste just as hot, fresh, and delicious as it does at our outlets. Just open your favourite app, order, and chillax.</p>
              <div className="apps">
                <span><img src={SWIGGY_LOGO} alt="Swiggy" loading="lazy" /></span>
                <span><img src={ZOMATO_LOGO} alt="Zomato" loading="lazy" /></span>
              </div>
            </div>
            <div className="deliver-slot" data-slot data-drink="shikanji" aria-hidden />
          </div>
          <a href={FRANCHISE_URL} target="_blank" rel="noreferrer" className="fr-card" id="franchise">
            <img className="fr-bg" src={STOREFRONT} alt="" loading="lazy" />
            <img className="fr-mascot" src={MASCOT} alt="The Koolchaas mascot holding a kulcha" loading="lazy" />
            <div className="fr-text">
              <Label>Franchise</Label>
              <h3>Become a franchise <em className="serif">partner.</em></h3>
              <p className="fr-sub">Great Kulchas deserve to go places. Great partners help them get there.</p>
              <span className="kbtn kbtn-primary">Partner With Us <Arrow /></span>
            </div>
          </a>
        </div>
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
          <h2 className="foot-h"><Lines lines={[<span key="b">Bhookh lagi <em className="serif">hai?</em></span>, 'Koolchaas chalein.']} /></h2>
          <div className="foot-slot" data-slot data-drink="lassi" aria-hidden />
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
