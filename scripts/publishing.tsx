import React, { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import SiteLayout from '../src/components/layout/SiteLayout'

interface Page {
  title: string
  description: string
  path: string
  assets?: string
  draft?: boolean
  kind: 'index' | 'post' | 'document' | 'directory'
}

export function stylesheetUrl(assetsDirectory: string) {
  const path = 'site/site.css'
  const version = createHash('sha256').update(readFileSync(join(assetsDirectory, path))).digest('hex')
  return '/' + path + '?v=' + version
}

export function renderPage(content: ReactNode, page: Page, stylesheet: string) {
  const { kind, assets, draft } = page
  const post = kind === 'post'
  const body = renderToStaticMarkup(content)
  const diagrams = body.includes('class="language-mermaid"')
  const title = page.title + ' | Sam Shiles'
  const description = page.description.trim().replace(/\s+/g, ' ')
  const url = 'https://recodify.co.uk' + page.path
  const html = renderToStaticMarkup(<html lang="en">
    <head>
      <meta charSet="utf-8" />
      {post && <base target="_blank" />}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      <link rel="icon" href="/favicon.ico" />
      <meta name="theme-color" content="#0a0c0f" />
      <meta name="description" content={description} />
      {draft && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={url} />
      <meta property="og:type" content={post || kind === 'document' ? 'article' : 'website'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <link rel="stylesheet" href={stylesheet} />
      {assets && body.includes('class="hljs"') && <link rel="stylesheet" href={assets + '/highlight.css'} />}
      {assets && diagrams && <>
        <script defer src={assets + '/mermaid.min.js'} />
        <script defer src={assets + '/diagrams.js'} />
      </>}
    </head>
    <body className="published">
      <SiteLayout path={page.path}>
        <div dangerouslySetInnerHTML={{ __html: body }} />
      </SiteLayout>
      {post && !draft && <script async type="module" src="https://talk.hyvor.com/embed/embed.js" />}
    </body>
  </html>)
  return { html: '<!doctype html>' + html, diagrams }
}

export function writePage(directory: string, html: string) {
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'index.html'), html)
}

export function writePages(output: string, pages: Map<string, string>, diagrams: boolean, assets = output) {
  rmSync(output, { recursive: true, force: true })
  for (const [slug, html] of pages) {
    writePage(join(output, slug), html)
  }
  if (assets !== output) rmSync(assets, { recursive: true, force: true })
  mkdirSync(assets, { recursive: true })
  copyFileSync(require.resolve('highlight.js/styles/github-dark.css'), join(assets, 'highlight.css'))
  if (diagrams) {
    copyFileSync(require.resolve('mermaid/dist/mermaid.min.js'), join(assets, 'mermaid.min.js'))
    copyFileSync(join(__dirname, 'blog/diagrams.js'), join(assets, 'diagrams.js'))
  }
}

export function buildOptions(section: string) {
  const args = process.argv.slice(2)
  if (args.some(arg => arg !== '--drafts')) throw Error(`Usage: npm run ${section}:build -- [--drafts]`)
  const ci = process.env.CI === 'true' || process.env.CI === '1' || process.env.VERCEL === '1'
  if (ci && args.includes('--drafts')) throw Error('Draft previews are local only')
  return { drafts: args.includes('--drafts'), ci }
}
