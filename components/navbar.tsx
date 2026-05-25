'use client'

import React, { useRef } from 'react'
import Link from 'next/link'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import ScrambleTextPlugin from 'gsap/ScrambleTextPlugin'

gsap.registerPlugin(ScrambleTextPlugin)

const NAV_LINKS = [
  { href: '/', label: 'SESSIONS' },
  { href: '/', label: 'SHOP' },
  { href: '/', label: 'PATNERS' },
  { href: '/', label: 'CONTACT US' }
] as const

const Navbar = () => {
  const navbarRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>(
        '.nav-link-item',
        navbarRef.current
      )

      const cleanups: Array<() => void> = []

      items.forEach((item) => {
        const label = item.querySelector<HTMLElement>('.nav-link-label')
        if (!label) return

        const original = label.innerText.trim()

        const resetLabel = () => {
          label.textContent = original
        }

        const onEnter = () => {
          gsap.killTweensOf(label)
          resetLabel()
          gsap.to(label, {
            duration: 0.75,
            ease: 'power2.out',
            scrambleText: {
              text: original,
              chars: 'upperCase',
              revealDelay: 0.12,
              speed: 0.35
            }
          })
        }

        const onLeave = () => {
          gsap.killTweensOf(label)
          gsap.to(label, {
            duration: 0.5,
            ease: 'power2.inOut',
            scrambleText: {
              text: original,
              chars: 'upperCase',
              revealDelay: 0,
              speed: 0.55
            },
            onComplete: resetLabel,
            onKill: resetLabel
          })
        }

        item.addEventListener('mouseenter', onEnter)
        item.addEventListener('mouseleave', onLeave)

        cleanups.push(() => {
          item.removeEventListener('mouseenter', onEnter)
          item.removeEventListener('mouseleave', onLeave)
          gsap.killTweensOf(label)
          resetLabel()
        })
      })

      return () => cleanups.forEach((cleanup) => cleanup())
    },
    { scope: navbarRef }
  )

  useGSAP(
    () => {
      gsap.from(navbarRef.current, {
        y: -100,
        opacity: 0,
        duration: 1,
        ease: 'power2.inOut',
        delay: 2.2
      })
    },
    { scope: navbarRef }
  )

  return (
    <nav
      ref={navbarRef}
      className='w-full h-[72px] fixed top-0 left-0 z-50 flex items-center justify-between px-5'
    >
      <ul className='flex items-center gap-4 w-fit'>
        {NAV_LINKS.map((link) => (
          <li
            key={link.label}
            className='nav-link-item text-[13px] font-semibold cursor-pointer'
          >
            <Link href={link.href} className='inline-block'>
              <span className='nav-link-label'>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h3 className='logo text-base font-bold cursor-pointer'>LDN SLCT</h3>

      <button className='button button--isi text-sm font-semibold uppercase tracking-wide'>
        Join a run
      </button>
    </nav>
  )
}

export default Navbar
