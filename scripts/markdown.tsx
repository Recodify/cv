import React from 'react'
import Markdown, { defaultUrlTransform } from 'react-markdown'
import gfm from 'remark-gfm'
import slug from 'rehype-slug'
import autolink from 'rehype-autolink-headings'
import hljs from 'highlight.js'

export function Code({ className, children }: React.ComponentProps<'code'>) {
  const language = className?.match(/\blanguage-(\S+)/)?.[1]
  if (language && language !== 'mermaid' && hljs.getLanguage(language)) {
    const html = hljs.highlight(String(children), { language }).value
    return <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
  }
  return <code className={className}>{children}</code>
}

export function markdown(body: string, link?: (href: string) => string) {
  return Markdown({
    children: body,
    skipHtml: true,
    remarkPlugins: [gfm],
    rehypePlugins: [slug, [autolink, {
      behavior: 'append',
      properties: { className: 'anchor', ariaLabel: 'Link to section' },
      content: { type: 'text', value: '#' }
    }]],
    components: { code: Code },
    urlTransform(url, key) {
      const safe = defaultUrlTransform(url)
      return link && key === 'href' && safe ? link(safe) : safe
    }
  })
}
