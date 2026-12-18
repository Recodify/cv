import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { buildBlog } from './blog/build'
import { buildResearch } from './research/build'
import { buildOptions } from './publishing'
import { buildSite } from './site'

// Keep any explicit local draft previews intact when restarting React.
export async function prepareDevelopment(root: string, ci: boolean) {
  buildSite(root)
  if (!existsSync(join(root, 'build/blog/index.html'))) {
    await buildBlog(root, false, ci)
  }
  if (!existsSync(join(root, 'build/research/index.html'))) {
    buildResearch(root)
  }
}

if (require.main === module) {
  prepareDevelopment(process.cwd(), buildOptions('blog').ci)
}
