import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { lessonHref, subjects } from '../packages/core/src/catalog.mjs'
import { build } from 'vite'
import tailwind from '@tailwindcss/vite'

const faviconTag = '<link rel="icon" type="image/png" href="/cloves-icon.png">\n    <link rel="apple-touch-icon" href="/cloves-icon.png">'

await build({ root: 'portal', base: '/', plugins: [tailwind()], build: { outDir: '../dist', emptyOutDir: true } })
const portalHtml = await readFile('dist/index.html', 'utf8')
await writeFile('dist/index.html', portalHtml.replace(/<title>.*?<\/title>/, `<title>Cloves: Visual Computer Science</title>\n    ${faviconTag}`))

for (const subject of subjects) {
  await build({
    root: subject.id,
    base: `/${subject.id}/`,
    plugins: [tailwind()],
    build: { outDir: `../dist/${subject.id}`, emptyOutDir: true },
  })
  const shell = (await readFile(`dist/${subject.id}/index.html`, 'utf8'))
    .replace('</head>', `    ${faviconTag}\n  </head>`)
  for (const lesson of subject.lessons) {
    const directory = `dist${lessonHref(subject, lesson.id)}`
    const title = lesson.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    await mkdir(directory, { recursive: true })
    await writeFile(`${directory}index.html`, shell.replace(/<title>.*?<\/title>/, `<title>${title} | Cloves</title>`))
  }
}
