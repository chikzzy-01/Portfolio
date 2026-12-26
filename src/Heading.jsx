import { useEffect, useRef } from 'react'
import { animate, inView, stagger } from 'motion'

// A section title whose words slide up into place the first time it is seen.
export default function Heading({ children }) {
  const ref = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return inView(ref.current, (title) => {
      animate(
        title.querySelectorAll('i'),
        { transform: ['translateY(105%)', 'translateY(0%)'] },
        { duration: 0.7, delay: stagger(0.08), ease: [0.2, 0.8, 0.2, 1] },
      )
    })
  }, [])

  return (
    <h2 ref={ref} aria-label={children}>
      {children.split(' ').map((word) => (
        <span key={word} aria-hidden="true"><i>{word}</i></span>
      ))}
    </h2>
  )
}
