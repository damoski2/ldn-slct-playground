import Link from 'next/link'
import React, { useState } from 'react'

const socialLinks = [
  {
    icon: 'https://www.instagram.com/ldn_slct/',
    label: 'Instagram',
    href: 'https://www.instagram.com/ldn_slct/'
  },
  {
    icon: 'https://www.instagram.com/ldn_slct/',
    label: 'X',
    href: 'https://www.instagram.com/ldn_slct/'
  },
  {
    icon: 'https://www.instagram.com/ldn_slct/',
    label: 'LinkedIN',
    href: 'https://www.instagram.com/ldn_slct/'
  },
  {
    icon: 'https://www.instagram.com/ldn_slct/',
    label: 'TikTok',
    href: 'https://www.instagram.com/ldn_slct/'
  }
]

const fixedcta = () => {
  return (
    <div className='fixed bottom-0 left-0 right-0 z-50 h-[72px] px-5'>
      <p className='clock'></p>
      <div className='flex items-center justify-between'>
        {socialLinks.map(link => (
          <Link href={link.href} key={link.label}>
            <span className='text-white text-sm font-semibold'>
              {link.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default fixedcta
