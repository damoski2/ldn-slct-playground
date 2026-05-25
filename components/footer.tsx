import React from 'react'

const footer = () => {
  return (
    <footer>
      <div className='footer-grid'>
        <div className='footer-brand'>
          LDN
          <br />
          SLCT
        </div>
        <div className='footer-nav'>
          <a href='#sessions'>Sessions</a>
          <a href='#about'>Science</a>
          <a href='#partners'>Partners</a>
          <a href='#faq'>FAQ</a>
          <a href='#'>Contact</a>
        </div>
        <div className='footer-socials'>
          <a href='#'>Instagram</a>
          <a href='#'>Strava</a>
          <a href='#'>X</a>
        </div>
      </div>
      <div className='footer-bottom'>
        <div className='footer-copy'>
          © 2025 London Select. All rights reserved.
        </div>
        <div className='footer-usp'>
          The only running community in London grounded in a scientific approach
          to develop every runner.
        </div>
      </div>
    </footer>
  )
}

export default footer
