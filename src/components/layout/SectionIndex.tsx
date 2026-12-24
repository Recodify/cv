import React, { type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import ShellPrompt from './ShellPrompt'

interface SectionIndexProps {
  section: 'blog' | 'research' | 'projects'
  title: string
  description: string
  fields: string
  orderBy?: string
  count: number
  children: ReactNode
  afterResults?: ReactNode
}

export default function SectionIndex({
  section, title, description, fields, orderBy, count, children, afterResults
}: SectionIndexProps) {
  return <main className={'section-index ' + section + '-index'}>
    <section className="intro">
      <ShellPrompt>{'cd ' + section}</ShellPrompt>
      <div className="section-heading">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
    <section className="panel query" aria-label="Query">
      <div>Query</div>
      <code>
        <span>SELECT</span>{' '}
        <span className="query-fields">{fields}</span>
        <span className="query-fields-mobile">* <span>EXCEPT</span> (content)</span><br />
        <span>FROM</span>   recodify.{section}<br />
        {orderBy && <><span>ORDER BY</span> {orderBy}<br /></>}
        <span className="query-settings"><span>SETTINGS</span> output_format_pretty_grid_cols = 3<br /></span>
        <span>FORMAT</span> pretty
      </code>
    </section>
    <p id="results" className="results-label">Results <span>{count} {count === 1 ? 'row' : 'rows'}</span></p>
    <div className="cards" role="group" aria-labelledby="results">{children}</div>
    {afterResults}
  </main>
}

export function IndexAction({ href, action, title, external = false }: {
  href: string, action: string, title: string, external?: boolean
}) {
  return <a className="button primary" href={href} aria-label={action + ': ' + title}
    target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
    {action}<ArrowRight size="1em" aria-hidden="true" />
  </a>
}
