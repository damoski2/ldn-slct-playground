import React, { useEffect } from 'react'

const Faq = () => {



    useEffect(()=>{
        document.querySelectorAll('.faq-item').forEach((item: any )=>{
            item.querySelector('.faq-q').addEventListener('click',()=>{
              const open = item.classList.contains('open');
              document.querySelectorAll('.faq-item').forEach(i=>i.classList.remove('open'));
              if(!open) item.classList.add('open');
            });
          });
    },[])


  return (
    <div className="faq-section" id="faq">
    <div className="faq-grid">
      <div className="faq-label reveal">FAQs</div>
      <div className="faq-items">
        <div className="faq-item">
          <div className="faq-q"><div className="faq-num">01</div><div className="faq-text">Do I need to be fast to join?</div><div className="faq-icon">+</div></div>
          <div className="faq-a">Absolutely not. Every session runs with paced groups for all levels. The science works whether you&apos;re chasing a sub-20 5K or your first 10K.</div>
        </div>
        <div className="faq-item">
          <div className="faq-q"><div className="faq-num">02</div><div className="faq-text">What does &quot;science-based&quot; actually mean?</div><div className="faq-icon">+</div></div>
          <div className="faq-a">Sessions are structured using periodisation — base, threshold, speed, recovery. Your coach understands heart-rate zones, lactate threshold, and VO2 max.</div>
        </div>
        <div className="faq-item">
          <div className="faq-q"><div className="faq-num">03</div><div className="faq-text">How do I join a session?</div><div className="faq-icon">+</div></div>
          <div className="faq-a">Register via the links above or follow @londonselect on Instagram. Sessions have a max capacity — register early to secure your spot.</div>
        </div>
        <div className="faq-item">
          <div className="faq-q"><div className="faq-num">04</div><div className="faq-text">Is there a membership fee?</div><div className="faq-icon">+</div></div>
          <div className="faq-a">Pay-as-you-go or monthly membership. DM @londonselect for current rates and partner discounts.</div>
        </div>
        <div className="faq-item">
          <div className="faq-q"><div className="faq-num">05</div><div className="faq-text">Where does &quot;London Select&quot; come from?</div><div className="faq-icon">+</div></div>
          <div className="faq-a">Not about who can join — it&apos;s about being deliberate in your approach. The runners who want more than miles. Who want to understand what they&apos;re doing and why.</div>
        </div>
      </div>
    </div>
  </div>
  )
}

export default Faq