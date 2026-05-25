'use client'

import Herosection from '@/components/herosection'
import Navbar from '@/components/navbar'
import Fixedcta from '@/components/fixedcta'
import Preloader from '@/components/Preloader'
import Partners from '@/components/partners'
import Faq from '@/components/faq'
import Footer from '@/components/footer'

export default function Home () {
  return (
    <div>
      <Preloader />

      <Navbar />
      <Fixedcta />

      <main>
        <Herosection />
        <Partners />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
