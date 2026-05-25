'use client'

import React, { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitText from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import WebGLTextApp from '@/components/WebGLTextApp'

const STAT_TARGET = 500

const Posthero = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const statRef = useRef<HTMLSpanElement>(null)
  const introbodyRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const stat = statRef.current
      if (!stat) return

      const counter = { value: 0 }

      const trigger = ScrollTrigger.create({
        trigger: stat,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            value: STAT_TARGET,
            duration: 2.2,
            ease: 'power2.out',
            onUpdate: () => {
              stat.textContent = `${Math.round(counter.value)}+`
            }
          })
        }
      })

      return () => trigger.kill()
    },
    { scope: sectionRef }
  )

  useGSAP(() => {
    const el = introbodyRef.current
    if (!el) return

    gsap.set(el, { autoAlpha: 0 })
    let splitInstance: SplitText | null = null
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top+=65%',
      once: true,
      onEnter: () => {
        splitInstance = SplitText.create(el, {
          type: 'lines, words',
          mask: 'lines',
          autoSplit: true,
          onSplit (self) {
            gsap.set(el, { autoAlpha: 1 })
            return gsap.from(self.words, {
              duration: 1,
              y: 100,
              autoAlpha: 0,
              ease: 'power2.out'
            })
          }
        })
      }
    })


    return ()=>{
      splitInstance?.revert()
      trigger.kill()
    }
  }, {scope: sectionRef})

  return (
    <div className='posthero flex w-full flex-col items-center justify-center px-5'>
      <section id='about' ref={sectionRef} className='posthero__section'>
        <div className='intro-label'>Philosophy</div>
        <div className='intro-grid reveal'>
          <div className='intro-display' data-animation='webgl-text'>
            THE <em data-animation='webgl-text' >HEART</em>
            <br />
            OF LONDON
          </div>
          <div className='intro-body' ref={introbodyRef}>
            London Select connects runners, science, and the city. Not a generic
            running club — a community built on the conviction that every runner
            deserves a scientific foundation to grow.
            <br />
            <br />
            Coach-led. Data-informed. Run different.
          </div>
          <div className='intro-stat'>
            <strong>
              <span ref={statRef}>0+</span>
            </strong>
            <span>Runners across London</span>
          </div>
        </div>
      </section>
      <WebGLTextApp />
    </div>
  )
}

export default Posthero
