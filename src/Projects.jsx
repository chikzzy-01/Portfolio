import { useEffect, useRef } from 'react'
import { animate, scroll } from 'motion'
import Heading from './Heading.jsx'
import Logo from './Logo.jsx'
import TileEdge from './TileEdge.jsx'
import { projects } from './content.js'

function Project({ title, kind, award, details, stack, desktop, phone, link }) {
  const screens = useRef(null)

  // The two screens start tipped back in 3D and stand up as they scroll into view.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [wide, tall] = screens.current.children
    const range = { target: screens.current, offset: ['start end', 'center center'] }
    const stops = [
      scroll(animate(wide, {
        transform: ['rotateX(26deg) rotateY(-14deg) scale(0.9)', 'rotateX(0deg) rotateY(0deg) scale(1)'],
      }, { ease: 'linear' }), range),
      scroll(animate(tall, {
        transform: ['translate3d(20%, 30%, 120px) rotateY(-36deg)', 'translate3d(0%, 0%, 40px) rotateY(0deg)'],
      }, { ease: 'linear' }), range),
    ]
    return () => stops.forEach((stop) => stop())
  }, [])

  return (
    <article>
      <div className="screens" ref={screens}>
        <img src={desktop} width="1800" height="1125" loading="lazy" alt={`${title} landing page on a computer`} />
        <img src={phone} width="600" height="1200" loading="lazy" alt={`${title} landing page on a phone`} />
      </div>
      <div className="project-text">
        <div>
          <p className="quiet">{kind}</p>
          <h3>{title}</h3>
          {award && <p className="award">{award}</p>}
          {link && <a className="button" href={link} target="_blank" rel="noopener noreferrer">Visit {title}</a>}
        </div>
        <div>
          {details.map(([label, text]) => (
            <div key={label} className="detail">
              <h4>{label}</h4>
              <p>{text}</p>
            </div>
          ))}
          <ul className="chips">
            {stack.map((tool) => <li key={tool}><Logo name={tool} />{tool}</li>)}
          </ul>
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section className="band projects" id="projects">
      <TileEdge />
      <div className="top">
        <Heading>{projects.heading}</Heading>
        <p>{projects.intro}</p>
      </div>
      {projects.list.map((project) => <Project key={project.title} {...project} />)}
    </section>
  )
}
