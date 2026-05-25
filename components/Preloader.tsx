'use client'

import Image from 'next/image'
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import preloaderArt from '@/assets/images/preloader.svg'

const INTRO = {
  delay: 1,
  hold: 0.35,
  duration: 1.7,
  ease: 'power2.inOut'
} as const

export default function Preloader () {
  const preloaderRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const preloader = preloaderRef.current
    const stage = stageRef.current
    if (!preloader || !stage) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (prefersReducedMotion) {
      preloader.style.display = 'none'
      return
    }

    document.body.classList.add('preloader-active')

    const ctx = gsap.context(() => {
      gsap.set(stage, { scale: 1, transformOrigin: '50% 50%' })
      gsap.set(preloader, { opacity: 1, visibility: 'visible' })

      const tl = gsap.timeline({
        delay: INTRO.delay,
        onComplete: () => {
          preloader.style.visibility = 'hidden'
          preloader.style.pointerEvents = 'none'
          document.body.classList.remove('preloader-active')
        }
      })

      tl.to({}, { duration: INTRO.hold })

      tl.to(stage, {
        scale: 300,
        duration: INTRO.duration,
        ease: INTRO.ease
      })

      tl.to(
        preloader,
        {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out'
        },
        `-=${INTRO.duration * 0.25}`
      )
    }, preloader)

    return () => {
      ctx.revert()
      document.body.classList.remove('preloader-active')
    }
  }, [])

  return (
    <div ref={preloaderRef} aria-hidden className='preloader'>
      <div ref={stageRef} className='preloader__stage'>
        <div className='preloader__art'>
          <Image
            src={preloaderArt}
            alt=''
            fill
            priority
            className='object-cover'
          />
        </div>
      </div>
    </div>
  )
}
