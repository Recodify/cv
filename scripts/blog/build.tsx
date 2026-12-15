import React from 'react'
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { article } from './article'
import { ArticleLayout, Index, page } from './layout'
import { readPost, Post } from './posts'

export async function buildBlog(root: string, drafts: boolean, ci: boolean) {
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
      const result = page(<ArticleLayout post={post}>{body}</ArticleLayout>, post)
      diagrams ||= result.diagrams
      pages.set(post.slug, result.html)
      posts.push(post)
    } catch (error) {
      throw new Error(file + ': ' + String(error), { cause: error })
    }
  }
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  pages.set('', page(<Index posts={posts} />).html)

  // Replace only the generated blog, after all articles have rendered successfully.
  rmSync(output, { recursive: true, force: true })
  for (const [slug, html] of pages) {
    const directory = join(output, slug)
    mkdirSync(directory, { recursive: true })
    writeFileSync(join(directory, 'index.html'), html)
  }
  copyFileSync(join(__dirname, 'blog.css'), join(output, 'blog.css'))
  copyFileSync(require.resolve('highlight.js/styles/github-dark.css'), join(output, 'highlight.css'))
  if (diagrams) {
    copyFileSync(require.resolve('mermaid/dist/mermaid.min.js'), join(output, 'mermaid.min.js'))
    copyFileSync(join(__dirname, 'diagrams.js'), join(output, 'diagrams.js'))
  }
  return posts.length
}

if (require.main === module) {
  const args = process.argv.slice(2)
  if (args.some(arg => arg !== '--drafts')) throw Error('Usage: npm run blog:build -- [--drafts]')
  const ci = process.env.CI === 'true' || process.env.CI === '1' || process.env.VERCEL === '1'
  if (ci && args.includes('--drafts')) throw Error('Draft previews are local only')
  buildBlog(process.cwd(), args.includes('--drafts'), ci)
    .then(count => console.log('Generated build/blog with ' + count + ' articles'))
}
