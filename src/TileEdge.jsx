import { useEffect, useRef } from 'react'

const GLYPHS = '{}<>/=;()[]&$#*+'
const clamp = (n) => Math.min(1, Math.max(0, n))

// Takes its colours from CSS: color for the tiles, outline-color for the symbols.
// Sits on top of a section and builds its upper edge out of flipping tiles as you scroll.
export default function TileEdge() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let tiles = []
    let size = 0
    let width = 0
    let height = 0
    let queued = 0
    let color
    let ink

    function readColors() {
      const style = getComputedStyle(canvas)
      color = style.color
      ink = style.outlineColor
    }

    function layout() {
      readColors()
      const ratio = Math.min(devicePixelRatio, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      g.setTransform(ratio, 0, 0, ratio, 0, 0)

      const columns = Math.round(Math.min(48, Math.max(14, width / 30)))
      size = width / columns
      const rows = Math.floor(height / size)
      tiles = []
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          // Solid at the bottom, thinning out towards the top.
          if (Math.random() < (row / rows) ** 0.8) continue
          tiles.push({
            x: (column + 0.5) * size,
            y: height - (row + 0.5) * size,
            start: (row / rows) * 0.6 + Math.random() * 0.15,
            spin: Math.random() - 0.5,
            glyph: Math.random() < 0.14 ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : '',
          })
        }
      }
      draw()
    }

    function draw() {
      queued = 0
      const { top, bottom } = canvas.getBoundingClientRect()
      if (bottom < 0 || top > innerHeight) return
      const progress = calm ? 1 : clamp((innerHeight - top) / (innerHeight * 0.45 + height))

      g.clearRect(0, 0, width, height)
      g.font = `700 ${size * 0.55}px Consolas, Menlo, monospace`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (const tile of tiles) {
        const t = clamp((progress - tile.start) / 0.25)
        if (t === 0) continue
        const away = (1 - t) ** 2
        const flip = Math.cos(away * Math.PI * 1.5)
        g.save()
        g.translate(tile.x + tile.spin * away * size * 4, tile.y - away * size * 2.5)
        g.rotate(tile.spin * away * 3)
        g.scale(flip * (0.4 + 0.6 * t), 0.4 + 0.6 * t)
        g.fillStyle = color
        // Half a pixel over on each side, so settled tiles leave no seams.
        g.fillRect(-size / 2 - 0.5, -size / 2 - 0.5, size + 1, size + 1)
        if (tile.glyph) {
          g.fillStyle = ink
          g.fillText(tile.glyph, 0, 0)
        }
        g.restore()
      }
    }

    const queue = () => { queued ||= requestAnimationFrame(draw) }
    const resize = new ResizeObserver(layout)
    resize.observe(canvas)
    const theme = new MutationObserver(() => { readColors(); draw() })
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    addEventListener('scroll', queue, { passive: true })
    return () => {
      cancelAnimationFrame(queued)
      resize.disconnect()
      theme.disconnect()
      removeEventListener('scroll', queue)
    }
  }, [])

  return <canvas className="edge" ref={ref} aria-hidden="true" />
}
