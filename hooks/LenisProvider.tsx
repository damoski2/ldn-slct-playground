'use client'

import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import ScrollTrigger from 'gsap/ScrollTrigger'
import gsap from 'gsap'

gsap.registerPlugin(ScrollTrigger)

const LenisContext = createContext<Lenis | null>(null)

export const useLenis = () => useContext(LenisContext)

const LenisProvider = ({ children }: { children: React.ReactNode }) => {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    const instance = new Lenis()
    setLenis(instance)

    return () => {
      instance.destroy()
    }
  }, [])

  useEffect(() => {
    if (!lenis) return

    /**
     * Lenis already drives native scroll, so ScrollTrigger reads `window.scrollY`
     * and gets the smoothed value automatically. We only need to:
     *  1) Tell ScrollTrigger to update on every Lenis scroll event
     *  2) Drive Lenis's RAF off GSAP's ticker (single shared frame)
     *  3) Refresh ScrollTrigger after Lenis is ready, so triggers measure layout
     *     against the same scroll system that drives them.
     */
    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)

    ScrollTrigger.refresh()

    return () => {
      lenis.off('scroll', onScroll)
      gsap.ticker.remove(tickerCallback)
    }
  }, [lenis])

  return (
    <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
  )
}

export default LenisProvider
