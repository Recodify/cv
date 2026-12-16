import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildBlog } from './build'

function fixture(t: TestContext) {
  const root = mkdtempSync(join(process.cwd(), '.blog-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const source = join(root, 'content/blog')
  const output = join(root, 'build/blog')
  mkdirSync(source, { recursive: true })
  symlinkSync(join(process.cwd(), 'scripts'), join(root, 'scripts'), 'dir')
  mkdirSync(join(root, 'build'))
  writeFileSync(join(root, 'build/index.html'), 'React site')
  return {
    root, output, source,
    build: (drafts = false, ci = false) => buildBlog(root, drafts, ci),
    html: (slug = '') => readFileSync(join(output, slug, 'index.html'), 'utf8'),
    post(slug: string, body = '', extra = '', date = '2026-01-01') {
      writeFileSync(join(source, slug + '.md'), [
        '---', 'title: Title & ' + slug, 'description: A <topic>', 'date: ' + date, extra, '---', body
      ].join('\n'))
    }
  }
}

test('preview and production replace only blog files and exclude drafts before component loading', async t => {
  const site = fixture(t)
  await site.build()
  assert.match(site.html(), /No published articles/)
  site.post('older')
  site.post('newer', '', 'tags: [Design]', '2026-02-01')
  site.post('private', 'Draft text', 'draft: true')
  await site.build(true)
  assert.match(site.html('private'), /noindex/)
  assert.match(site.html(), /private/)
  site.post('private', '', 'draft: true\ndetached: true')
  await site.build(false, true)
  assert.doesNotMatch(site.html(), /private/)
  assert.equal(existsSync(join(site.output, 'private')), false)
  assert.match(site.html(), /href="\/blog\/newer".*href="\/blog\/older"/s)
  assert.match(site.html('newer'), /Title &amp; newer/)
  assert.match(site.html('newer'), /A &lt;topic&gt;/)
  assert.match(site.html('newer'), /https:\/\/recodify.co.uk\/blog\/newer/)
  assert.match(site.html('newer'), /Design/)
  assert.equal(readFileSync(join(site.root, 'build/index.html'), 'utf8'), 'React site')
})

test('subtitles appear in both layouts and multiline descriptions stay readable in metadata', async t => {
  const site = fixture(t)
  writeFileSync(join(site.source, 'essay.md'), [
    '---', 'title: Essay', 'subtitle: Time & order', 'date: 2026-01-01',
    'description: |-', '  First line', '  Second line', '', '  New paragraph', '---', 'Body'
  ].join('\n'))
  site.post('plain')
  await site.build()
  const subtitle = '<p class="subtitle">Time &amp; order</p>'
  const preview = site.html().match(/<a [^>]*href="\/blog\/essay"[^>]*>(.*?)<\/a>/s)
  assert.ok(preview)
  assert.match(preview[0], /aria-labelledby="title-essay"/)
  assert.match(preview[1], /class="byline".*<h2 id="title-essay">Essay<\/h2>/s)
  assert.ok(preview[1].includes(subtitle))
  assert.match(preview[1], /Read article →/)
  assert.doesNotMatch(preview[1], /<a /)
  assert.ok(site.html('essay').includes(subtitle))
  assert.doesNotMatch(site.html('plain'), /class="subtitle"/)
  assert.ok(preview[1].includes('<p class="description">First line\nSecond line\n\nNew paragraph</p>'))
  assert.match(site.html('essay'), /name="description" content="First line Second line New paragraph"/)
})

test('article links default to new tabs while navigation and index links stay in the same tab', async t => {
  const site = fixture(t)
  site.post('links', '## Section\n\n[External](https://example.org) [Internal](/cv) [Jump](#section)')
  await site.build()
  const html = site.html('links')
  assert.match(html, /<base target="_blank"/)
  assert.match(html, /<nav><a href="\/blog" target="_self"/)
  assert.match(html, /<footer><a href="\/blog" target="_self"/)
  const body = html.split('</header>')[1].split('<footer>')[0]
  for (const href of ['https://example.org', '/cv', '#section']) assert.ok(body.includes('href="' + href + '"'))
  assert.doesNotMatch(body, /target="_self"/)
  assert.doesNotMatch(site.html(), /<base |target="_blank"/)
})

test('published posts have distinct lazy Hyvor threads and drafts and the index omit Hyvor', async t => {
  const site = fixture(t)
  site.post('one', 'Article body')
  site.post('two', 'Article body')
  site.post('draft', '', 'draft: true')
  await site.build(true)
  assert.doesNotMatch(site.html(), /hyvor/)
  assert.doesNotMatch(site.html('draft'), /hyvor/)
  for (const slug of ['one', 'two']) {
    const html = site.html(slug)
    assert.match(html, /Article body.*<hyvor-talk-comments.*<\/hyvor-talk-comments>.*<footer>/s)
    assert.ok(html.includes('website-id="17003" page-id="' + slug + '" loading="lazy"'))
    assert.equal(html.match(/<hyvor-talk-comments/g)?.length, 1)
    assert.equal(html.match(/https:\/\/talk\.hyvor\.com\/embed\/embed\.js/g)?.length, 1)
    assert.match(html, /<script async="" type="module" src="https:\/\/talk\.hyvor\.com\/embed\/embed\.js"><\/script><\/body>/)
  }
})

test('technical Markdown renders safely and only diagrams require Mermaid', async t => {
  const site = fixture(t)
  site.post('technical', [
    '## Section', '', '| A | B |', '|---|---|', '| 1 | 2 |', '',
    'Note[^1]', '', '[^1]: Reference', '', '~~~js', 'const answer = 42', '~~~', '',
    '[bad](javascript:alert(1))', '', '<script>alert(2)</script>', '', '![Plot](/images/blog/plot.png)'
  ].join('\n'))
  site.post('diagram', '~~~mermaid\ngraph LR\nA-->B\n~~~')
  await site.build()
  const html = site.html('technical')
  for (const value of ['href="#section"', '<table', 'Reference', 'hljs-keyword', '/images/blog/plot.png']) {
    assert.ok(html.includes(value), value)
  }
  assert.doesNotMatch(html, /javascript:|mermaid\.min\.js|alert\(2\)/)
  assert.doesNotMatch(html.split('</article>')[0], /<script/)
  assert.match(site.html('diagram'), /mermaid.min.js/)
  assert.ok(existsSync(join(site.output, 'mermaid.min.js')))
})

test('detachment creates editable JSX once, respects edits and allows switching back', async t => {
  const site = fixture(t)
  const file = join(site.source, 'example.tsx')
  site.post('example', 'A **literal** {expression} & text\n\n~~~js\nconst n = 1\n~~~', 'detached: true')
  await assert.rejects(site.build(false, true), /example.md.*Missing detached component/)
  await site.build()
  assert.match(site.html('example'), /<strong>literal<\/strong> \{expression\} &amp; text/)
  assert.match(site.html('example'), /hljs-keyword/)
  const original = readFileSync(file, 'utf8')
  assert.match(original, /<strong>/)
  site.post('example', 'Replacement', 'detached: true')
  await site.build()
  assert.equal(readFileSync(file, 'utf8'), original)
  site.post('example', 'Replacement')
  await site.build()
  assert.match(site.html('example'), /Replacement/)
  assert.equal(readFileSync(file, 'utf8'), original)

  site.post('edited', 'Ignored', 'detached: true')
  writeFileSync(join(site.source, 'edited.tsx'), "import React from 'react'; export default () => <aside>Custom</aside>")
  await site.build(false, true)
  assert.match(site.html('edited'), /Title &amp; edited.*<aside>Custom<\/aside>.*All articles/s)
  assert.doesNotMatch(site.html('edited'), /Ignored/)
  assert.match(site.html('edited'), /<hyvor-talk-comments [^>]*page-id="edited"/)
})

test('invalid metadata identifies the source', async t => {
  const site = fixture(t)
  site.post('bad', '', '', '2026-02-30')
  await assert.rejects(site.build(), /bad.md.*date/)
  site.post('bad', '', 'draft: "false"')
  await assert.rejects(site.build(), /bad.md.*boolean/)
})
