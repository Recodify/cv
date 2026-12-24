import React, { ReactNode } from 'react'
import { FileText } from 'lucide-react'
import { renderPage } from '../publishing'
import SectionIndex, { IndexAction } from '../../src/components/layout/SectionIndex'
import type { Post } from './posts'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const indexDateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

function Byline({ post }: { post: Post }) {
  return <div className="byline">
    {post.draft && <strong>Draft · </strong>}
    <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
    {post.tags.map(tag => ' · ' + tag)}
  </div>
}

export function Index({ posts }: { posts: Post[] }) {
  return <SectionIndex section="blog" title="Blog" count={posts.length}
    description="Opinion and commentary on engineering and AI."
    fields="id, title, subtitle, excerpt, published, tags" orderBy="published DESC">
    {!posts.length && <p className="empty-results">No published articles yet.</p>}
    {posts.map(post => <article className="panel card index-card" key={post.slug}>
      <header><FileText size={22} aria-hidden="true" /></header>
      <h2>{post.title}</h2>
      <p className="description">{post.description}</p>
      <dl>
        <div><dt>{post.draft ? 'Draft' : 'Published'}</dt>
          <dd><time dateTime={post.date}>{indexDateFormat.format(new Date(post.date))}</time></dd></div>
        {post.tags.length > 0 && <div><dt>Tags</dt><dd>{post.tags.join(', ')}</dd></div>}
        {post.subtitle && <div><dt>Subtitle</dt><dd>{post.subtitle}</dd></div>}
      </dl>
      <IndexAction href={'/blog/' + post.slug} action="Read article" title={post.title} />
    </article>)}
  </SectionIndex>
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

export function page(content: ReactNode, stylesheet: string, post?: Post) {
  return renderPage(content, {
    title: post?.title ?? 'Blog',
    description: post?.description ?? 'Articles on software engineering and systems design by Sam Shiles.',
    path: '/blog' + (post ? '/' + post.slug : ''),
    assets: '/blog',
    draft: post?.draft,
    kind: post ? 'post' : 'index'
  }, stylesheet)
}
