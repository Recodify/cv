import assert from 'node:assert/strict'
import { once } from 'node:events'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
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
  assert.doesNotMatch(html, /<script|id="root"/)
  const links = [...html.matchAll(/href="(\/cv\/downloads\/([^"]+\.pdf))" download="\2"/g)]
  assert.equal(links.length, 3)
  assert.equal(new Set(links.map(([, , file]) => file)).size, 3)
  for (const [, path] of links) {
    const pdf = await fetch(url + path)
    assert.equal(pdf.status, 200)
    assert.match(pdf.headers.get('content-type') ?? '', /^application\/pdf/)
    const bytes = Buffer.from(await pdf.arrayBuffer())
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    assert.deepEqual(bytes, readFileSync(join(root, 'public', path)))
  }

  const pdf = join(root, 'public', links[0][1])
  const bytes = readFileSync(pdf)
  writeFileSync(pdf, Buffer.concat([bytes, Buffer.from('altered')]))
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
  rmSync(pdf)
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
  writeFileSync(pdf, bytes)

  const font = join(root, 'public/site/jetbrains-mono.woff2')
  const fontBytes = readFileSync(font)
  writeFileSync(font, Buffer.concat([fontBytes, Buffer.from('altered')]))
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
  writeFileSync(font, fontBytes)

  const stylesheet = join(root, 'src/features/cv/styles/cv.css')
  writeFileSync(stylesheet, readFileSync(stylesheet, 'utf8') + '\n@media print { .me { letter-spacing: 1px } }\n')
  await assert.rejects(checkExports(root), /CV PDFs are missing or stale/)
})
