import React, { useState } from 'react'
import { clinicians, studios, reviews, services } from './content'
import { availableDays } from './availability'

function Team({ onBook }) {
  const [selected, setSelected] = useState(0)
  return (
    <section id="studio">
      <h2>Our dentists</h2>
      <div className="team">
        <div className="photo">
          <img src="/team.webp" loading="lazy" alt="Maya, Theo and Nina in the dental studio" />
        </div>
        <div className="profiles">
          {clinicians.map((doctor, index) => (
            <article key={doctor.name}>
              <button className="profile" aria-expanded={selected === index}
                onClick={() => setSelected(selected === index ? -1 : index)}>
                <span><strong>{doctor.name}</strong>{doctor.specialty}</span>
                <span aria-hidden="true">{selected === index ? '−' : '+'}</span>
              </button>
              {selected === index && (
                <div className="profile-info">
                  <p>{doctor.bio}</p>
                  <p className="meta">{doctor.experience} years in practice · {doctor.branch}</p>
                  <button className="inline-link" onClick={() => onBook(doctor.services[0], doctor)}>
                    Next visit {availableDays(doctor)[0].label} <span>↗</span>
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function LocationMap({ index, onSelect }) {
  return (
    <div className="map" role="group" aria-label="Illustrated map of both studios">
      <div className="map-blocks" aria-hidden="true" />
      <div className="park">Willow Square</div>
      <div className="river" aria-hidden="true" />
      <div className="road willow">Willow Street</div>
      <div className="road avenue">Oak Avenue</div>
      <div className="road walk">River Walk</div>
      <div className="road bridge">Footbridge</div>
      {studios.map(({ name }, i) => (
        <button key={name} className={'pin pin-' + i} aria-pressed={i === index}
          onClick={() => onSelect(i)}><span aria-hidden="true" />{name}</button>
      ))}
    </div>
  )
}

function Locations({ onBook, index, setIndex }) {
  const [showMap, setShowMap] = useState(true)
  const studio = studios[index]
  const doctor = clinicians.find(item => item.branch === studio.name)
  return (
    <section className="locations" id="locations">
      <div>
        <h2>Our studios</h2>
        <div className="filters" role="group" aria-label="Select a studio">
          {studios.map(({ name }, i) => (
            <button key={name} aria-pressed={index === i} onClick={() => setIndex(i)}>{name}</button>
          ))}
        </div>
        <div key={studio.name} className="location" aria-live="polite">
          <h3>{studio.address}</h3>
          <p>Monday to Friday, 9 am to 5 pm</p>
          <p>{studio.directions} {studio.access}</p>
          <button className="pill" onClick={() => onBook(0, doctor)}>Book at {studio.name} <span className="arrow">↗</span></button>
        </div>
      </div>
      <div>
        {showMap ? <LocationMap index={index} onSelect={setIndex} /> : (
          <div className="photo">
            <img src="/studio.webp" loading="lazy" alt="Sunlit treatment room with a sage dental chair and oak cabinets" />
          </div>
        )}
        <button className="inline-link map-toggle" onClick={() => setShowMap(!showMap)}>
          {showMap ? 'See the treatment room' : 'View studio map'} <span>↗</span>
        </button>
      </div>
    </section>
  )
}

function Reviews() {
  const [index, setIndex] = useState(0)
  const review = reviews[index]
  const change = step => setIndex(current => (current + step + reviews.length) % reviews.length)
  return (
    <section id="reviews" aria-label="Patient stories">
      <div>
        <h2>Patient reviews</h2>
        <div className="slides">
          <button className="circle" aria-label="Previous review" onClick={() => change(-1)}>←</button>
          <button className="circle" aria-label="Next review" onClick={() => change(1)}>→</button>
          <span>{index + 1} / {reviews.length}</span>
        </div>
      </div>
      <div className="quote" aria-live="polite">
        <figure key={review.name}>
          <blockquote>“{review.text}”</blockquote>
          <figcaption><strong>{review.name}</strong> · {services[review.service][0]} with {clinicians[review.doctor].name}</figcaption>
        </figure>
      </div>
    </section>
  )
}

export default function Studio({ onBook, location, onLocation }) {
  return (
    <>
      <Team onBook={onBook} />
      <Locations onBook={onBook} index={location} setIndex={onLocation} />
      <Reviews />
    </>
  )
}
