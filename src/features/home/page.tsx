import React from 'react'
import { ArrowRight } from 'lucide-react'
import { contact, sections } from '../../components/layout/SiteLayout'
import ShellPrompt from '../../components/layout/ShellPrompt'
import { projects } from '../projects/projects'

interface Preview {
  description: string
  action: string
  rows: { name: string, description: string, href?: string }[]
}

const previews: Record<typeof sections[number]['title'], Preview> = {
  CV: {
    description: '20+ years, since 2004, across energy trading, IoT, loyalty and the public sector.',
    action: 'Open the CV',
    rows: [
      { name: 'Roles', description: 'Founder, CTO, Architect, Developer' },
      { name: 'Impact', description: '6,000× queries, 12bn+ readings' },
      { name: 'Recommended', description: 'CEO of HomeLink, plus six more' }
    ]
  },
  Blog: {
    description: 'Opinion and commentary on engineering and AI.',
    action: 'Read the blog',
    rows: [
      { name: '17 Dec 2026', description: 'ClickHouse Loom Evaluation — An Update' },
      { name: '16 Dec 2026', description: 'ClickHouse Loom Evaluation' },
      { name: '15 Dec 2026', description: 'The Day OpenAI Threw it All Away' }
    ]
  },
  Projects: {
    description: 'Things built, from production platforms to personal projects.',
    action: 'Browse projects',
    rows: projects
  },
  Research: {
    description: 'Investigations with method and results.',
    action: 'Read the research',
    rows: [
      { name: 'HuAI', description: 'How we work together.' },
      { name: 'DevAIOps', description: 'How we engineer the environment in which we work together.' },
      { name: 'Distributed Cognition', description: 'How we think together.' }
    ]
  }
}

function Introduction() {
  return <section className="intro">
    <ShellPrompt>whoami</ShellPrompt>
    <div className="intro-columns">
      <div>
        <h1>Sam Shiles</h1>
        <p>CTO, architect, developer, exited founder.</p>
      </div>
      <div>
        <p>Hands-on for twenty years across startups, scale-ups and enterprise, based in Bristol. I build data platforms that stay fast at billions of rows.</p>
        <div className="actions">
          <a className="button primary" href="/cv">View CV</a>
          <a className="button secondary" href={contact}>Get in touch</a>
        </div>
      </div>
    </div>
  </section>
}

function Query() {
  return <section className="panel query" aria-label="Site directory query">
    <div>Query</div>
    <code>
      <span>SELECT</span> id, title, description, action_url, action_text, nested_content<br />
      <span>FROM</span>   system.tables<br />
      <span>WHERE</span>  database = 'sam_shiles'<br />
      <span>SETTINGS</span> output_format_pretty_grid_cols = 2<br />
      <span>FORMAT</span> pretty
    </code>
  </section>
}

export default function Home() {
  return <main>
    <Introduction />
    <ShellPrompt>clickhouse-client --host recodify.co.uk --user sam</ShellPrompt>
    <Query />
    <p id="results" className="results-label">Results <span>{sections.length} rows</span></p>
    <div className="cards" role="group" aria-labelledby="results">
      {sections.map(({ id, title, href }) => {
        const preview = previews[title]
        return <section className="panel card" key={href}>
          <h2><span aria-hidden="true">{id}</span>{title.toLowerCase()}</h2>
          <p>{preview.description}</p>
          <dl>
            {preview.rows.map(row => <div key={row.name}>
              <dt>{row.href ? <a href={row.href}>{row.name}</a> : row.name}</dt>
              <dd>{row.description}</dd>
            </div>)}
          </dl>
          <a className="button" href={href}>{preview.action}<ArrowRight size="1em" aria-hidden="true" /></a>
        </section>
      })}
    </div>
  </main>
}
