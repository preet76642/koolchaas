import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Preloader, Header, useSmoothScroll } from './components/Layout'
import Stage from './components/Stage'
import { Trust, Story, Meals, ExtrasWheel, Reasons, Franchise, Stores, Gallery, Contact, Footer } from './components/Home'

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
          <main id="top">
            <Stage />
            <Trust />
            <Story />
            <Meals />
            <ExtrasWheel />
            <Reasons />
            <Franchise />
            <Stores />
            <Gallery />
            <Contact />
          </main>
          <Footer />
        </>
      )}
    </>
  )
}
