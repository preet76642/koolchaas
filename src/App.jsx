import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Preloader, Header, Cursor, useSmoothScroll } from './components/Layout'
import { Hero, Ribbons, Manifesto, Anatomy, BuildMeal, Signatures, Proof, Stores, Franchise, Feed, Game, Footer } from './components/Sections'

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
      <Cursor />
      <AnimatePresence>{loading && <Preloader onReady={prepare} onDone={done} />}</AnimatePresence>
      {ready && (
        <>
          <Header />
          <main>
            <Hero />
            <Ribbons />
            <Manifesto />
            <Anatomy />
            <BuildMeal />
            <Signatures />
            <Proof />
            <Stores />
            <Franchise />
            <Feed />
            <Game />
          </main>
          <Footer />
        </>
      )}
    </>
  )
}
