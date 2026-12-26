import Heading from './Heading.jsx'
import Logo from './Logo.jsx'
import TileEdge from './TileEdge.jsx'
import { stack } from './content.js'

export default function Stack() {
  return (
    <section className="band stack" id="stack">
      <TileEdge />
      <div className="top">
        <Heading>{stack.heading}</Heading>
      </div>
      <dl>
        {stack.groups.map(([group, tools]) => (
          <div key={group}>
            <dt>{group}</dt>
            <dd>
              <ul className="chips">
                {tools.map((tool) => <li key={tool}><Logo name={tool} />{tool}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
