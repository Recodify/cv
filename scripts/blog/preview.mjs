import { createSiteServer } from '../serve.cjs'

const port = Number(process.env.PORT || 4173)
createSiteServer(process.cwd()).listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + port))
