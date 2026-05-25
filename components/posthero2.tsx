'use client'

import React, { useRef } from 'react'
import ScrollTrigger from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import SplitText from 'gsap/SplitText'

const Posthero2 = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      const el = textRef.current
      if (!el) return

      gsap.set(el, { autoAlpha: 0 })

      let splitInstance: SplitText | null = null

      // use once:true so animation is triggered only once, no reverse animation on scroll up
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top top+=50%',
        once: true, // This makes the animation only happen once and not reverse
        //markers: true,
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
                ease: 'power2.out',
              })
            },
          })
        },
        // Do not include onLeave or onEnterBack handlers; animation only plays forward
      })

      return () => {
        splitInstance?.revert()
        trigger.kill()
      }
    },
    { scope: containerRef }
  )

  return (
    <div
      ref={containerRef}
      className='posthero2 content flex w-full items-center justify-center px-5'
    >
      <div className='container posthero2__container'>
        <section className='section__main__content'>
          <p className='text__2 text-white' ref={textRef}>
            We expect you to respect the space, support all runners and provide
            welcoming and supportive energy. Ldnslct is a third space, all about
            choosing lifestyle options that are beneficial for you and the
            people around you. We are here to empower each other through
            running. We do not tolerate any sort of abuse or intimidation.
            Please show appreciation to the Photographers and people supporting
          </p>
        </section>
      </div>
    </div>
  )
}

export default Posthero2
