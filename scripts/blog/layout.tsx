import React, { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Post } from './posts'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

function Byline({ post }: { post: Post }) {
  return <div className="byline">
    {post.draft && <strong>Draft · </strong>}
    <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
    {post.tags.map(tag => ' · ' + tag)}
  </div>
}

export function Index({ posts }: { posts: Post[] }) {
  return <main className="index">
    <h1>Blog</h1>
    {!posts.length && <p>No published articles yet.</p>}
    {posts.map(post => <article key={post.slug}>
      <a className="preview" href={'/blog/' + post.slug} aria-labelledby={'title-' + post.slug}>
        <Byline post={post} />
        <h2 id={'title-' + post.slug}>{post.title}</h2>
        {post.subtitle && <p className="subtitle">{post.subtitle}</p>}
        <p className="description">{post.description}</p>
        <span className="read-more">Read article →</span>
      </a>
    </article>)}
  </main>
}

export function ArticleLayout({ post, children }: { post: Post, children: ReactNode }) {
  return <main><article>
    <header>
      <Byline post={post} />
      <h1>{post.title}</h1>
      {post.subtitle && <p className="subtitle">{post.subtitle}</p>}
    </header>
    {children}
    {!post.draft && <section className="comments" aria-label="Comments">
      {React.createElement('hyvor-talk-comments', {
        'website-id': '17003',
        'page-id': post.slug,
        loading: 'lazy'
      })}
    </section>}
    <footer><a href="/blog" target="_self">← All articles</a></footer>
  </article></main>
}

export function page(content: ReactNode, post?: Post) {
  const body = renderToStaticMarkup(content)
  const diagrams = body.includes('class="language-mermaid"')
  const title = (post?.title ?? 'Blog') + ' | Sam Shiles'
  const description = post?.description.trim().replace(/\s+/g, ' ') ?? 'Articles on software engineering and systems design by Sam Shiles.'
  const url = 'https://recodify.co.uk/blog' + (post ? '/' + post.slug : '')
  const html = renderToStaticMarkup(<html lang="en">
    <head>
      <meta charSet="utf-8" />
      {post && <base target="_blank" />}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      <meta name="description" content={description} />
      {post?.draft && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={url} />
      <meta property="og:type" content={post ? 'article' : 'website'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <link rel="stylesheet" href="/blog/blog.css" />
      {body.includes('class="hljs"') && <link rel="stylesheet" href="/blog/highlight.css" />}
      {diagrams && <>
        <script defer src="/blog/mermaid.min.js" />
        <script defer src="/blog/diagrams.js" />
      </>}
    </head>
    <body className={post ? 'reading' : 'listing'}>
      <nav>
        <a href={post ? '/blog' : '/'} target="_self">← {post ? 'Blog' : 'Home'}</a>
        <a href="https://github.com/recodify" target="_self">GitHub</a>
        <a href="https://www.linkedin.com/in/sam-shiles/" target="_self">LinkedIn</a>
        <a href="mailto:shilessam@gmail.com" target="_self">Contact</a>
      </nav>
      <div dangerouslySetInnerHTML={{ __html: body }} />
      {post && !post.draft && <script async type="module" src="https://talk.hyvor.com/embed/embed.js" />}
    </body>
  </html>)
  return { html: '<!doctype html>' + html, diagrams }
}
