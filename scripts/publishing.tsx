import React, { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

interface Page {
  title: string
  description: string
  path: string
  assets: string
  draft?: boolean
  kind: 'index' | 'post' | 'document' | 'directory'
}

export function renderPage(content: ReactNode, page: Page) {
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
      <meta name="description" content={description} />
      {draft && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={url} />
      <meta property="og:type" content={post || kind === 'document' ? 'article' : 'website'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <link rel="stylesheet" href={assets + '/blog.css'} />
      {body.includes('class="hljs"') && <link rel="stylesheet" href={assets + '/highlight.css'} />}
      {diagrams && <>
        <script defer src={assets + '/mermaid.min.js'} />
        <script defer src={assets + '/diagrams.js'} />
      </>}
    </head>
    <body className={kind === 'index' ? 'listing' : 'reading'}>
      <nav>
        <a href={post ? '/blog' : '/'} target="_self">← {post ? 'Blog' : 'Home'}</a>
        <a href="https://github.com/recodify" target="_self">GitHub</a>
        <a href="https://www.linkedin.com/in/sam-shiles/" target="_self">LinkedIn</a>
        <a href="mailto:shilessam@gmail.com" target="_self">Contact</a>
      </nav>
      <div dangerouslySetInnerHTML={{ __html: body }} />
      {post && !draft && <script async type="module" src="https://talk.hyvor.com/embed/embed.js" />}
    </body>
  </html>)
  return { html: '<!doctype html>' + html, diagrams }
}

export function writePages(output: string, pages: Map<string, string>, diagrams: boolean, assets = output) {
  rmSync(output, { recursive: true, force: true })
  for (const [slug, html] of pages) {
    const directory = join(output, slug)
    mkdirSync(directory, { recursive: true })
    writeFileSync(join(directory, 'index.html'), html)
  }
  if (assets !== output) rmSync(assets, { recursive: true, force: true })
  mkdirSync(assets, { recursive: true })
  copyFileSync(join(__dirname, 'blog/blog.css'), join(assets, 'blog.css'))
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
