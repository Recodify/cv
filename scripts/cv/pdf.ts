import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromeVersion, digest, printDocuments } from './document'

const printFlags = ['--headless', '--no-pdf-header-footer']
const pdfFlag = '--print-to-pdf'
const manifest = 'scripts/cv/exports.json'

export async function checkExports(root: string, generate = false) {
  const documents = await printDocuments(root)
  const fontDirectory = join(root, 'scripts/cv/fonts')
  const fontConfig = join(fontDirectory, 'fonts.conf')
  const font = readFileSync(join(fontDirectory, 'Ubuntu.ttf'))
  const input = digest(JSON.stringify([
    chromeVersion, printFlags, pdfFlag, digest(font), digest(readFileSync(fontConfig)), ...documents.map(doc => doc.html)
  ]))
  const assets = join(root, 'public/cv/downloads')
  const manifestPath = join(root, manifest)
  const fileDigests = (directory: string) => Object.fromEntries(documents.map(({ file }) => [
    file, digest(readFileSync(join(directory, file)))
  ]))

  if (!generate) {
    let expected
    let files
    try {
      expected = JSON.parse(readFileSync(manifestPath, 'utf8'))
      files = fileDigests(assets)
    } catch (error) {
      if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
    if (expected?.input !== input || !files ||
        Object.entries(files).some(([file, hash]) => expected.files?.[file] !== hash)) {
      throw new Error('CV PDFs are missing or stale. Run npm run cv:pdf and include the PDFs and export manifest.')
    }
    return
  }

  const chrome = process.env.CV_CHROME || 'google-chrome'
  const version = execFileSync(chrome, ['--version'], { encoding: 'utf8' }).match(/\b\d+\.\d+\.\d+\.\d+\b/)?.[0]
  if (process.platform !== 'linux' || process.arch !== 'x64' || version !== chromeVersion) {
    throw new Error(`CV PDF generation requires Chrome ${chromeVersion} on Linux x64. Set CV_CHROME to the browser path.`)
  }

  const work = mkdtempSync(join(tmpdir(), 'recodify-cv-'))
  try {
    for (const { version, file, html } of documents) {
      const source = join(work, version + '.html')
      const target = join(work, file)
      writeFileSync(source, html)
      execFileSync(chrome, [
        ...printFlags, pdfFlag + '=' + target, '--user-data-dir=' + join(work, 'profile'), pathToFileURL(source).href
      ], {
        env: { ...process.env, FONTCONFIG_FILE: fontConfig, XDG_CACHE_HOME: join(work, 'cache') },
        timeout: 60_000
      })
      if (readFileSync(target).subarray(0, 5).toString() !== '%PDF-') {
        throw new Error(`Chrome did not produce a PDF for ${version}`)
      }
    }

    const files = fileDigests(work)
    mkdirSync(assets, { recursive: true })
    for (const { file } of documents) writeFileSync(join(assets, file), readFileSync(join(work, file)))
    writeFileSync(manifestPath, JSON.stringify({ input, files }, null, 2) + '\n')
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

if (require.main === module) {
  const args = process.argv.slice(2)
  if (args.length !== 0 && (args.length !== 1 || args[0] !== '--check')) {
    throw new Error('Usage: npm run cv:pdf -- [--check]')
  }
  checkExports(process.cwd(), args.length === 0).catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
