import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { lessonHref, subjects } from '../packages/core/src/catalog.mjs'
import { build } from 'vite'
import tailwind from '@tailwindcss/vite'

await build({ root: 'portal', base: '/', plugins: [tailwind()], build: { outDir: '../dist', emptyOutDir: true } })
for (const subject of subjects) {
  await build({
    root: subject.id,
    base: `/${subject.id}/`,
    plugins: [tailwind()],
    build: { outDir: `../dist/${subject.id}`, emptyOutDir: true },
  })
  const shell = await readFile(`dist/${subject.id}/index.html`, 'utf8')
  for (const lesson of subject.lessons) {
    const directory = `dist${lessonHref(subject, lesson.id)}`
    const title = lesson.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    await mkdir(directory, { recursive: true })
    await writeFile(`${directory}index.html`, shell.replace(/<title>.*?<\/title>/, `<title>${title} | Scoops</title>`))
  }
}
