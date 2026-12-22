import assert from 'node:assert/strict'
import { once } from 'node:events'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { buildSite } from '../site'
import { checkExports } from './pdf'

const { createSiteServer } = require('../serve.cjs')

test('the static CV serves three current PDF downloads', async t => {
  const root = mkdtempSync(join(tmpdir(), 'recodify-cv-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const directory of ['public', 'scripts/cv', 'src/features/cv', 'package.json']) {
    cpSync(directory, join(root, directory), { recursive: true })
  }

  await checkExports(root)
  buildSite(root)
  const server = createSiteServer(root).listen(0, '127.0.0.1')
  t.after(() => new Promise<void>((resolve, reject) => server.close((error?: Error) => error ? reject(error) : resolve())))
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port

  const response = await fetch(url + '/cv')
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.match(html, /href="\/cv" target="_self" aria-current="page"/)
  assert.doesNotMatch(html, /id="root"/)
  assert.deepEqual(html.match(/<script[^>]*>/g), ['<script defer="" src="/site/cv.js">'])
  assert.match(html, /aria-current="location">About<\/a>/)
  assert.match(html, /href="https:\/\/github.com\/recodify" target="_blank" rel="noopener noreferrer"/)
  const enhancement = await fetch(url + '/site/cv.js')
  assert.equal(enhancement.status, 200)
  assert.match(enhancement.headers.get('content-type') ?? '', /javascript/)
  const links = [...html.matchAll(/href="(\/cv\/downloads\/([^"]+\.pdf))" download="\2"/g)]
  const paths = [...new Set(links.map(([, path]) => path))]
  assert.deepEqual(paths, [
    '/cv/downloads/sam-shiles_cv_full.pdf',
    '/cv/downloads/sam-shiles_cv.pdf',
    '/cv/downloads/sam-shiles_cv_ats.pdf'
  ])
  assert.match(html, /class="cv-download-primary" href="\/cv\/downloads\/sam-shiles_cv_full\.pdf"/)
  for (const path of paths) {
    const pdf = await fetch(url + path)
    assert.equal(pdf.status, 200)
    assert.match(pdf.headers.get('content-type') ?? '', /^application\/pdf/)
    const bytes = Buffer.from(await pdf.arrayBuffer())
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    assert.deepEqual(bytes, readFileSync(join(root, 'public', path)))
  }

  const pdf = join(root, 'public', paths[0])
  const bytes = readFileSync(pdf)
  writeFileSync(pdf, Buffer.concat([bytes, Buffer.from('altered')]))
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
  rmSync(pdf)
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
  writeFileSync(pdf, bytes)

  for (const fontFile of ['jetbrains-mono.woff2', 'ibm-plex-sans.woff2']) {
    const font = join(root, 'public/site', fontFile)
    const fontBytes = readFileSync(font)
    writeFileSync(font, Buffer.concat([fontBytes, Buffer.from('altered')]))
    await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
    writeFileSync(font, fontBytes)
  }

  const stylesheet = join(root, 'src/features/cv/styles/cv.css')
  writeFileSync(stylesheet, readFileSync(stylesheet, 'utf8') + '\n@media print { .me { letter-spacing: 1px } }\n')
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
})

test('mobile CV navigation follows headings through ordinary scrolling', () => {
  const ids = ['cv-about', 'cv-experience', 'cv-skills', 'cv-previous', 'cv-recommendations']
  const tops = [0, 1000, 2000, 3000, 4000]
  const links = ids.map(id => {
    const attributes = new Map<string, string>()
    return {
      hash: '#' + id,
      attributes,
      setAttribute: (name: string, value: string) => attributes.set(name, value),
      removeAttribute: (name: string) => attributes.delete(name)
    }
  })
  const events = new Map<string, () => void>()
  const frames: Array<() => void> = []
  const properties = new Map<string, string>()
  const nav = { offsetHeight: 46, getClientRects: () => [1], querySelectorAll: () => links }
  const header = { offsetHeight: 68 }
  const disclosure = { addEventListener: () => {} }
  const page = {
    querySelector: (selector: string) => selector === '.cv-section-nav' ? nav : disclosure,
    querySelectorAll: () => [],
    closest: () => ({ querySelector: () => header }),
    style: { setProperty: (name: string, value: string) => properties.set(name, value) }
  }
  const scrollingElement = { scrollHeight: 6000, clientHeight: 1000, scrollTop: 0 }
  const document = {
    querySelector: () => page,
    getElementById: (id: string) => ({ getBoundingClientRect: () => ({ top: tops[ids.indexOf(id)] }) }),
    scrollingElement,
    addEventListener: () => {}
  }
  const window = { innerHeight: 1100, addEventListener: (name: string, callback: () => void) => events.set(name, callback) }
  const requestAnimationFrame = (callback: () => void) => { frames.push(callback); return frames.length }
  const current = () => links.findIndex(link => link.attributes.has('aria-current'))
  const scroll = () => { events.get('scroll')?.(); frames.splice(0).forEach(frame => frame()) }

  runInNewContext(readFileSync('public/site/cv.js', 'utf8'), {
    document, window, requestAnimationFrame,
    getComputedStyle: () => ({ position: 'sticky' }),
    ResizeObserver: class { observe() {} }
  })

  assert.equal(current(), 0)
  assert.equal(properties.get('--cv-anchor-offset'), '126px')
  tops[1] = -300
  tops[2] = 218 // Skills is visible in the upper viewport, below the sticky navigation.
  scroll()
  assert.equal(current(), 2)
  assert.equal(links[2].attributes.get('aria-current'), 'location')

  tops[2] = -400
  tops[3] = 190
  scroll()
  assert.equal(current(), 3)
  assert.equal(links[2].attributes.has('aria-current'), false)

  tops[3] = 300
  scroll()
  assert.equal(current(), 2) // The indicator also follows upward scrolling.

  scrollingElement.scrollTop = 5000
  scroll()
  assert.equal(current(), 4)
})
