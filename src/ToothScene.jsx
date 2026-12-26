import React, { useEffect, useRef, useState } from 'react'

const initialView = { yaw: .22, pitch: .18 }
const moves = {
  ArrowRight: [.18, 0], ArrowLeft: [-.18, 0],
  ArrowUp: [0, .18], ArrowDown: [0, -.18]
}

export default function ToothScene({ mode, displayed, onDisplay, features, onSelect, onAdvance, labels, paused }) {
  const canvases = useRef([])
  const drag = useRef(null)
  const draw = useRef(null)
  const view = useRef(initialView)
  const activeMode = useRef(mode)
  const activeFeature = useRef(null)
  const scene = useRef(null)
  const explanation = useRef(null)
  const motion = useRef(null)
  const returnTimer = useRef(null)
  const [anchors, setAnchors] = useState([])
  const [selected, setSelected] = useState(null)
  const [ready, setReady] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [visible, setVisible] = useState(true)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    let inView = true
    function updateVisible() {
      setVisible(inView && !document.hidden)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      updateVisible()
    })
    observer.observe(scene.current)
    document.addEventListener('visibilitychange', updateVisible)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', updateVisible)
    }
  }, [])

  const idle = playing && visible && !paused && !interacting && selected === null
  useEffect(() => {
    if (!idle) return
    const timer = setTimeout(onAdvance, 12000)
    return () => clearTimeout(timer)
  }, [idle, mode, onAdvance])

  useEffect(() => {
    if (selected === null) return
    const note = explanation.current
    if (note.getBoundingClientRect().bottom > window.innerHeight) {
      note.scrollIntoView({ block: 'nearest' })
    }
  }, [selected])

  useEffect(() => {
    const worker = new Worker(new URL('./model.worker.js', import.meta.url), { type: 'module' })
    let busy = false
    let pending = false

    // Keep the latest view while the worker renders a frame.
    function requestFrame() {
      if (busy) {
        pending = true
        return
      }
      const resolution = Math.round(canvases.current[activeMode.current].clientWidth * window.devicePixelRatio)
      const size = drag.current || motion.current ? 540 : Math.min(1600, Math.max(540, resolution))
      busy = true
      pending = false
      worker.postMessage({ size, mode: activeMode.current, feature: activeFeature.current, ...view.current })
    }

    worker.onmessage = ({ data: { size, pixels, mode: frameMode, anchors, feature } }) => {
      if (frameMode === activeMode.current && feature === activeFeature.current) {
        const element = canvases.current[frameMode]
        if (element.width !== size) element.width = element.height = size
        element.getContext('2d').putImageData(new ImageData(pixels, size, size), 0, 0)
        onDisplay(frameMode)
        setReady(true)
        setAnchors(anchors)
        if (motion.current) {
          const { start, duration, from } = motion.current
          const progress = Math.min(1, (performance.now() - start) / duration)
          const remaining = (1 - progress) ** 3
          view.current = {
            yaw: initialView.yaw + (from.yaw - initialView.yaw) * remaining,
            pitch: initialView.pitch + (from.pitch - initialView.pitch) * remaining
          }
          if (progress === 1) motion.current = null
          pending = true
        }
      }
      busy = false
      if (pending) requestFrame()
    }
    draw.current = requestFrame
    const resize = new ResizeObserver(requestFrame)
    resize.observe(scene.current)
    return () => {
      resize.disconnect()
      worker.terminate()
    }
  }, [onDisplay])

  useEffect(() => {
    activeMode.current = mode
    const animate = !ready && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    view.current = animate ? { ...initialView, yaw: initialView.yaw - .78 } : initialView
    motion.current = animate ? { start: performance.now(), duration: 850, from: view.current } : null
    setInteracting(false)
    drag.current = null
    draw.current()
    return () => clearTimeout(returnTimer.current)
  }, [mode])

  function selectFeature(index) {
    if (mode !== displayed) return
    const next = index === selected ? null : index
    activeFeature.current = next
    setSelected(next)
    draw.current()
  }

  function closeFeature() {
    scene.current.querySelector('.point[aria-pressed=true]')?.focus({ preventScroll: true })
    selectFeature(null)
  }

  function selectModel(index) {
    if (selected !== null) selectFeature(null)
    onSelect(index)
  }

  function rotate(x, y) {
    motion.current = null
    const { yaw, pitch } = view.current
    view.current = { yaw: yaw + x, pitch: Math.max(-1.2, Math.min(1.2, pitch + y)) }
    draw.current()
  }

  function returnToCenter() {
    clearTimeout(returnTimer.current)
    returnTimer.current = setTimeout(() => {
      setInteracting(false)
      const { yaw, pitch } = view.current
      const delta = yaw - initialView.yaw
      const from = { yaw: initialView.yaw + Math.atan2(Math.sin(delta), Math.cos(delta)), pitch }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) view.current = initialView
      else motion.current = { start: performance.now(), duration: 2100, from }
      draw.current()
    }, 900)
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    clearTimeout(returnTimer.current)
    motion.current = null
    setInteracting(true)
    clearTilt()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = [event.clientX, event.clientY]
  }

  function moveDrag(event) {
    if (!drag.current || !event.isPrimary) return
    const [x, y] = drag.current
    const scale = 4 / event.currentTarget.clientWidth
    rotate((event.clientX - x) * scale, (event.clientY - y) * scale)
    drag.current = [event.clientX, event.clientY]
  }

  function endDrag() {
    if (!drag.current) return
    drag.current = null
    draw.current()
    returnToCenter()
  }

  function handleKey(event) {
    if (!moves[event.key]) return
    event.preventDefault()
    setInteracting(true)
    rotate(...moves[event.key])
    returnToCenter()
  }

  function parallax(event) {
    if (event.pointerType !== 'mouse' || drag.current) return
    const bounds = scene.current.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    scene.current.style.setProperty('--tilt-x', -y * 10 + 'deg')
    scene.current.style.setProperty('--tilt-y', x * 14 + 'deg')
  }

  function clearTilt() {
    scene.current.style.removeProperty('--tilt-x')
    scene.current.style.removeProperty('--tilt-y')
  }

  return (
    <>
      <div ref={scene} className="scene"
        onKeyDown={event => { if (event.key === 'Escape' && selected !== null) closeFeature() }}
        onPointerMove={parallax} onPointerLeave={clearTilt}>
        <div className="shadow" />
        <div className={ready ? 'floating ready' : 'floating'}>
          {labels.map((label, index) => (
            <canvas key={index} ref={element => { canvases.current[index] = element }}
              aria-hidden={displayed !== index} tabIndex={displayed === index ? 0 : -1}
              aria-label={label + ' model. Drag or use arrow keys to rotate. The model returns automatically.'}
              onPointerDown={startDrag} onPointerMove={moveDrag}
              onLostPointerCapture={endDrag} onKeyDown={handleKey} />
          ))}
          {features.map(([label], index) => (
            <button key={label} className={index === 1 || index === 2 ? 'point left' : 'point right'}
              style={{ '--anchor': (anchors[index] ?? .5) * 100 + '%', top: [36, 72, 20, 54][index] + '%' }}
              aria-pressed={selected === index} aria-controls="model-explanation" disabled={mode !== displayed}
              onClick={() => selectFeature(index)}>
              <b aria-hidden="true">+</b><span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="controls">
        <div className="model-tabs" role="group" aria-label="Explore dental models">
          {labels.map((label, index) => (
            <button key={label} className="model-tab" aria-pressed={displayed === index}
              onClick={() => selectModel(index)}>
              {label}
              {displayed === index && <span className={idle ? 'running' : ''} />}
            </button>
          ))}
          <button className="playback" aria-label={playing ? 'Pause slides' : 'Play slides'}
            onClick={() => setPlaying(!playing)}>{playing ? 'Ⅱ' : '▶'}</button>
        </div>
        <div ref={explanation} id="model-explanation" aria-live="polite"
          onKeyDown={event => { if (event.key === 'Escape') closeFeature() }}>
          {selected !== null && (
            <div className="feature-note">
              <div>
                <strong>{features[selected][0]}</strong>
                <p>{features[selected][1]}</p>
              </div>
              <button aria-label="Close explanation" onClick={closeFeature}>×</button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
