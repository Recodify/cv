import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { buildResearch } from './build'

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'research-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const source = join(root, 'content/research')
  const output = join(root, 'build/research')
  mkdirSync(source, { recursive: true })
  return {
    root, source, output,
    build: (drafts = false) => buildResearch(root, drafts),
    html: (path = '') => readFileSync(join(output, path, 'index.html'), 'utf8'),
    write(path: string, text: string) {
      const file = join(source, path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, text)
    }
  }
}

test('directories render optional introductions, breadcrumbs and ordered immediate children', t => {
  const site = fixture(t)
  site.write('README.md', '# Library\n\nWelcome')
  site.write('notes/README.md', '---\norder: 1\ntitle: Zeta\n---\n# Zeta\n\nIntro')
  site.write('alpha.md', '---\ndescription: Overview\ndate: 2026-01-02\n---\n# Alpha')
  site.write('notes/first.md', '# First')
  site.write('notes/sub/first.md', 'Details')
  assert.equal(site.build(), 6)
  assert.match(site.html(), /Welcome.*href="\/research\/notes">Zeta.*Alpha.*Overview/s)
  assert.doesNotMatch(site.html(), /notes\/first|hyvor|\/research\/README/)
  assert.match(site.html('notes'), /<h1>Zeta<\/h1>.*Intro.*First.*sub/s)
  assert.match(site.html('notes'), /blob\/master\/content\/research\/notes\/README.md/)
  assert.match(site.html('notes/sub'), /tree\/master\/content\/research\/notes\/sub"/)
  assert.match(site.html('alpha'), /<time dateTime="2026-01-02"/)
  const nested = site.html('notes/sub/first')
  assert.match(nested, /class="back-link" href="\/research\/notes\/sub" target="_self">.*Back to sub<\/a>/)
  assert.match(site.html('alpha'), /class="back-link" href="\/research" target="_self">.*Back to Library<\/a>/)
  assert.doesNotMatch(site.html(), /class="back-link"/)
  assert.ok(site.html().includes('href="/research" target="_self" aria-current="page"'))
  assert.ok(nested.includes('href="/research" target="_self" aria-current="location"'))
  assert.match(site.html(), /sam:~\$ cd research.*Welcome.*sam:research\$ ls -la.*<ul/s)
  assert.ok(site.html('notes/sub').includes('sam:research/notes/sub$ ls -la'))
  assert.doesNotMatch(nested, /ls -la/)
  for (const page of [site.html(), nested]) {
    assert.ok(page.includes('href="/site/site.css"'))
    assert.match(page, /<nav aria-label="Primary">.*href="\/research".*<\/nav>/s)
    assert.ok(page.includes('href="mailto:sam@recodify.co.uk"'))
  }
  assert.match(nested, /Breadcrumb.*>Library<.*>Zeta<.*>sub<.*<h1>first<\/h1>/s)
  assert.ok(nested.includes('rel="canonical" href="https://recodify.co.uk/research/notes/sub/first"'))
  assert.ok(nested.includes('https://github.com/Recodify/cv/blob/master/content/research/notes/sub/first.md'))
})

test('relative links follow the source tree and preserve query strings and fragments', t => {
  const site = fixture(t)
  site.write('README.md', '[Folder](./two/) [File](two/index.md)')
  site.write('two/index.md', '[Root](../README.md) [Other](../one/a%20b.md?q=1#section) [Here](./)')
  site.write('one/a b.md', '## Section\n\n[Jump](#section) [Site](https://example.org/x.md)\n\n~~~mermaid\ngraph LR\nA-->B\n~~~')
  site.build()
  assert.match(site.html(), /href="\/research\/two">Folder.*href="\/research\/two\/index">File/)
  assert.match(site.html('two/index'), /href="\/research">Root.*href="\/research\/one\/a%20b\?q=1#section">Other.*href="\/research\/two">Here/)
  const html = site.html('one/a b')
  assert.match(html, /href="#section">Jump.*href="https:\/\/example.org\/x.md">Site/)
  assert.ok(html.includes('/research-assets/mermaid.min.js'))
  assert.ok(existsSync(join(site.root, 'build/research-assets/mermaid.min.js')))
  assert.doesNotMatch(site.html(), /mermaid.min.js/)
})

test('draft README content is independent of published descendants', t => {
  const site = fixture(t)
  site.write('branch/README.md', '---\ndraft: true\ntitle: Hidden\n---\nUnfinished')
  site.write('branch/idea.md', '---\ndraft: true\n---\nIdea')
  site.write('branch/public.md', 'Available')
  site.build(true)
  assert.match(site.html('branch'), /noindex.*Hidden.*Unfinished/s)
  assert.match(site.html('branch/idea'), /noindex/)
  site.build()
  assert.doesNotMatch(site.html() + site.html('branch'), /Hidden|Unfinished|idea|noindex/)
  assert.match(site.html('branch'), /href="\/research\/branch\/public"/)
  assert.equal(existsSync(join(site.output, 'branch/idea')), false)
})

test('rebuild discovers additions, moves and deletions without touching adjacent output', t => {
  const site = fixture(t)
  assert.equal(site.build(), 1)
  const other = join(site.root, 'build/index.html')
  writeFileSync(other, 'React site')
  site.write('old/a/b/c/d/e/note.md', '# Original')
  site.write('remove.md', 'Remove')
  site.build()
  assert.match(site.html('old/a/b/c/d/e'), /Original/)
  renameSync(join(site.source, 'old'), join(site.source, 'new'))
  rmSync(join(site.source, 'remove.md'))
  site.write('new/extra.md', 'Extra')
  site.build()
  assert.match(site.html(), /href="\/research\/new"/)
  assert.match(site.html('new'), /href="\/research\/new\/extra"/)
  assert.match(site.html('new/a/b/c/d/e/note'), /Original/)
  for (const name of ['remove', 'old']) assert.equal(existsSync(join(site.output, name)), false)
  assert.equal(readFileSync(other, 'utf8'), 'React site')
})

test('invalid metadata, broken references and collisions preserve the previous build', t => {
  const site = fixture(t)
  site.write('paper.md', '# Published')
  site.build()
  site.write('paper.md', '---\ndraft: true\nUnclosed metadata')
  assert.throws(() => site.build(), /paper.md.*frontmatter/)
  site.write('paper.md', '---\norder: later\n---\nText')
  assert.throws(() => site.build(), /paper.md.*order/)
  site.write('paper.md', '[Missing](gone.md)')
  assert.throws(() => site.build(), /paper.md.*gone.md/)
  site.write('paper/README.md', 'Conflicting directory')
  assert.throws(() => site.build(), /Conflicting pages.*paper/)
  assert.match(site.html('paper'), /Published/)
})
