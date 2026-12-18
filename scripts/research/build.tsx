import React, { ReactNode } from 'react'
import { join, posix } from 'node:path'
import { markdown } from '../markdown'
import ShellPrompt from '../../src/components/layout/ShellPrompt'
import { buildOptions, renderPage, writePages } from '../publishing'
import { discover, encodePath, type Entry } from './tree'

function ResearchPage({ page, parents, children }: { page: Entry, parents: Entry[], children: ReactNode }) {
  const { title, content, source } = page
  const kind = content ? 'blob' : 'tree'
  const github = 'https://github.com/Recodify/cv/' + kind + '/master/content/research'
  return <main className="reading">
    <header>
      {!parents.length && <ShellPrompt>cd research</ShellPrompt>}
      {parents.length > 0 && <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="/" aria-label="Home">~</a>
        {parents.map(parent => <React.Fragment key={parent.url}>
          <span aria-hidden="true">/</span>
          <a href={parent.url}>{posix.basename(parent.path) || 'research'}</a>
        </React.Fragment>)}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{posix.basename(page.path)}</span>
      </nav>}
      <h1>{title}</h1>
      {content?.draft && <strong>Draft</strong>}
      {content?.date && <p className="byline"><time dateTime={content.date}>{content.date}</time></p>}
    </header>
    {children}
    {page.children && <section aria-label="Contents">
      <ShellPrompt directory={page.path ? 'research/' + page.path : 'research'}>ls -la</ShellPrompt>
      {!page.children.length && <p>No entries yet.</p>}
      <ul className="contents">
        {page.children.map(child => <li key={child.url}>
          <a href={child.url}>{child.title}</a>
          {child.children && <small> · Directory</small>}
          {child.content?.draft && <strong> · Draft</strong>}
          {child.content?.description && <div>{child.content.description}</div>}
        </li>)}
      </ul>
    </section>}
    <footer><a href={github + (source ? '/' + encodePath(source) : '')}>View source on GitHub</a></footer>
  </main>
}

export function buildResearch(root: string, drafts = false) {
  const { tree, resolveLink } = discover(join(root, 'content/research'), drafts)
  const pages = new Map<string, string>()
  let diagrams = false

  function render(page: Entry, parents: Entry[]) {
    const body = page.content && markdown(page.content.body, href => resolveLink(page.source, href))
    const result = renderPage(<ResearchPage page={page} parents={parents}>{body}</ResearchPage>, {
      title: page.title,
      description: page.content?.description ?? page.title,
      path: page.url,
      assets: '/research-assets',
      draft: page.content?.draft,
      kind: page.children ? 'directory' : 'document'
    })
    pages.set(page.path, result.html)
    diagrams ||= result.diagrams
    if (page.children) {
      const ancestors = [...parents, page]
      for (const child of page.children) render(child, ancestors)
    }
  }

  render(tree, [])
  writePages(join(root, 'build/research'), pages, diagrams, join(root, 'build/research-assets'))
  return pages.size
}

if (require.main === module) {
  const { drafts } = buildOptions('research')
  const count = buildResearch(process.cwd(), drafts)
  console.log('Generated build/research with ' + count + ' pages')
}
