import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { parse } from 'yaml'

export interface Post {
  slug: string
  title: string
  subtitle?: string
  date: string
  description: string
  tags: string[]
  draft: boolean
  detached: boolean
  body: string
}

export function readPost(file: string): Post {
  const slug = basename(file, '.md')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error('Use a lowercase hyphenated filename')
  const source = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(source)
  if (!match) throw Error('Expected YAML frontmatter between --- lines')
  const data = parse(match[1])
  for (const key of ['title', 'description', 'date']) {
    if (typeof data?.[key] !== 'string' || !data[key].trim()) throw Error('Missing or invalid ' + key)
  }
  const { title, subtitle, description, date, tags = [], draft = false, detached = false } = data
  if (subtitle != null && typeof subtitle !== 'string') throw Error('Expected subtitle to be a string')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) throw Error('Expected a valid date in YYYY-MM-DD format')
  if (!Array.isArray(tags) || tags.some(tag => typeof tag !== 'string' || !tag.trim())) {
    throw Error('Expected tags to be a list of strings')
  }
  if (typeof draft !== 'boolean' || typeof detached !== 'boolean') throw Error('draft and detached must be booleans')
  return { slug, title, subtitle: subtitle?.trim(), description, date, tags, draft, detached, body: source.slice(match[0].length) }
}
