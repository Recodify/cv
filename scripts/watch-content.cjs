const { execFile } = require('node:child_process')
const { watch } = require('node:fs')
const { join } = require('node:path')

function buildQueue(root, section, entry) {
  let timer
  let running = false
  let pending = false
  let closed = false

  function build() {
    if (closed || running || timer || !pending) return
    pending = false
    running = true
    // A fresh process reads the latest detached TSX, including any modules it imports.
    execFile(process.execPath, ['--import', 'tsx', entry],
      { cwd: root }, (error, stdout, stderr) => {
        running = false
        if (stdout) process.stdout.write(stdout)
        if (error) console.error(`[${section}] Rebuild failed:\n${stderr || error.message}`)
        build()
      })
  }

  function request() {
    pending = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      timer = undefined
      build()
    }, 100)
  }

  function close() {
    closed = true
    clearTimeout(timer)
  }
  return { request, close }
}

function watchContent(root) {
  const site = buildQueue(root, 'site', 'scripts/site.tsx')
  const blog = buildQueue(root, 'blog', 'scripts/blog/build.tsx')
  const research = buildQueue(root, 'research', 'scripts/research/build.tsx')
  const queues = [site, blog, research]
  const all = () => queues.forEach(queue => queue.request())
  const sources = [
    ['content/blog', blog.request],
    ['content/research', research.request],
    ['src/features/home', site.request],
    ['src/features/projects', site.request],
    ['src/features/contact', site.request],
    ['src/features/cv', site.request],
    ['src/components/layout', all],
    ['public/site', (_event, filename) => {
      if (filename === 'site.css' || filename == null) all()
    }]
  ]
  const watchers = sources.map(([directory, request]) => {
    const watcher = watch(join(root, directory), { recursive: true, persistent: false }, request)
    watcher.on('error', error => console.error(`[${directory}] Watch failed:`, error))
    return watcher
  })
  return () => {
    watchers.forEach(watcher => watcher.close())
    queues.forEach(queue => queue.close())
  }
}

module.exports = { watchContent }
