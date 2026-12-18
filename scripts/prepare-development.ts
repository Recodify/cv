import { buildBlog } from './blog/build'
import { buildResearch } from './research/build'
import { buildOptions } from './publishing'
import { buildSite } from './site'

export async function prepareDevelopment(root: string, ci: boolean) {
  buildSite(root)
  await buildBlog(root, false, ci)
  buildResearch(root)
}

if (require.main === module) {
  prepareDevelopment(process.cwd(), buildOptions('blog').ci)
}
