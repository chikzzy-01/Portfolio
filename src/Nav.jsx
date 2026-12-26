import { useEffect, useState } from 'react'
import ThemeSwitch from './ThemeSwitch.jsx'

const links = [['about', 'About'], ['stack', 'Stack'], ['workflow', 'Workflow'], ['projects', 'Projects'], ['contact', 'Contact']]

export default function Nav() {
  const [current, setCurrent] = useState(null)

  // Mark the last section whose start has passed the middle of the screen.
  useEffect(() => {
    const update = () => {
      const passed = links.filter(([id]) => document.getElementById(id).getBoundingClientRect().top < innerHeight / 2)
      setCurrent(passed.length ? passed[passed.length - 1][0] : null)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])

  return (
    <header>
      <nav aria-label="Main">
        {links.map(([id, label]) => (
          <a key={id} data-link={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}>{label}</a>
        ))}
      </nav>
      <ThemeSwitch />
    </header>
  )
}
