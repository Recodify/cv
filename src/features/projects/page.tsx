import React from 'react'
import ShellPrompt from '../../components/layout/ShellPrompt'
import { projects } from './projects'

export default function Projects() {
  return <main className="index">
    <ShellPrompt>cd projects</ShellPrompt>
    <h1>Projects</h1>
    <ShellPrompt directory="projects">ls -la</ShellPrompt>
    {projects.map(({ name, description, href }) =>
      <article key={href}>
        <a className="preview" href={href}>
          <h2>{name}</h2>
          <p>{description}</p>
          <span className="read-more">View on GitHub <span aria-hidden="true">→</span></span>
        </a>
      </article>
    )}
  </main>
}
