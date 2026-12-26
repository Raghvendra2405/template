import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { services, slides, studios, visits } from './content'
import { nextOpening } from './availability'
import ToothScene from './ToothScene'
import VisitDialog from './VisitDialog'
import Studio from './Studio'
import Chat from './Chat'
import './style.css'

const sections = [
  ['treatments', 'Treatments'], ['studio', 'Our team'], ['locations', 'Locations'], ['reviews', 'Reviews'], ['faq', 'FAQs']
]

function Header({ onBook }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)
  const menu = useRef(null)

  useEffect(() => {
    function updateActive() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const visible = sections.filter(([id]) =>
        document.getElementById(id).getBoundingClientRect().top <= window.innerHeight * .35)
      setActive(atEnd ? 'faq' : visible.at(-1)?.[0])
    }
    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!menu.current.contains(event.target)) setOpen(false)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        menu.current.focus()
      }
    }
    document.addEventListener('click', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('click', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header>
      <a href="#home" className="brand" aria-label="Forma Dental Studio home">
        <svg viewBox="0 0 48 50" aria-hidden="true">
          <path d="M24 9C13 1 3 6 4 18c1 7 4 9 5 18 1 8 5 11 8 5l5-13c1-3 4-3 5 0l5 13c3 6 6 2 7-5 1-9 6-13 5-21C43 6 36 3 24 9Zm-7 0q7 5 15 1" />
        </svg>
        <span>Forma<small>Dental Studio</small></span>
      </a>
      <button className="pill book" onClick={onBook}>Book a visit <span className="arrow">↗</span></button>
      <button ref={menu} id="menu" aria-expanded={open} aria-controls="navigation"
        aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
      <nav id="navigation" className={open ? 'open' : ''} aria-label="Main">
        {sections.map(([id, label]) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  )
}

const categories = {
  'All treatments': [0, 1, 2, 3, 4, 5],
  'General care': [0, 5],
  'Cosmetic care': [1, 3],
  'Restorative care': [2, 4]
}

function Treatments({ onSelect }) {
  const [category, setCategory] = useState('All treatments')
  return (
    <section id="treatments">
      <div className="catalog-heading">
        <h2>Treatments</h2>
      </div>
      <div className="filters" role="group" aria-label="Filter treatments">
        {Object.keys(categories).map(label => (
          <button key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>
            {label}
          </button>
        ))}
      </div>
      <div id="services" aria-live="polite">
        {categories[category].map(service => {
          const [title, image, detail] = services[service]
          return (
            <button key={title} aria-haspopup="dialog"
              onClick={() => onSelect({ title, detail, service, treatment: true })}>
              <span className="service-photo"><img loading="lazy" src={'/' + image + '.webp'} alt="" /></span>
              <span className="service-name">{title}</span>
              <span className="arrow" aria-hidden="true">↗</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Questions() {
  return (
    <>
      <section id="faq">
        <h2>Before your visit</h2>
        <details>
          <summary>What happens at my first appointment?</summary>
          <p>We’ll discuss your goals, examine your teeth and gums, and review any scans you need. You’ll leave with a written plan and estimate.</p>
        </details>
        <details>
          <summary>Where are the studios?</summary>
          <p>Our Downtown studio is at 24 Willow Street. Our Riverside studio is at 18 River Walk. Both are open Monday to Friday, 9 am to 5 pm.</p>
        </details>
        <details>
          <summary>What if I feel nervous about treatment?</summary>
          <p>Tell us when you book. We can set aside time to explain each step, take breaks and discuss comfort options with you.</p>
        </details>
        <details>
          <summary>Can I use dental insurance?</summary>
          <p>Bring your insurance details so we can help you check coverage before treatment.</p>
        </details>
      </section>
    </>
  )
}

function Footer({ onBook, onSelect, onLocation }) {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <a href="#home" className="brand"><span>Forma<small>Dental Studio</small></span></a>
          <p>Personalized dental care for every stage of life.</p>
          <button className="pill" onClick={onBook}>Book a visit <span className="arrow">↗</span></button>
        </div>
        <div>
          <h3>Explore</h3>
          {sections.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
        </div>
        <div>
          <h3>Treatments</h3>
          {services.map(([title, , detail], service) => (
            <button key={title} onClick={() => onSelect({ title, detail, service, treatment: true })}>{title}</button>
          ))}
        </div>
        <div>
          <h3>Visit us</h3>
          {studios.map((studio, index) => (
            <a key={studio.name} href="#locations" onClick={() => onLocation(index)}>{studio.name} · {studio.address}</a>
          ))}
          <p>Monday to Friday, 9 am – 5 pm</p>
          <p>+1 (555) 010-0142<br />hello@formadental.example</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Forma Dental Studio</span>
        <small>Concept preview · Reviews, fees and availability are fictional.</small>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  )
}

function App() {
  const [mode, setMode] = useState(0)
  const [displayed, setDisplayed] = useState(0)
  const [offer, setOffer] = useState(0)
  const [panel, setPanel] = useState(null)
  const [location, setLocation] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const features = slides[displayed].slice(4)
  const firstVisit = visits[offer]
  const { doctor, day: nextVisit } = nextOpening(offer)
  function book(service, doctor) {
    setPanel({ booking: true, service, doctor })
  }
  const advanceModel = useCallback(() => {
    setMode(current => (current + 1) % slides.length)
  }, [])

  function selectTreatment(index) {
    setOffer(index)
    setMode(index)
  }

  return (
    <>
      <div className="landing" id="home">
        <Header onBook={() => book(offer, doctor)} />
        <main>
          <div className="copy">
            <div className="headlines" aria-live="polite">
              {slides.map(([category, title, subheading, intro], index) => (
                <div key={category} className="headline" aria-hidden={index !== offer}>
                  <div className="eyebrow">{category}</div>
                  <h1>{title}<br /><em>{subheading}</em></h1>
                  <p className="intro">{intro}</p>
                </div>
              ))}
            </div>
            <div className="actions">
              <button className="pill book" onClick={() => book(offer, doctor)}>
                Book appointment <span className="arrow">↗</span>
              </button>
              <a href="#treatments">Explore treatments <span>↓</span></a>
            </div>
            <div className="next-visit">
              <div><span>First visit</span><strong>{firstVisit.duration} min · ${firstVisit.fee}</strong></div>
              <button onClick={() => book(offer, doctor)}>
                <span>Next opening · {doctor.branch}</span>
                <strong>{nextVisit.label} · {nextVisit.slots[0]} ↗</strong>
              </button>
            </div>
          </div>
          <ToothScene mode={mode} displayed={displayed} onDisplay={setDisplayed}
            features={features} labels={['Checkup', 'Veneers', 'Implants']} paused={Boolean(panel) || chatOpen}
            onSelect={selectTreatment} onAdvance={advanceModel} />
        </main>
      </div>
      <Treatments onSelect={setPanel} />
      <Studio onBook={book} location={location} onLocation={setLocation} />
      <Questions />
      <Footer onBook={() => book(0)} onSelect={setPanel} onLocation={setLocation} />
      <Chat open={chatOpen} setOpen={setChatOpen} onBook={book} onSelect={setPanel} />
      {panel && <VisitDialog panel={panel} onBook={book} onClose={() => setPanel(null)} />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
