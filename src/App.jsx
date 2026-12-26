import { useEffect, useRef } from 'react'
import { animate, splitText, stagger } from 'animejs'
import PortraitStage from './PortraitStage.jsx'
import Nav from './Nav.jsx'
import Heading from './Heading.jsx'
import TileEdge from './TileEdge.jsx'
import Stack from './Stack.jsx'
import Workflow from './Workflow.jsx'
import Projects from './Projects.jsx'
import Contact from './Contact.jsx'
import { about, fullName, name, role } from './content.js'

export default function App() {
  const story = useRef(null)
  const title = useRef(null)

  // The name rises into place letter by letter, once, on load.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const split = splitText(title.current.querySelectorAll('span'), { chars: true })
    const intro = animate(split.chars, {
      y: ['60%', '0%'],
      rotate: [8, 0],
      opacity: [0, 1],
      duration: 700,
      delay: stagger(28),
      ease: 'outExpo',
    })
    return () => {
      intro.cancel()
      split.revert()
    }
  }, [])

  return (
    <>
      <Nav />

      <main id="top">
        <div className="story" ref={story}>
        <PortraitStage story={story} />

        <section className="hero">
          <h1 ref={title} aria-label={fullName}>
            {name.map((line) => (
              <span key={line} aria-hidden="true">{line}</span>
            ))}
          </h1>
          <p>{role}</p>
          <div className="actions">
            <a className="button" href="#projects">See my work</a>
            <a className="button plain" href="#contact">Contact me</a>
          </div>
        </section>

        {/* Empty scroll distance: this is where the portrait breaks into tiles and flips to code. */}
        <div className="turn" aria-hidden="true" />

        <section className="about" id="about">
          <div>
            <TileEdge />
            <Heading>{about.heading}</Heading>
            {about.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </section>
        </div>

        <Stack />
        <Workflow />
        <Projects />
        <Contact />
      </main>
    </>
  )
}
