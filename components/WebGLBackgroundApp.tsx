'use client'

import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenis } from '@/hooks/LenisProvider'
import WebGLBagroundtransition, {
  type BackgroundSection
} from '@/lib/webgl/WebGLBagroundtransition'
import Posthero from '@/components/posthero'
import Posthero2 from '@/components/posthero2'

const SECTIONS: BackgroundSection[] = [
  { text: '', image: '/images/run-1.png' },
  { text: '', image: '/images/run-2.png' },
  { text: '', image: '/images/run-3.jpeg' }
]

interface Props {
  heroChrome: ReactNode
}

export default function WebGLBackgroundApp ({ heroChrome }: Props) {
  const lenis = useLenis()
  const scrollRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const scrollWrapper = scrollRef.current
    const overlay = overlayRef.current
    if (!scrollWrapper || !overlay) return

    const setHeight = () => {
      scrollWrapper.style.height = `${overlay.offsetHeight}px`
      ScrollTrigger.refresh()
    }

    setHeight()

    const observer = new ResizeObserver(setHeight)
    observer.observe(overlay)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!lenis) return

    const scrollWrapper = scrollRef.current
    const container = viewportRef.current
    if (!scrollWrapper || !container) return

    let background: WebGLBagroundtransition | null = null
    let viewportScrollTrigger: ScrollTrigger | null = null
    let rafId = 0
    let mounted = true

    const onResize = () => background?.onResize()

    const init = async () => {
      // Wait for fonts so panel heights settle before triggers measure them.
      await document.fonts?.ready?.catch(() => undefined)
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      })

      if (!mounted) return

      const sectionPanels = Array.from(
        scrollWrapper.querySelectorAll<HTMLElement>('[data-bg-section]')
      )

      background = new WebGLBagroundtransition({
        scrollWrapper,
        container,
        sections: SECTIONS,
        sectionPanels
      })

      try {
        await background.init()
      } catch (err) {
        console.error('Background transition failed:', err)
        return
      }

      if (!mounted) {
        background.destroy()
        return
      }

      /**
       * Fade the WebGL viewport out as the last panel (posthero2) exits the
       * top of the screen. This guarantees the canvas is hidden by the time
       * the next section (Partners) is in view, regardless of total document
       * height — the previous `start: 'bottom top'` of the scroll wrapper
       * could never fire if the document was shorter than scrollWrapper.height
       * (which it is, since Partners is shorter than a viewport).
       */
      const lastPanel = sectionPanels[sectionPanels.length - 1] ?? scrollWrapper
      viewportScrollTrigger = ScrollTrigger.create({
        trigger: lastPanel,
        start: 'bottom 80%',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          gsap.set(container, { autoAlpha: 1 - self.progress })
        }
      })

      // Final refresh once everything is in place so trigger ranges match layout.
      ScrollTrigger.refresh()
      background.syncFromScroll()

      const tick = () => {
        background?.syncFromScroll()
        background?.render()
        rafId = requestAnimationFrame(tick)
      }

      tick()
    }

    init()
    window.addEventListener('resize', onResize)

    return () => {
      mounted = false
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      viewportScrollTrigger?.kill()
      background?.destroy()
    }
  }, [lenis])

  return (
    <div ref={scrollRef} id='gl-container' className='gl-bg-scroll'>
      <div ref={viewportRef} id='gl-scroller' className='gl-bg-viewport' />

      <div ref={overlayRef} className='gl gl-bg-overlay'>
        <div
          className='gl-inner gl-bg-panel gl-bg-panel--hero'
          data-bg-section='0'
        >
          <div className='hero-chrome'>{heroChrome}</div>
        </div>

        <div
          className='gl-inner gl-bg-panel gl-bg-panel--post gl-bg-panel--posthero'
          data-bg-section='1'
        >
          <Posthero />
        </div>

        <div
          className='gl-inner gl-bg-panel gl-bg-panel--post gl-bg-panel--posthero2'
          data-bg-section='2'
        >
          <Posthero2 />
        </div>
      </div>
    </div>
  )
}
