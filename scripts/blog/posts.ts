import { readMarkdown, validateDate } from '../frontmatter'
import { basename } from 'node:path'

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
  const { data, body } = readMarkdown(file, true)
  for (const key of ['title', 'description', 'date']) {
    if (typeof data?.[key] !== 'string' || !data[key].trim()) throw Error('Missing or invalid ' + key)
  }
  const { title, subtitle, description, date, tags = [], draft = false, detached = false } = data
  if (subtitle != null && typeof subtitle !== 'string') throw Error('Expected subtitle to be a string')
  validateDate(date)
  if (!Array.isArray(tags) || tags.some(tag => typeof tag !== 'string' || !tag.trim())) {
    throw Error('Expected tags to be a list of strings')
  }
  if (typeof draft !== 'boolean' || typeof detached !== 'boolean') throw Error('draft and detached must be booleans')
  return { slug, title, subtitle: subtitle?.trim(), description, date, tags, draft, detached, body }
}
