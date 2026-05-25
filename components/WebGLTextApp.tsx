'use client'

import { useEffect } from 'react'
import * as THREE from 'three'
import { useLenis } from '@/hooks/LenisProvider'
import Commons from '@/lib/webgl/Commons'
import WebGLText from '@/lib/webgl/WebGLText'
import PostProcessing from '@/lib/webgl/PostProcessing'

const waitForLayout = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })

export default function WebGLTextApp () {
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return

    let texts: WebGLText[] = []
    let postProcessing: PostProcessing | null = null
    let commons: Commons | null = null
    let rafId = 0
    let mounted = true

    const onResize = () => {
      commons?.onResize()
      texts.forEach((text) => text.onResize())
      postProcessing?.onResize()
    }

    const init = async () => {
      await document.fonts.ready

      const scrollZone = document.getElementById('gl-container')
      if (scrollZone && scrollZone.offsetHeight < window.innerHeight * 2) {
        await new Promise<void>((resolve) => {
          const check = () => {
            if (scrollZone.offsetHeight >= window.innerHeight * 2) {
              resolve()
            } else {
              requestAnimationFrame(check)
            }
          }
          check()
        })
      }

      await waitForLayout()
      if (!mounted) return

      commons = Commons.getInstance()
      commons.init(lenis)

      const scene = new THREE.Scene()
      const elements = document.querySelectorAll(
        '[data-animation="webgl-text"]'
      )

      texts = Array.from(elements).map(
        (el) =>
          new WebGLText({
            element: el as HTMLElement,
            scene
          })
      )

      await waitForLayout()
      texts.forEach((text) => text.onResize())

      postProcessing = new PostProcessing({ scene })

      const update = () => {
        commons?.update()
        texts.forEach((text) => text.update())
        postProcessing?.update()
        rafId = requestAnimationFrame(update)
      }

      update()
    }

    init()
    window.addEventListener('resize', onResize)

    return () => {
      mounted = false
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      texts.forEach((text) => text.destroy())
      commons?.destroy()
    }
  }, [lenis])

  return null
}
