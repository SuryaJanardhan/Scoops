import { createServer } from 'vite'
import tailwind from '@tailwindcss/vite'

import { subjects as courses } from '../packages/core/src/catalog.mjs'
const subjects = courses.map(({ id }) => id)
const servers = new Map()
const portal = await createServer({
  root: 'portal', base: '/', cacheDir: '../node_modules/.vite-portal',
  plugins: [
    tailwind(),
    {
      name: 'scoops-subject-routes',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          const [, subject] = request.url?.split('/') ?? []
          const workspace = servers.get(subject)
          if (workspace) {
            if (request.url === `/${subject}`) {
              response.writeHead(308, { Location: `/${subject}/` })
              response.end()
            } else {
              workspace.middlewares(request, response, next)
            }
            return
          }
          next()
        })
      },
    },
  ],
})
await Promise.all(subjects.map(async (subject) => {
  const workspace = await createServer({
    root: subject, base: `/${subject}/`, cacheDir: `../node_modules/.vite-${subject}`,
    plugins: [tailwind()],
    server: { middlewareMode: true, hmr: { server: portal.httpServer, path: '__hmr' } },
  })
  servers.set(subject, workspace)
}))
await portal.listen()
portal.printUrls()
