import React from 'react'
import { join } from 'node:path'
import CurriculumVitae from '../src/features/cv/page'
import Home from '../src/features/home/page'
import Contact from '../src/features/contact/page'
import Projects from '../src/features/projects/page'
import { renderPage, stylesheetUrl, writePage } from './publishing'

export function buildSite(root: string, stylesheet = stylesheetUrl(join(root, 'public'))) {
  const output = join(root, 'build')
  const home = renderPage(<Home />, {
    title: 'Recodify',
    description: 'Sam Shiles, CTO, architect, developer and exited founder based in Bristol. Software projects, articles and research.',
    path: '/',
    kind: 'index'
  }, stylesheet)
  const projects = renderPage(<Projects />, {
    title: 'Projects',
    description: 'Open-source projects by Sam Shiles, including Click Play Boom, Lightspeed and DeepSeek R1 Local.',
    path: '/projects',
    kind: 'index'
  }, stylesheet)
  const contact = renderPage(<Contact />, {
    title: 'Contact',
    description: 'Get in touch with Sam Shiles by email, LinkedIn or GitHub.',
    path: '/contact',
    kind: 'index'
  }, stylesheet)
  const cv = renderPage(<CurriculumVitae />, {
    title: 'CV',
    description: 'Sam Shiles, CTO, architect, developer and exited founder. Experience, skills, recommendations and CV downloads.',
    path: '/cv',
    kind: 'index'
  }, stylesheet)
  writePage(output, home.html)
  writePage(join(output, 'cv'), cv.html)
  writePage(join(output, 'contact'), contact.html)
  writePage(join(output, 'projects'), projects.html)
}

if (require.main === module) buildSite(process.cwd())
