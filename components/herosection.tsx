'use client'

import React from 'react'
import WebGLBackgroundApp from '@/components/WebGLBackgroundApp'
import WebGLTextApp from '@/components/WebGLTextApp'
import SplitText from 'gsap/src/SplitText'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const heroChrome = (
  <>
    <div className='hero__meta flex items-center justify-between'>
      <p className='max-w-[90px] animate-text-by-line text-sm text-white'>
        Unlocking London fastest Community
      </p>
      <p className='max-w-[90px] animate-text-by-line text-right text-sm text-white'>
        Grounded In science since 2019
      </p>
    </div>

    <section className='hero flex-1'>
      <h1 data-animation='webgl-text' data-webgl-hero className='hero__title'>
        LONDON SELECT
      </h1>
    </section>
  </>
)

const Herosection = () => {
  useGSAP(() => {
    SplitText.create('.animate-text-by-line', {
      type: 'lines, words',
      mask: 'lines',
      autoSplit: true,
      onSplit (self) {
        return gsap.from(self.words, {
          duration: 1,
          y: 100,
          autoAlpha: 0,
          stagger: 0.05,
          delay: 2.2,
          ease: 'power2.inOut'
        })
      }
    })
  })

  return (
    <>
      <WebGLBackgroundApp heroChrome={heroChrome} />
      <WebGLTextApp />
    </>
  )
}

export default Herosection
