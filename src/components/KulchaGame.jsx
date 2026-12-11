// "Grab the kulcha": kulchas are tossed up from the bottom; swipe or click through them before they drop.
// Three drops and the round is over. Plain 2D canvas; it only runs while a round is on and the game is on screen.
import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { KULCHA_TOP } from '../data'

const GRAVITY = 1500
const LIVES = 3

export default function KulchaGame() {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const visible = useInView(wrap, { amount: 0.3 })
  const [phase, setPhase] = useState('idle') // idle | play | over
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(LIVES)
  const [best, setBest] = useState(() => Number(localStorage.getItem('kc-best') || 0))
  const game = useRef(null)

  useEffect(() => {
    if (phase !== 'play' || !visible) return
    const cv = canvas.current, ctx = cv.getContext('2d')
    const img = new Image(); img.src = KULCHA_TOP
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let W = 0, H = 0
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    size()
    window.addEventListener('resize', size)
    const g = game.current || (game.current = { items: [], bits: [], pops: [], trail: [], spawn: 0, score: 0, lives: LIVES, t: 0 })

    const toss = () => {
      const r = Math.max(34, Math.min(58, W * 0.05))
      const x = W * (0.15 + Math.random() * 0.7)
      const peak = H * (0.12 + Math.random() * 0.3)
      g.items.push({ x, y: H + r, r, vx: (W / 2 - x) * (0.25 + Math.random() * 0.4), vy: -Math.sqrt(2 * GRAVITY * (H + r - peak)), a: Math.random() * 6, va: (Math.random() - 0.5) * 6, hit: false })
    }
    const hitSeg = (it, ax, ay, bx, by) => {
      const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1
      const t = Math.max(0, Math.min(1, ((it.x - ax) * dx + (it.y - ay) * dy) / l))
      const px = ax + t * dx - it.x, py = ay + t * dy - it.y
      return px * px + py * py < it.r * it.r
    }
    const grab = (it, ang) => {
      it.hit = true
      g.score += 1; setScore(g.score)
      g.pops.push({ x: it.x, y: it.y, life: 1, text: ['+1', 'Wah!', 'Yum!', '+1', 'Crispy!'][g.score % 5] })
      // two halves fly apart along the cut, plus a spray of coriander and butter flakes
      ;[-1, 1].forEach((s) => g.bits.push({ half: true, side: s, ang, x: it.x, y: it.y, r: it.r, vx: Math.cos(ang + Math.PI / 2) * s * 180 + it.vx * 0.4, vy: Math.sin(ang + Math.PI / 2) * s * 180 - 200, a: it.a, va: s * 5, life: 1 }))
      for (let i = 0; i < 14; i++) g.bits.push({ x: it.x, y: it.y, vx: (Math.random() - 0.5) * 700, vy: (Math.random() - 0.8) * 600, c: ['#4fae3a', '#ffc800', '#e6295c', '#f3dfb4'][i % 4], s: 3 + Math.random() * 5, life: 1 })
    }
    const pointer = (e) => {
      const r = cv.getBoundingClientRect()
      const x = e.clientX - r.left, y = e.clientY - r.top
      const last = g.trail[g.trail.length - 1]
      g.trail.push({ x, y, life: 1 })
      if (g.trail.length > 14) g.trail.shift()
      const ax = last ? last.x : x, ay = last ? last.y : y
      const ang = Math.atan2(y - ay, x - ax)
      g.items.forEach((it) => { if (!it.hit && hitSeg(it, ax, ay, x, y)) grab(it, ang) })
    }
    const down = (e) => { g.trail = []; pointer(e) }
    cv.addEventListener('pointermove', pointer)
    cv.addEventListener('pointerdown', down)

    let last = performance.now(), raf
    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.033); last = now
      g.t += dt; g.spawn -= dt
      if (g.spawn <= 0) { toss(); if (Math.random() < Math.min(0.15 + g.score * 0.01, 0.45)) toss(); g.spawn = Math.max(0.45, 1.1 - g.score * 0.02) }
      ctx.clearRect(0, 0, W, H)
      // kulchas
      g.items = g.items.filter((it) => {
        it.vy += GRAVITY * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.a += it.va * dt
        if (it.hit) return false
        if (it.y - it.r > H && it.vy > 0) { g.lives -= 1; setLives(g.lives); return false }
        ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.a)
        ctx.shadowColor = 'rgba(60,25,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10
        if (img.complete) ctx.drawImage(img, -it.r * 1.06, -it.r * 1.06, it.r * 2.12, it.r * 2.12)
        ctx.restore()
        return true
      })
      // halves and flakes
      g.bits = g.bits.filter((b) => {
        b.vy += GRAVITY * 0.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 0.9
        if (b.life <= 0 || b.y > H + 80) return false
        ctx.save(); ctx.globalAlpha = Math.max(b.life, 0)
        if (b.half) {
          b.a += b.va * dt
          ctx.translate(b.x, b.y); ctx.rotate(b.a)
          ctx.beginPath(); ctx.arc(0, 0, b.r * 1.06, b.ang - b.a + (b.side > 0 ? 0 : Math.PI), b.ang - b.a + (b.side > 0 ? Math.PI : Math.PI * 2)); ctx.closePath(); ctx.clip()
          if (img.complete) ctx.drawImage(img, -b.r * 1.06, -b.r * 1.06, b.r * 2.12, b.r * 2.12)
        } else {
          ctx.fillStyle = b.c; ctx.translate(b.x, b.y); ctx.rotate(b.life * 8); ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2)
        }
        ctx.restore()
        return true
      })
      // swipe trail
      g.trail.forEach((p) => { p.life -= dt * 4 })
      g.trail = g.trail.filter((p) => p.life > 0)
      if (g.trail.length > 1) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'
        for (let i = 1; i < g.trail.length; i++) {
          const a = g.trail[i - 1], b = g.trail[i]
          ctx.strokeStyle = `rgba(255,200,0,${b.life})`; ctx.lineWidth = 2 + i * 0.9
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
      }
      // "+1" pops
      g.pops = g.pops.filter((p) => {
        p.life -= dt * 1.3; p.y -= 60 * dt
        ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = '#e6295c'; ctx.font = '700 28px "Gochi Hand", cursive'; ctx.textAlign = 'center'
        ctx.fillText(p.text, p.x, p.y - 40); ctx.globalAlpha = 1
        return p.life > 0
      })
      if (g.lives <= 0) {
        setPhase('over')
        setBest((b) => { const nb = Math.max(b, g.score); localStorage.setItem('kc-best', nb); return nb })
        return
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      cv.removeEventListener('pointermove', pointer)
      cv.removeEventListener('pointerdown', down)
    }
  }, [phase, visible])

  const start = () => {
    game.current = null
    setScore(0); setLives(LIVES); setPhase('play')
  }

  return (
    <div className={`game-box ${phase}`} ref={wrap}>
      <canvas ref={canvas} className="game-canvas" data-cursor={phase === 'play' ? 'Swipe!' : undefined} />
      <div className="game-hud">
        <span>Score <b>{score}</b></span>
        <span className="lives" aria-label={`${lives} lives left`}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={i < lives ? 'on' : ''} />)}</span>
        <span>Best <b>{best}</b></span>
      </div>
      {phase !== 'play' && (
        <div className="game-overlay">
          {phase === 'over' ? (
            <>
              <p className="script">{score >= best && score > 0 ? 'New best!' : 'Arre, gira diya!'}</p>
              <p className="game-big">{score} kulchas</p>
            </>
          ) : (
            <p className="game-big">Ready?</p>
          )}
          <button className="btn-yellow" onClick={start}>{phase === 'over' ? 'Play again' : 'Start game'}</button>
        </div>
      )}
    </div>
  )
}
