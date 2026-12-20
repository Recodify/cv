import React from 'react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import postcss from 'postcss'
import tailwind from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import PrintCV from '../../src/features/cv/PrintCV'
import { recommendationImages } from '../../src/features/cv/assets/assets'
import { downloads } from '../../src/features/cv/data/downloads'
import type { ImageMap } from '../../src/features/cv/types/recommendations'

export const chromeVersion = '144.0.7559.109'

export function digest(bytes: string | Buffer) {
  return createHash('sha256').update(bytes).digest('hex')
}

export async function printDocuments(root: string) {
  const stylesheet = join(root, 'src/features/cv/styles/cv.css')
  const { css } = await postcss([
    tailwind({
      ...require('../../tailwind.config'),
      content: [join(root, 'src/features/cv/{PrintCV.tsx,components/**/*.{ts,tsx}}')]
    }),
    autoprefixer()
  ]).process(readFileSync(stylesheet, 'utf8'), { from: stylesheet })
  const mono = readFileSync(join(root, 'public/site/jetbrains-mono.woff2')).toString('base64')
  const headingFont = "@font-face{font-family:'JetBrains Mono';font-weight:400 800;" +
    `src:url(data:font/woff2;base64,${mono}) format('woff2')}`
  const images = Object.fromEntries(Object.entries(recommendationImages).map(([key, path]) => {
    const type = path.endsWith('.gif') ? 'gif' : 'jpeg'
    const bytes = readFileSync(join(root, 'public', path)).toString('base64')
    return [key, `data:image/${type};base64,${bytes}`]
  })) as ImageMap
  const body = renderToStaticMarkup(<PrintCV images={images} />)
  return downloads.map(({ version, file }) => {
    const classes = version === 'styled-no-recommendations'
      ? 'print-version-styled print-version-styled-no-recommendations'
      : 'print-version-' + version
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>CV | Recodify</title>' +
      `<style>${headingFont}${css}</style></head><body class="${classes}"><div id="root">${body}</div></body></html>`
    return { version, file, html }
  })
}
