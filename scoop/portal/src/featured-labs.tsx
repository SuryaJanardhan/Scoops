import { ArrowUpRight } from 'lucide-react'

const labs = [
  { title: 'Compare Git snapshots', prompt: 'Which edits will Git commit?', href: '/git/git-staging-commits/', kind: 'diff' },
  { title: 'Balance server traffic', prompt: 'What happens when one server fails?', href: '/backend/rate-limiting-caching/', kind: 'servers' },
  { title: 'Try an edge filter', prompt: 'Where does a dark patch turn bright?', href: '/computer-vision/edges-canny/', kind: 'pixels' },
]

export function FeaturedLabs() {
  return <section className="featured-labs" aria-labelledby="labs-heading">
    <h2 id="labs-heading">Try a Lab</h2>
    <div className="subject-cards">
      {labs.map(({ title, prompt, href, kind }) => <a href={href} key={href}>
        <div className="lab-art" aria-hidden="true">
          {kind === 'diff' && <div className="diff-art">
            <span>− color = "blue"</span><span>+ color = "green"</span>
          </div>}
          {kind === 'servers' && <div className="server-art">
            {[87, 100, 72].map((percent, index) => <div key={index}>
              <span>web-{index + 1}</span><i style={{ width: percent + '%' }} />
            </div>)}
          </div>}
          {kind === 'pixels' && <div className="pixel-art">
            {Array.from({ length: 35 }, (_, i) => <span key={i} data-light={i % 7 >= 3} data-edge={i % 7 === 3} />)}
          </div>}
        </div>
        <strong>{title}<ArrowUpRight size={17} aria-hidden="true" /></strong>
        <span>{prompt}</span>
      </a>)}
    </div>
  </section>
}
