import React from 'react'
import { join } from 'node:path'
import Home from '../src/features/home/page'
import Projects from '../src/features/projects/page'
import { renderPage, writePage } from './publishing'

export function buildSite(root: string) {
  const output = join(root, 'build')
  const home = renderPage(<Home />, {
    title: 'Recodify',
    description: 'Sam Shiles, CTO, architect, developer and exited founder based in Bristol. Software projects, articles and research.',
    path: '/',
    kind: 'index'
  })
  const projects = renderPage(<Projects />, {
    title: 'Projects',
    description: 'Open-source projects by Sam Shiles, including Click Play Boom, Lightspeed and DeepSeek R1 Local.',
    path: '/projects',
    kind: 'index'
  })
  writePage(output, home.html)
  writePage(join(output, 'projects'), projects.html)
}

if (require.main === module) buildSite(process.cwd())
