import React, { useLayoutEffect, useRef, useState } from 'react'
import { clinicians, services, studios, visits } from './content'
import { availableDays, providersFor } from './availability'

function schedule(service, branch, preferred) {
  const options = providersFor(service, branch)
  const doctor = options.includes(preferred) ? preferred : options[0]
  const days = availableDays(doctor)
  return { service, branch, doctor, days, date: days[0], time: days[0].slots[0] }
}

export default function Booking({ panel, onClose }) {
  const [selection, setSelection] = useState(() => {
    const doctor = panel.doctor ?? clinicians.find(item => item.services.includes(panel.service))
    return schedule(panel.service, doctor.branch, doctor)
  })
  const [patient, setPatient] = useState('')
  const [review, setReview] = useState(false)
  const title = useRef(null)
  const { service, branch, doctor, days, date, time } = selection

  useLayoutEffect(() => {
    title.current.closest('dialog').scrollTop = 0
    title.current.focus({ preventScroll: true })
  }, [review])

  function changeService(index) {
    const available = providersFor(index, branch)
    const nextBranch = available.length ? branch : clinicians.find(item => item.services.includes(index)).branch
    setSelection(schedule(index, nextBranch, doctor))
  }

  function changeDate(label) {
    const next = days.find(item => item.label === label)
    setSelection({ ...selection, date: next, time: next.slots[0] })
  }

  if (review) {
    return (
      <div className="dialog-body">
        <h2 ref={title} tabIndex={-1} id="dialog-title">Visit preview</h2>
        <dl>
          <dt>Patient</dt><dd>{patient.trim()}</dd>
          <dt>Treatment</dt><dd>{services[service][0]}</dd>
          <dt>Clinician</dt><dd>{doctor.name}</dd>
          <dt>Studio</dt><dd>{branch}</dd>
          <dt>Date</dt><dd>{date.label}</dd>
          <dt>Time</dt><dd>{time}</dd>
          <dt>Visit length</dt><dd>{visits[service].duration} minutes</dd>
        </dl>
        <p>This is a sample request. Your appointment has not been booked.</p>
        <button className="pill" onClick={onClose}>Done</button>
        <button className="edit" onClick={() => setReview(false)}>Edit details</button>
      </div>
    )
  }

  return (
    <div className="dialog-body">
      <h2 ref={title} tabIndex={-1} id="dialog-title">Book a visit</h2>
      <p>Demo booking with sample availability. No information will be sent.</p>
      <form onSubmit={event => { event.preventDefault(); setReview(true) }}>
        <label>Patient name
          <input name="patient" autoComplete="off" required maxLength={80} pattern=".*\S.*"
            placeholder="Alex Taylor" value={patient} onChange={event => setPatient(event.target.value)} />
        </label>
        <label>Treatment
          <select name="service" value={service} onChange={event => changeService(Number(event.target.value))}>
            {services.map(([title], index) => <option value={index} key={title}>{title}</option>)}
          </select>
        </label>
        <div className="booking-row">
          <label>Studio
            <select name="branch" value={branch} onChange={event => setSelection(schedule(service, event.target.value))}>
              {studios.map(({ name }) => (
                <option key={name} disabled={!providersFor(service, name).length}>{name}</option>
              ))}
            </select>
          </label>
          <label>Clinician
            <select name="doctor" value={doctor.name} onChange={event => {
              const next = clinicians.find(item => item.name === event.target.value)
              setSelection(schedule(service, branch, next))
            }}>
              {providersFor(service, branch).map(item => <option key={item.name}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <label>Available dates
          <select name="date" value={date.label} onChange={event => changeDate(event.target.value)}>
            {days.map(item => <option key={item.label}>{item.label}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Available times</legend>
          <div className="slots" key={date.label}>
            {date.slots.map(slot => (
              <button type="button" key={slot} aria-pressed={slot === time}
                onClick={() => setSelection({ ...selection, time: slot })}>{slot}</button>
            ))}
          </div>
        </fieldset>
        <button className="pill">Review request <span className="arrow">→</span></button>
      </form>
    </div>
  )
}
