import React from 'react'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildOptions, stylesheetUrl, writePages } from '../publishing'
import { article } from './article'
import { ArticleLayout, Index, page } from './layout'
import { readPost, Post } from './posts'

export async function buildBlog(root: string, drafts: boolean, ci: boolean,
  stylesheet = stylesheetUrl(join(root, 'public'))) {
  const source = resolve(root, 'content/blog')
  const output = resolve(root, 'build/blog')
  const posts: Post[] = []
  const pages = new Map<string, string>()
  let diagrams = false

  for (const file of readdirSync(source).filter(name => name.endsWith('.md'))) {
    try {
      const post = readPost(join(source, file))
      if (post.draft && !drafts) continue
      const body = await article(post, join(source, post.slug + '.tsx'), ci)
      const result = page(<ArticleLayout post={post}>{body}</ArticleLayout>, stylesheet, post)
      diagrams ||= result.diagrams
      pages.set(post.slug, result.html)
      posts.push(post)
    } catch (error) {
      throw new Error(file + ': ' + String(error), { cause: error })
    }
  }
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  pages.set('', page(<Index posts={posts} />, stylesheet).html)

  // Replace only the generated blog, after all articles have rendered successfully.
  writePages(output, pages, diagrams)
  return posts.length
}

if (require.main === module) {
  const { drafts, ci } = buildOptions('blog')
  buildBlog(process.cwd(), drafts, ci)
    .then(count => console.log('Generated build/blog with ' + count + ' articles'))
}
