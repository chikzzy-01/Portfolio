import { logos } from './logos.js'

export default function Logo({ name }) {
  if (!logos[name]) return null
  return <svg className="logo" viewBox="0 0 24 24" aria-hidden="true"><path d={logos[name]} /></svg>
}
