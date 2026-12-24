import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { buildBlog } from './build'
import { prepareDevelopment } from '../prepare-development'
const { watchContent } = require('../watch-content.cjs')
const { createSiteServer } = require('../serve.cjs')

const stylesheetLink = /href="(\/site\/site\.css\?v=[0-9a-f]{64})"/

function fixture(t: TestContext) {
  const root = mkdtempSync(join(process.cwd(), '.blog-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const source = join(root, 'content/blog')
  const output = join(root, 'build/blog')
  mkdirSync(source, { recursive: true })
  mkdirSync(join(root, 'public/site'), { recursive: true })
  writeFileSync(join(root, 'public/site/site.css'), 'body { color: white; }')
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

test('development startup refreshes existing sections and excludes drafts', async t => {
  const site = fixture(t)
  site.post('published')
  site.post('private', 'Draft preview', 'draft: true')
  await prepareDevelopment(site.root, false)
  for (const path of ['', 'cv', 'projects']) {
    const page = readFileSync(join(site.root, 'build', path, 'index.html'), 'utf8')
    assert.ok(page.includes('rel="canonical" href="https://recodify.co.uk/' + path + '"'))
    assert.ok(page.includes('href="/' + path + '" target="_self" aria-current="page"'))
    assert.match(page, /<main.*<h1>.*<\/h1>.*<\/main>/s)
    assert.doesNotMatch(page, /id="root"/)
    assert.deepEqual(page.match(/<script[^>]*>/g) ?? [], path === 'cv' ? ['<script defer="" src="/site/cv.js">'] : [])
  }
  const contact = readFileSync(join(site.root, 'build/contact/index.html'), 'utf8')
  assert.ok(contact.includes('rel="canonical" href="https://recodify.co.uk/contact"'))
  assert.ok(contact.includes('<h1>Contact</h1>'))
  assert.ok(contact.includes('src="/site/contact.js"'))
  assert.doesNotMatch(contact, /aria-current|id="root"/)
  assert.match(site.html(), /href="\/blog\/published"/)
  assert.doesNotMatch(site.html(), /private/)
  const research = join(site.root, 'build/research')
  assert.ok(existsSync(join(research, 'index.html')))

  await site.build(true)
  site.post('published', 'Updated blog text')
  mkdirSync(join(site.root, 'content/research'), { recursive: true })
  writeFileSync(join(site.root, 'content/research/README.md'), 'Updated research text')
  await prepareDevelopment(site.root, false)
  assert.match(site.html('published'), /Updated blog text/)
  assert.equal(existsSync(join(site.output, 'private')), false)
  assert.match(readFileSync(join(research, 'index.html'), 'utf8'), /Updated research text/)
})

test('development watcher rebuilds changed content without restarting', async t => {
  const site = fixture(t)
  unlinkSync(join(site.root, 'scripts'))
  for (const dir of ['scripts', 'src', 'tsconfig.json']) {
    cpSync(dir, join(site.root, dir), { recursive: true })
  }
  site.post('published', 'Original blog text')
  const research = join(site.root, 'content/research')
  mkdirSync(research, { recursive: true })
  const note = join(research, 'note.md')
  const output = join(site.root, 'build/research/note/index.html')
  await prepareDevelopment(site.root, false)
  const pages = ['index.html', 'cv/index.html', 'contact/index.html', 'projects/index.html',
    'blog/index.html', 'blog/published/index.html', 'research/index.html']
  const stylesheetLinks = () => pages.map(file => {
    const path = join(site.root, 'build', file)
    return existsSync(path) && readFileSync(path, 'utf8').match(stylesheetLink)?.[1]
  })
  const [original] = stylesheetLinks()
  assert.ok(original)
  assert.ok(stylesheetLinks().every(link => link === original))

  async function waitFor(check: () => boolean, description: string) {
    const deadline = Date.now() + 10000
    while (!check()) {
      assert.ok(Date.now() < deadline, description)
      await delay(50)
    }
  }

  const stop = watchContent(site.root)
  try {
    site.post('published', 'Updated blog text')
    writeFileSync(note, 'New research note')
    await waitFor(() => site.html('published').includes('Updated blog text'), 'Blog should reflect the edit')
    await waitFor(() => existsSync(output) && readFileSync(output, 'utf8').includes('New research note'),
      'Research should include the new note')
    rmSync(note)
    await waitFor(() => !existsSync(output), 'Research should remove the deleted note')
    const homepage = () => readFileSync(join(site.root, 'build/index.html'), 'utf8')
    const homeSource = join(site.root, 'src/features/home/page.tsx')
    writeFileSync(homeSource, readFileSync(homeSource, 'utf8').replace('<h1>recodify</h1>', '<h1>Updated Home</h1>'))
    await waitFor(() => homepage().includes('Updated Home'), 'Home should reflect the TSX edit')

    const layout = join(site.root, 'src/components/layout/SiteLayout.tsx')
    writeFileSync(layout, readFileSync(layout, 'utf8').replace('recodify.png', 'updated-logo.png'))
    const hasUpdatedLayout = (file: string) =>
      existsSync(file) && readFileSync(file, 'utf8').includes('updated-logo.png')
    await waitFor(() => ['index.html', 'blog/index.html', 'cv/index.html', 'research/index.html'].every(file =>
      hasUpdatedLayout(join(site.root, 'build', file))), 'All static sections should reflect the layout edit')
    assert.ok(stylesheetLinks().every(link => link === original))

    const css = 'body { color: black; }'
    writeFileSync(join(site.root, 'public/site/site.css'), css)
    await waitFor(() => {
      const [updated, ...otherLinks] = stylesheetLinks()
      return Boolean(updated && updated !== original && otherLinks.every(link => link === updated))
    }, 'All static sections should link to the same new stylesheet version')

    const server = createSiteServer(site.root).listen(0, '127.0.0.1')
    t.after(() => new Promise<void>((resolve, reject) => server.close((error?: Error) => error ? reject(error) : resolve())))
    await once(server, 'listening')
    const response = await fetch('http://127.0.0.1:' + server.address().port + stylesheetLinks()[0])
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type') ?? '', /^text\/css/)
    assert.equal(await response.text(), css)
  } finally {
    stop()
  }
})

test('preview and production replace only blog files and exclude drafts before component loading', async t => {
  const site = fixture(t)
  await site.build()
  assert.match(site.html(), /Results <span>0 rows<\/span>/)
  assert.match(site.html(), /No published articles/)
  site.post('older')
  site.post('newer', '', 'tags: [Design]', '2026-02-01')
  site.post('private', 'Draft text', 'draft: true')
  await site.build(true)
  assert.match(site.html('private'), /noindex/)
  assert.match(site.html(), /Results <span>3 rows<\/span>/)
  assert.match(site.html(), /<dt>Draft<\/dt>.*href="\/blog\/private"/s)
  site.post('private', '', 'draft: true\ndetached: true')
  await site.build(false, true)
  assert.match(site.html(), /Results <span>2 rows<\/span>/)
  assert.doesNotMatch(site.html(), /private/)
  assert.equal(existsSync(join(site.output, 'private')), false)
  assert.match(site.html(), /href="\/blog\/newer".*href="\/blog\/older"/s)
  assert.match(site.html('newer'), /Title &amp; newer/)
  assert.match(site.html('newer'), /A &lt;topic&gt;/)
  assert.match(site.html('newer'), /https:\/\/recodify.co.uk\/blog\/newer/)
  assert.match(site.html('newer'), /Design/)
  assert.match(site.html(), /<dt>Tags<\/dt><dd>Design<\/dd>/)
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
  const preview = [...site.html().matchAll(/<article[^>]*>(.*?)<\/article>/gs)]
    .find(([, card]) => card.includes('href="/blog/essay"'))
  assert.ok(preview)
  assert.match(preview[1], /<h2>Essay<\/h2>.*<time dateTime="2026-01-01">/s)
  assert.match(preview[1], /<dt>Subtitle<\/dt><dd>Time &amp; order<\/dd>/)
  assert.match(preview[1], /aria-label="Read article: Essay">Read article/)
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
  for (const page of [site.html(), html]) {
    assert.match(page, stylesheetLink)
    const nav = page.match(/<nav aria-label="Primary">(.*?)<\/nav>/s)
    assert.ok(nav)
    for (const path of ['/', '/cv', '/blog', '/projects', '/research']) {
      assert.ok(nav[1].includes('href="' + path + '" target="_self"'))
    }
  }
  assert.ok(site.html().includes('href="/blog" target="_self" aria-current="page"'))
  assert.ok(html.includes('href="/blog" target="_self" aria-current="location"'))
  assert.match(site.html(), /sam:~\$ cd blog.*<h1>Blog<\/h1>.*recodify\.blog.*published DESC.*Results <span>1 row<\/span>.*<article /s)
  assert.match(html, /<footer><a href="\/blog" target="_self">← All articles<\/a>/)
  assert.match(html, /<article><header><a class="back-link" href="\/blog" target="_self"><span aria-hidden="true">cd \.\.<\/span> All articles<\/a>.*<h1>/s)
  const body = html.split('<article>')[1].split('</header>')[1].split('<footer>')[0]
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
