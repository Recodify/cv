import { cpSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { buildBlog } from './blog/build'
import { checkExports } from './cv/pdf'
import { buildOptions, stylesheetUrl } from './publishing'
import { buildResearch } from './research/build'
import { buildSite } from './site'

async function build(root: string) {
  await checkExports(root)
  const output = join(root, 'build')
  rmSync(output, { recursive: true, force: true })
  cpSync(join(root, 'public'), output, { recursive: true })
  const stylesheet = stylesheetUrl(output)
  buildSite(root, stylesheet)
  await buildBlog(root, false, buildOptions('blog').ci, stylesheet)
  buildResearch(root, false, stylesheet)
}

build(process.cwd()).catch(error => {
  console.error(error)
  process.exitCode = 1
})
