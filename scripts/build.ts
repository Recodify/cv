import { cpSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { buildBlog } from './blog/build'
import { checkExports } from './cv/pdf'
import { buildOptions } from './publishing'
import { buildResearch } from './research/build'
import { buildSite } from './site'

async function build(root: string) {
  await checkExports(root)
  const output = join(root, 'build')
  rmSync(output, { recursive: true, force: true })
  cpSync(join(root, 'public'), output, { recursive: true })
  buildSite(root)
  await buildBlog(root, false, buildOptions('blog').ci)
  buildResearch(root)
}

build(process.cwd()).catch(error => {
  console.error(error)
  process.exitCode = 1
})
