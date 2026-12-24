import { join } from 'node:path'
import { buildBlog } from './blog/build'
import { buildResearch } from './research/build'
import { buildOptions, stylesheetUrl } from './publishing'
import { buildSite } from './site'

export async function prepareDevelopment(root: string, ci: boolean) {
  const stylesheet = stylesheetUrl(join(root, 'public'))
  buildSite(root, stylesheet)
  await buildBlog(root, false, ci, stylesheet)
  buildResearch(root, false, stylesheet)
}

if (require.main === module) {
  prepareDevelopment(process.cwd(), buildOptions('blog').ci)
}
