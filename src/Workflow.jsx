import { memo, useEffect, useRef, useState } from 'react'
import { scroll } from 'motion'
import Heading from './Heading.jsx'
import { workflow } from './content.js'

const code = [
  ['<main>'],
  ['  <h1>', 'Your idea', '</h1>'],
  ['  <p>', 'What it does', '</p>'],
  ['  <button>', 'Start', '</button>'],
  ['  <Cards ', 'items={features}', ' />'],
  ['</main>'],
]

// One small web page, drawn at each stage of the process. It is decoration: the steps say the same in words.
const Preview = memo(function Preview({ stage }) {
  return (
    <div className="preview" data-stage={stage} aria-hidden="true">
      <div className="bar">
        <i /><i /><i />
        <span>{stage === 'deploy' ? 'your-idea.vercel.app' : stage === 'build' ? 'App.jsx' : stage === 'test' ? 'localhost:5173' : ''}</span>
      </div>
      <div className="canvas">
        <div className="note">
          <strong>The idea</strong>
          <span>Who is it for?</span>
          <span>What problem does it solve?</span>
        </div>
        <div className="plan">
          {['Pages', 'Features', 'Tools', 'First version'].map((item) => <span key={item}><b />{item}</span>)}
        </div>
        <div className="page">
          <div className="p-title" />
          <div className="p-text" />
          <div className="p-button" />
          <div className="p-image" />
          <div className="p-cards"><i /><i /><i /></div>
        </div>
        <pre className="code">
          {code.map(([open, text, close], i) => <span key={i}>{open}<em>{text}</em>{close}{'\n'}</span>)}
        </pre>
        <div className="checks">
          {['Phone', 'Tablet', 'Laptop'].map((item) => <span key={item}><Tick />{item}</span>)}
        </div>
        <div className="live"><Tick />Live</div>
      </div>
    </div>
  )
})

function Tick() {
  return <svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
}

export default function Workflow() {
  const list = useRef(null)
  const line = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    // The step crossing the middle of the screen is the active one.
    const middle = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.index))
      }),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    for (const step of list.current.children) middle.observe(step)

    const stop = scroll((progress) => {
      line.current.style.transform = `scaleY(${progress})`
    }, { target: list.current, offset: ['start center', 'end center'] })

    return () => {
      middle.disconnect()
      stop()
    }
  }, [])

  return (
    <section className="band workflow" id="workflow">
      <div className="top">
        <Heading>{workflow.heading}</Heading>
        <p>{workflow.intro}</p>
      </div>
      <div className="process">
        <div className="pinned"><Preview stage={workflow.steps[active].stage} /></div>
        <div className="steps">
          <div className="rail"><div ref={line} /></div>
          <ol ref={list}>
            {workflow.steps.map(({ stage, title, text }, i) => (
              <li key={stage} data-index={i} className={i <= active ? 'reached' : undefined}>
                <h3>{title}</h3>
                <p>{text}</p>
                <Preview stage={stage} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
