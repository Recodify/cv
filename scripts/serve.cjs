const { createServer } = require('node:http')
const { join } = require('node:path')
const serve = require('serve-handler')

function createSiteServer(root) {
  return createServer((request, response) => {
    const assets = /^\/(?:images\/|site\/|cv\/downloads\/|[^/?]+\.(?:ico|png|svg|json|txt|webmanifest)(?:\?|$))/
    const research = /^\/research(?:[/?]|$)/.test(request.url)
    if (research) request.url = request.url.replace(/\/?(?=\?|$)/, '/index.html')
    return serve(request, response, {
      public: join(root, assets.test(request.url) ? 'public' : 'build'),
      cleanUrls: !research,
      directoryListing: false,
      trailingSlash: false
    })
  })
}

module.exports = { createSiteServer }
