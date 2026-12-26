import { Fragment, useState } from 'react'
import Heading from './Heading.jsx'
import Logo from './Logo.jsx'
import TileEdge from './TileEdge.jsx'
import { contact, fullName } from './content.js'

function CopyEmail() {
  const [label, setLabel] = useState('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setLabel('Copied')
    } catch {
      setLabel('Not copied')
    }
    setTimeout(() => setLabel('Copy'), 2000)
  }
  return <button type="button" className="copy" onClick={copy} aria-label="Copy my email address"><span aria-live="polite">{label}</span></button>
}

export default function Contact() {
  return (
    <section className="band contact" id="contact">
      <TileEdge />
      <div className="contact-grid">
        <div>
          <Heading>{contact.heading}</Heading>
          <p className="lead">{contact.intro}</p>
        </div>

        <ul className="platforms">
          {contact.platforms.map(({ name, label, action, href }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${action} (opens in a new tab)`}>
                <span className="badge"><Logo name={name} /></span>
                <span>
                  <strong>{name}</strong>
                  {/* A long email may only break before the @. */}
                  <small>{label.split(/(?=@)/).map((part, i) => <Fragment key={part}>{i > 0 && <wbr />}{part}</Fragment>)}</small>
                </span>
                <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
              </a>
              {name === 'Email' && <CopyEmail />}
            </li>
          ))}
        </ul>
      </div>

      <footer>
        <span>© {new Date().getFullYear()} {fullName}</span>
        <span>Lagos, Nigeria</span>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  )
}
