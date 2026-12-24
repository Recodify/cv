import React, { ReactNode } from 'react'
import { join, posix } from 'node:path'
import { FileText, Folder } from 'lucide-react'
import { markdown } from '../markdown'
import SectionIndex, { IndexAction } from '../../src/components/layout/SectionIndex'
import ShellPrompt from '../../src/components/layout/ShellPrompt'
import { buildOptions, renderPage, stylesheetUrl, writePages } from '../publishing'
import { discover, encodePath, type Entry } from './tree'

function ResearchSource({ page: { content, source } }: { page: Entry }) {
  const kind = content ? 'blob' : 'tree'
  const github = 'https://github.com/Recodify/cv/' + kind + '/master/content/research'
  return <footer><a href={github + (source ? '/' + encodePath(source) : '')}>View source on GitHub</a></footer>
}

function ResearchMetadata({ content }: { content: Entry['content'] }) {
  return <>
    {content?.draft && <strong>Draft</strong>}
    {content?.date && <p className="byline"><time dateTime={content.date}>{content.date}</time></p>}
  </>
}

function ResearchIndex({ page, children }: { page: Entry, children: ReactNode }) {
  const entries = page.children ?? []
  return <SectionIndex section="research" title={page.title} count={entries.length}
    description="Independent research into human–AI collaboration, grounded in commercial AI-assisted software engineering."
    fields="id, title, description, overview, topics"
    afterResults={<div className="reading">
      <ResearchMetadata content={page.content} />
      {children}
    </div>}>
    {!entries.length && <p className="empty-results">No entries yet.</p>}
    {entries.map(entry => {
      const Icon = entry.children ? Folder : FileText
      const action = !entry.children ? 'Read document' : entry.content ? 'Read the overview' : 'Browse directory'
      const title = entry.children && entry.title === page.title ? posix.basename(entry.path) : entry.title
      return <article className="panel card index-card" key={entry.url}>
        <header>
          <h2>{title}</h2>
          <Icon size={22} aria-hidden="true" />
        </header>
        <ResearchMetadata content={entry.content} />
        {entry.content?.description && <p className="description">{entry.content.description}</p>}
        {entry.children && entry.children.length > 0 && <div className="topics">
          <h3>Topics</h3>
          <ul>
            {entry.children.map(topic => <li key={topic.url}>
              <a href={topic.url}>{topic.title}</a>{topic.content?.draft && <strong> · Draft</strong>}
            </li>)}
          </ul>
        </div>}
        <IndexAction href={entry.url} action={action} title={title} />
      </article>
    })}
  </SectionIndex>
}

function ResearchPage({ page, parents, children }: { page: Entry, parents: Entry[], children: ReactNode }) {
  const { title, content } = page
  return <main className="reading">
    <header>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="/" aria-label="Home">~</a>
        {parents.map(parent => <React.Fragment key={parent.url}>
          <span aria-hidden="true">/</span>
          <a href={parent.url}>{posix.basename(parent.path) || 'research'}</a>
        </React.Fragment>)}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{posix.basename(page.path)}</span>
      </nav>
      <h1>{title}</h1>
      <ResearchMetadata content={content} />
    </header>
    {children}
    {page.children && <section aria-label="Contents">
      <ShellPrompt directory={'research/' + page.path}>ls -la</ShellPrompt>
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
    <ResearchSource page={page} />
  </main>
}

export function buildResearch(root: string, drafts = false, stylesheet = stylesheetUrl(join(root, 'public'))) {
  const { tree, resolveLink } = discover(join(root, 'content/research'), drafts)
  const pages = new Map<string, string>()
  let diagrams = false

  function render(page: Entry, parents: Entry[]) {
    const body = page.content && markdown(page.content.body, href => resolveLink(page.source, href))
    const layout = page.path
      ? <ResearchPage page={page} parents={parents}>{body}</ResearchPage>
      : <ResearchIndex page={page}>{body}</ResearchIndex>
    const result = renderPage(layout, {
      title: page.title,
      description: page.content?.description ?? page.title,
      path: page.url,
      assets: '/research-assets',
      draft: page.content?.draft,
      kind: page.children ? 'directory' : 'document'
    }, stylesheet)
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
