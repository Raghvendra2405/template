import React, { useEffect, useRef, useState } from 'react'
import { services, studios, visits } from './content'
import { nextOpening } from './availability'
import './chat.css'

const topics = ['Book a visit', 'Treatments', 'Hours & locations']
const welcome = {
  text: 'Hi, I’m Forma’s studio assistant. What would you like to know?',
  choices: topics
}
const keywords = [
  /checkup|check.up|cleaning|general|first visit|exam/,
  /smile|veneer|whiten|cosmetic/,
  /implant|missing tooth/,
  /aligner|braces|orthodont/,
  /restor|filling|crown/,
  /child|kid|pediatric/
]

function reply(question, current) {
  const query = question.toLowerCase()
  const match = keywords.findIndex(pattern => pattern.test(query))
  const service = match >= 0 ? match : current
  if (/parking/.test(query)) {
    return { text: studios.map(item => item.name + ' · ' + item.access).join('\n'), choices: topics }
  }
  if (/location|where|address|hours|open time|downtown|riverside|map/.test(query)) {
    const places = studios.map(item => item.name + ' · ' + item.address).join('\n')
    return { text: 'Both studios are open Monday to Friday, 9 am to 5 pm.\n' + places, choices: ['Book a visit', 'Treatments'] }
  }
  if (/insurance|coverage/.test(query)) {
    return { text: 'Bring your insurance details to your first visit. The studio can help you check coverage before treatment.', choices: topics }
  }
  if (/book|appointment|availability|available|opening|schedule|slot/.test(query)) {
    const index = service ?? 0
    const { doctor, day } = nextOpening(index)
    return {
      text: 'The next opening for ' + services[index][0].toLowerCase() + ' is ' + day.label + ' at ' +
        day.slots[0] + ' with ' + doctor.name + ' at ' + doctor.branch + '.',
      service: index, action: 'booking', choices: ['Treatments', 'Hours & locations']
    }
  }
  if (match >= 0 || (service != null && /cost|fee|price|how much|how long|duration/.test(query))) {
    const { fee, duration } = visits[service]
    return {
      text: 'The first visit for ' + services[service][0].toLowerCase() + ' takes ' + duration + ' minutes and costs $' + fee + '.',
      service, action: 'details', choices: ['Book a visit', 'Treatments']
    }
  }
  if (/treatment|cost|fee|price|how much|procedure|service/.test(query)) {
    return { text: 'Which treatment would you like to explore?', choices: services.map(([title]) => title) }
  }
  return { text: 'I can help with appointments, treatments and studio hours. Choose a topic below or ask about a specific treatment.', choices: topics }
}

export default function Chat({ open, setOpen, onBook, onSelect }) {
  const [messages, setMessages] = useState([welcome])
  const [question, setQuestion] = useState('')
  const launcher = useRef(null)
  const closeButton = useRef(null)
  const panel = useRef(null)
  const history = useRef(null)
  const latest = messages.at(-1)

  useEffect(() => {
    if (open) closeButton.current.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    const viewport = window.visualViewport
    if (!open || !viewport) return
    function resize() {
      panel.current.style.setProperty('--visible-height', viewport.height + 'px')
      panel.current.style.setProperty('--visible-top', viewport.offsetTop + 'px')
      history.current.scrollTop = history.current.scrollHeight
    }
    resize()
    viewport.addEventListener('resize', resize)
    viewport.addEventListener('scroll', resize)
    return () => {
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', resize)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    history.current.scrollTop = history.current.scrollHeight
    if (messages.length > 1 && document.activeElement === document.body) {
      history.current.querySelector('.chat-options button').focus({ preventScroll: true })
    }
  }, [messages, open])

  function close() {
    setOpen(false)
    launcher.current.focus()
  }

  function send(text) {
    const value = text.trim()
    if (!value) return
    setMessages(previous => [...previous, { text: value, user: true }, reply(value, latest.service)])
    setQuestion('')
  }

  function followUp() {
    const service = latest.service
    close()
    if (latest.action === 'booking') {
      onBook(service, nextOpening(service).doctor)
    } else {
      const [title, , detail] = services[service]
      onSelect({ title, detail, service, treatment: true })
    }
  }

  return (
    <aside className="chat" aria-label="Studio assistant" onKeyDown={event => {
      if (event.key === 'Escape' && open) close()
    }}>
      <button ref={launcher} className="chat-launcher" aria-expanded={open} aria-controls="studio-chat"
        aria-label={open ? 'Close chat' : 'Open chat'} onClick={() => setOpen(!open)}>
        {open ? '×' : <span className="chat-icon" aria-hidden="true" />}
      </button>
      {open && (
        <div id="studio-chat" ref={panel} role="region" aria-label="Chat with Forma">
          <div className="chat-heading">
            <div><strong>Forma</strong><span>Studio assistant · Demo</span></div>
            <button ref={closeButton} onClick={close} aria-label="Close assistant">×</button>
          </div>
          <div className="chat-history" ref={history}>
            <div role="log" aria-live="polite" aria-relevant="additions">
              {messages.map((message, index) => (
                <p className={message.user ? 'visitor' : 'assistant'} key={index}>{message.text}</p>
              ))}
            </div>
            <div className="chat-options">
              {latest.action && (
                <button className="chat-action" onClick={followUp}>
                  {latest.action === 'booking' ? 'Choose a time' : 'View treatment'} ↗
                </button>
              )}
              {latest.choices.map(choice => <button key={choice} onClick={() => send(choice)}>{choice}</button>)}
            </div>
          </div>
          <form onSubmit={event => { event.preventDefault(); send(question) }}>
            <input placeholder="Ask about a visit" aria-label="Message" autoComplete="off"
              maxLength={300} value={question} onChange={event => setQuestion(event.target.value)} />
            <button aria-label="Send message" disabled={!question.trim()}>↑</button>
          </form>
        </div>
      )}
    </aside>
  )
}
