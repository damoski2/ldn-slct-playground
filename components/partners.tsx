import React from 'react'

const PARTNERS = [
  {
    id: 'nike',
    name: 'NIKE',
    desc: 'Kit partnership and event co-sponsorship. London Select runners run in the gear that matters.',
    tag: 'Kit · Events · Activations'
  },
  {
    id: 'fitness-first',
    name: (
      <>
        FITNESS
        <br />
        FIRST
      </>
    ),
    desc: "Access to strength facilities for cross-training. The gym that understands the runner's body.",
    tag: 'Strength · Recovery · Access'
  },
  {
    id: 'athlos',
    name: 'ATHLOS',
    desc: 'Race event partnership. Where London Select runners go to compete and represent the science.',
    tag: 'Racing · Competition · Brand'
  }
]

const Partners = () => {
  return (
    <section id='partners' className='partners'>
      <div className='partners-inner'>
        <div className='partners-label'>
          <span>Brand Partners</span>
          <span>The company we keep</span>
        </div>

        <div className='partners-row'>
          {PARTNERS.map((partner) => (
            <div className='partner-cell' key={partner.id}>
              <div>
                <div className='partner-name'>{partner.name}</div>
                <div className='partner-desc'>{partner.desc}</div>
              </div>
              <div className='partner-tag'>{partner.tag}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Partners
