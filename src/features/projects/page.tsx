import React from 'react'
import SectionIndex, { IndexAction } from '../../components/layout/SectionIndex'
import { projects } from './projects'

export default function Projects() {
  return <SectionIndex section="projects" title="Projects" count={3}
    description="Things built, from production platforms to personal projects."
    fields="id, title, description, kind, stack, action_url">
    {projects.map(({ name, description, kind, stack, href, icon: Icon }) => <article className="panel card index-card" key={href}>
      <header><Icon size={22} aria-hidden="true" /></header>
      <h2>{name}</h2>
      <p>{description}</p>
      <dl>
        <div><dt>Kind</dt><dd>{kind}</dd></div>
        <div><dt>Stack</dt><dd>{stack}</dd></div>
        <div><dt>Opens</dt><dd>GitHub, new tab</dd></div>
      </dl>
      <IndexAction href={href} action="View on GitHub" title={name} external />
    </article>)}
  </SectionIndex>
}
