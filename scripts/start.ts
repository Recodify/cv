import { prepareDevelopment } from './prepare-development'
import { buildOptions } from './publishing'

const { createSiteServer } = require('./serve.cjs')
const { watchContent } = require('./watch-content.cjs')

async function start() {
  const root = process.cwd()
  const host = process.env.HOST || '127.0.0.1'
  const port = Number(process.env.PORT || 3000)
  await prepareDevelopment(root, buildOptions('blog').ci)
  const server = createSiteServer(root)
  server.once('close', watchContent(root))
  server.listen(port, host, () => console.log(`Development server at http://${host}:${server.address().port}`))
}

start().catch(error => {
  console.error(error)
  process.exitCode = 1
})
