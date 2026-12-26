import React, { useLayoutEffect, useRef } from 'react'
import Booking from './Booking'
import { visits, clinicians, services } from './content'

export default function VisitDialog({ panel, onBook, onClose }) {
  const dialog = useRef(null)
  const visit = visits[panel.service]
  const image = services[panel.service][1]
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  useLayoutEffect(() => {
    dialog.current.scrollTop = 0
    dialog.current.querySelector('.close').focus({ preventScroll: true })
  }, [panel])

  function closeOutside(event) {
    if (event.target !== dialog.current) return
    const { left, right, top, bottom } = dialog.current.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose()
  }

  return (
    <dialog ref={dialog} className={panel.treatment ? 'treatment-dialog' : undefined}
      aria-labelledby="dialog-title" onCancel={onClose} onClick={closeOutside}>
      <button className="circle close" aria-label="Close" onClick={onClose}>×</button>
      {panel.booking ? <Booking panel={panel} onClose={onClose} /> : (
        <div className="dialog-body">
          {panel.treatment && <div className="detail-photo"><img alt="" src={'/' + image + '.webp'} /></div>}
          <div className="detail-copy">
            <h2 id="dialog-title">{panel.title}</h2>
            <p>{panel.detail}</p>
            {panel.treatment && (
              <>
                <div className="visit-meta">First visit · {visit.duration} min · ${visit.fee}</div>
                <h3>How it works</h3>
                <ol>{visit.steps.map(step => <li key={step}>{step}</li>)}</ol>
                <p>Available with {clinicians.filter(item => item.services.includes(panel.service)).map(item => item.name).join(' and ')}</p>
              </>
            )}
            <button className="pill" onClick={() => onBook(panel.service)}>
              Book a visit <span className="arrow">↗</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
