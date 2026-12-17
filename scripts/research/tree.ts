import { existsSync, readdirSync } from 'node:fs'
import { join, posix } from 'node:path'
import { readMarkdown, validateDate } from '../frontmatter'

interface Content {
  title?: string
  description?: string
  date?: string
  order?: number
  draft?: boolean
  body: string
}

export interface Entry {
  path: string
  url: string
  source: string
  title: string
  content?: Content
  children?: Entry[]
}

function readContent(file: string, drafts: boolean): Content | undefined {
  try {
    const { data, body } = readMarkdown(file)
    const { title, description, date, order, draft } = data
    if (draft !== undefined && typeof draft !== 'boolean') throw Error('Expected a boolean draft flag')
    if (draft && !drafts) return
    for (const key of ['title', 'description', 'date']) {
      if (key in data && (typeof data[key] !== 'string' || !data[key].trim())) throw Error('Invalid ' + key)
    }
    if (date) validateDate(date)
    if (order !== undefined && !Number.isFinite(order)) throw Error('Expected numeric order')
    const heading = /^(?:[ \t]*\n)* {0,3}#[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*(?:\n|$)/.exec(body)
      ?? /^(?:[ \t]*\n)*([^\n]+)\n {0,3}=+[ \t]*(?:\n|$)/.exec(body)
    return {
      title: title?.trim() ?? heading?.[1].trim(), description, date, order, draft,
      body: heading ? body.slice(heading[0].length) : body
    }
  } catch (error) {
    throw Error(file + ': ' + String(error))
  }
}

export function encodePath(path: string) {
  return path.split('/').map(encodeURIComponent).join('/')
}

export function discover(root: string, drafts: boolean) {
  const urls = new Map<string, string>()
  const sources = new Map<string, string>()

  function entry(path: string, source: string, content?: Content): Entry {
    const name = posix.basename(path)
    if (name === 'index.html') throw Error('Invalid page path for ' + source)
    if (sources.has(path)) throw Error('Conflicting pages: ' + sources.get(path) + ' and ' + source)
    sources.set(path, source)
    const url = path ? '/research/' + encodePath(path) : '/research'
    urls.set(source, url)
    return { path, url, source, title: content?.title ?? (name || 'Research'), content }
  }

  function directory(path: string): Entry {
    const files = !path && !existsSync(root) ? [] : readdirSync(join(root, path), { withFileTypes: true })
    const readme = posix.join(path, 'README.md')
    const content = files.some(f => f.isFile() && f.name === 'README.md')
      ? readContent(join(root, readme), drafts) : undefined
    const page = entry(path, content ? readme : path, content)
    urls.set(path, page.url)
    const children: Entry[] = []
    for (const file of files) {
      const source = posix.join(path, file.name)
      if (file.isDirectory()) {
        children.push(directory(source))
      } else if (file.isFile() && file.name !== 'README.md' && /\.md$/i.test(file.name)) {
        const document = readContent(join(root, source), drafts)
        if (!document) continue
        if (['', '.', '..'].includes(file.name.slice(0, -3))) throw Error('Invalid page path for ' + source)
        children.push(entry(source.slice(0, -3), source, document))
      }
    }
    page.children = children.sort((a, b) =>
      (a.content?.order ?? Infinity) - (b.content?.order ?? Infinity) ||
      a.title.localeCompare(b.title, 'en') || a.path.localeCompare(b.path, 'en'))
    return page
  }

  const tree = directory('')
  function resolveLink(source: string, href: string) {
    if (/^(?:[/?#]|[a-z][a-z0-9+.-]*:)/i.test(href)) return href
    const [path] = href.split(/[?#]/, 1)
    const target = posix.join(posix.dirname(source), decodeURIComponent(path)).replace(/\/$/, '')
    const url = urls.get(target === '.' ? '' : target)
    if (url) return url + href.slice(path.length)
    if (/\.md$/i.test(path) || path.endsWith('/')) throw Error(source + ': broken link to ' + href)
    return href
  }
  return { tree, resolveLink }
}
