import React, { ReactNode } from 'react'
import { renderPage } from '../publishing'
import ShellPrompt from '../../src/components/layout/ShellPrompt'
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
    <ShellPrompt>cd blog</ShellPrompt>
    <h1>Blog</h1>
    <ShellPrompt directory="blog">ls -la</ShellPrompt>
    {!posts.length && <p>No published articles yet.</p>}
    {posts.map(post => <article key={post.slug}>
      <a className="preview" href={'/blog/' + post.slug} aria-labelledby={'title-' + post.slug}>
        <Byline post={post} />
        <h2 id={'title-' + post.slug}>{post.title}</h2>
        {post.subtitle && <p className="subtitle">{post.subtitle}</p>}
        <p className="description">{post.description}</p>
        <span className="read-more">Read article <span aria-hidden="true">→</span></span>
      </a>
    </article>)}
  </main>
}

export function ArticleLayout({ post, children }: { post: Post, children: ReactNode }) {
  return <main className="reading"><article>
    <header>
      <a className="back-link" href="/blog" target="_self">
        <span aria-hidden="true">cd ..</span> All articles
      </a>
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
  return renderPage(content, {
    title: post?.title ?? 'Blog',
    description: post?.description ?? 'Articles on software engineering and systems design by Sam Shiles.',
    path: '/blog' + (post ? '/' + post.slug : ''),
    assets: '/blog',
    draft: post?.draft,
    kind: post ? 'post' : 'index'
  })
}
