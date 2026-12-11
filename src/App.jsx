import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Preloader, Header, useSmoothScroll } from './components/Layout'
import { Hero, Featured, Intro, Menu, Anatomy, BuildMeal, Trust, Game, Visit, Footer } from './components/Sections'

const JourneyScene = lazy(() => import('./three/JourneyScene'))

export default function App() {
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)
  const done = useCallback(() => setLoading(false), [])
  const prepare = useCallback(() => setReady(true), [])
  useSmoothScroll()
  // hold the page still while the intro covers it
  useEffect(() => {
    if (loading) { window.__lenis?.stop(); document.documentElement.style.overflow = 'hidden' }
    else { window.__lenis?.start(); document.documentElement.style.overflow = '' }
  }, [loading])

  return (
    <>
      <AnimatePresence>{loading && <Preloader onReady={prepare} onDone={done} />}</AnimatePresence>
      {ready && (
        <>
          <Header />
          <div className="journey" aria-hidden><Suspense fallback={null}><JourneyScene /></Suspense></div>
          <main>
            <Hero />
            <Featured />
            <Intro />
            <Menu />
            <Anatomy />
            <BuildMeal />
            <Trust />
            <Visit />
            <Game />
          </main>
          <Footer />
        </>
      )}
    </>
  )
}
