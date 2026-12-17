import React, { ReactNode } from 'react'
import { existsSync, writeFileSync } from 'node:fs'
import { format } from 'prettier'
import { Code, markdown } from '../markdown'
import type { Post } from './posts'

export { Code }

// Only serialise the Markdown renderer's intrinsic elements and our Code component.
// String expressions preserve whitespace, braces and literal entities in author text.
function jsx(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(jsx).join('')
  if (typeof node === 'string') return '{' + JSON.stringify(node) + '}'
  if (!React.isValidElement<{ children?: ReactNode, node?: unknown }>(node)) throw Error('Unexpected Markdown node')
  const { children, node: _source, ...props } = node.props
  if (node.type === React.Fragment) return '<>' + jsx(children ?? []) + '</>'
  const name = node.type === Code ? 'Code' : node.type
  if (typeof name !== 'string') throw Error('Unexpected Markdown component')
  const attrs = Object.entries(props).map(([key, value]) => ' ' + key + '={' + JSON.stringify(value) + '}').join('')
  const start = '<' + name + attrs
  return children == null ? start + ' />' : start + '>' + jsx(children) + '</' + name + '>'
}

export async function article(post: Post, componentPath: string, ci: boolean) {
  if (!post.detached) return markdown(post.body)
  if (!existsSync(componentPath)) {
    if (ci) throw Error('Missing detached component ' + componentPath)
    const body = jsx(markdown(post.body))
    const imports = "import React from 'react'\n" +
      (body.includes('<Code') ? "import { Code } from '../../scripts/blog/article'\n" : '')
    const source = await format(imports + 'export default function Article() { return (' + body + ') }', {
      parser: 'typescript', semi: false, singleQuote: true, printWidth: 110
    })
    writeFileSync(componentPath, source, { flag: 'wx' })
  }
  const Article = require(componentPath).default
  return <Article />
}
