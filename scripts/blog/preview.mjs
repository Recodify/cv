import { createServer } from 'node:http'
import serve from 'serve-handler'

const port = Number(process.env.PORT || 4173)
createServer((request, response) => {
  const images = request.url.startsWith('/images/')
  // Serve literal page names such as "index" without clean-URL redirects.
  const research = /^\/research(?:[/?]|$)/.test(request.url)
  if (research) request.url = request.url.replace(/\/?(?=\?|$)/, '/index.html')
  return serve(request, response, {
    public: images ? 'public' : 'build',
    cleanUrls: !research,
    directoryListing: false,
    trailingSlash: false,
    rewrites: ['/cv', '/projects', '/projects/clarity', '/hobby'].map(source => ({ source, destination: '/index.html' }))
  })
}).listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + port + '/blog and /research'))
