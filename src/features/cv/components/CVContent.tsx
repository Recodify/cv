import React from 'react'
import { ArrowRight } from 'lucide-react'
import { cvSite, featuredProject, profile, research } from '../data/profile'
import { capabilityGroups, skills } from '../data/skills'
import { sectionLabels } from '../sectionLabels'
import type { Recommendation } from '../types/recommendations'

export function Summary({ id }: { id?: string }) {
  return <section className="cv-summary" aria-labelledby={id}>
    <h2 id={id}>{sectionLabels.about}</h2>
    {profile.summary.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
  </section>
}

export function CapabilityPanels() {
  return <div className="cv-capabilities">
    {capabilityGroups.map(({ title, items }) => <section key={title} className="cv-capability">
      <h2>{title}</h2>
      <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
    </section>)}
  </div>
}

export function Feature({ kind, print = false }: { kind: 'project' | 'research', print?: boolean }) {
  const feature = kind === 'project' ? featuredProject : research
  return <section className={'cv-feature cv-feature-' + kind}>
    {kind === 'research' && <h2>{sectionLabels.research}</h2>}
    <header>
      <h3>{feature.title}</h3>
      {kind === 'project' && <span className="cv-meta">{featuredProject.label}</span>}
    </header>
    <p>{feature.description}</p>
    <a href={print ? cvSite + feature.href : feature.href}>
      {feature.action}{print
        ? <span className="cv-meta">{' @ ' + new URL(cvSite).host + feature.href}</span>
        : <ArrowRight size={15} aria-hidden="true" />}
    </a>
  </section>
}

export function SkillsInventory({ id, linear = false }: { id?: string, linear?: boolean }) {
  return <section className="cv-skills" aria-labelledby={id}>
    <h2 id={id}>{sectionLabels.skills}</h2>
    {skills.map(({ title, rows }) => <section className="cv-skill-group" key={title}>
      <h3>{title}</h3>
      <dl>
        {rows.map(row => <div className="cv-skill-row" key={row.title}>
          <dt>{row.title}</dt>
          <dd>{linear ? row.items.join(', ') : <ul>{row.items.map(item => <li key={item}>{item}</li>)}</ul>}</dd>
        </div>)}
      </dl>
    </section>)}
  </section>
}

export function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  const { author, position, content, date, relationship } = recommendation
  return <figure className="cv-quote">
    <figcaption>
      <span className="cv-initials" aria-hidden="true">{author.split(' ').slice(0, 2).map(name => name[0]).join('')}</span>
      <div><strong>{author}</strong><p>{position}</p></div>
    </figcaption>
    <blockquote>{content}</blockquote>
    <p className="cv-quote-meta"><span className="cv-meta">{date}</span><span>{relationship}</span></p>
  </figure>
}
