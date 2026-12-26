import { render } from './model.js'

self.onmessage = ({ data: { size, yaw, pitch, mode, feature } }) => {
  const pixels = render(size, yaw, pitch, mode, feature)
  // Track the visible outline at each callout's height, even when the back faces the viewer.
  const anchors = [.36, .72, .2, .54].map((height, index) => {
    const row = Math.round(height * size)
    const direction = index === 1 || index === 2 ? 1 : -1
    let x = direction === 1 ? 0 : size - 1
    while (x >= 0 && x < size && !pixels[(row * size + x) * 4 + 3]) x += direction
    return x < 0 || x >= size ? .5 : x / size + direction * .035
  })
  self.postMessage({ size, pixels, mode, anchors, feature }, [pixels.buffer])
}
