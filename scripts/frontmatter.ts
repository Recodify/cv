import { readFileSync } from 'node:fs'
import { parse } from 'yaml'

export function readMarkdown(file: string, required = false) {
  const source = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(source)
  if (!match) {
    if (required || /^---[ \t]*\n/.test(source)) throw Error('Expected YAML frontmatter between --- lines')
    return { data: {}, body: source }
  }
  const data = parse(match[1])
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Expected YAML metadata')
  return { data, body: source.slice(match[0].length) }
}

export function validateDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) throw Error('Expected a valid date in YYYY-MM-DD format')
}
