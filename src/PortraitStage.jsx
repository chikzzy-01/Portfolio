import { useEffect, useRef, useState } from 'react'
import { scroll } from 'motion'
import { fullName } from './content.js'

// Pins the 3D canvas behind the page and feeds it scroll progress (0 at the top, 1 when About fills the screen).
export default function PortraitStage({ story }) {
  const canvas = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let scene
    let stopScroll
    let cancelled = false
    const intro = story.current.querySelector('.hero p')

    // The plain photo, shown until the 3D is ready, starts below the intro text on phones.
    const placePhoto = () => {
      const end = intro.getBoundingClientRect().bottom - story.current.getBoundingClientRect().top
      canvas.current?.parentElement.style.setProperty('--text-end', `${Math.round(end)}px`)
    }
    const text = new ResizeObserver(placePhoto)
    text.observe(intro)
    text.observe(intro.previousElementSibling)

    import('./scene/createScene.js')
      .then(({ createScene }) => createScene(canvas.current, intro, setReady))
      .then((created) => {
        if (cancelled) return created.dispose()
        scene = created
        // On phones the About panel slides up over the photo; the portrait rises with it.
        const panel = story.current.querySelector('.about > div')
        const about = story.current.querySelector('.about')
        stopScroll = scroll(() => {
          const progress = Math.min(1, Math.max(0, scrollY / about.offsetTop))
          const covered = 1 - panel.getBoundingClientRect().top / canvas.current.clientHeight
          scene.setProgress(progress, covered)
        })
        setReady(true)
      })
      // Without WebGL the plain photo underneath stays visible.
      .catch((error) => console.warn('3D portrait unavailable:', error))

    return () => {
      cancelled = true
      text.disconnect()
      stopScroll?.()
      scene?.dispose()
    }
  }, [story])

  return (
    <div className="track">
      <div className={ready ? 'stage ready' : 'stage'}>
        <img src="/portrait.webp" width="960" height="1280" alt={`Portrait of ${fullName} in a dark flat cap, three-piece suit and tie`} />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
    </div>
  )
}
