import React from 'react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import PrintCV from '../../src/features/cv/PrintCV'
import { downloads } from '../../src/features/cv/data/downloads'

export const chromeVersion = '144.0.7559.109'

export function digest(bytes: string | Buffer) {
  return createHash('sha256').update(bytes).digest('hex')
}

export function printDocuments(root: string) {
  const css = readFileSync(join(root, 'src/features/cv/styles/cv.css'), 'utf8')
  const embed = (path: string, type: string) => 'data:' + type + ';base64,' + readFileSync(join(root, path)).toString('base64')
  const fontFace = (family: string, file: string, weights: string) =>
    `@font-face{font-family:'${family}';font-weight:${weights};src:url(${embed('public/site/' + file, 'font/woff2')}) format('woff2')}`
  const fonts = fontFace('JetBrains Mono', 'jetbrains-mono.woff2', '400 800') +
    fontFace('IBM Plex Sans', 'ibm-plex-sans.woff2', '100 700')
  const logo = embed('public/site/recodify.png', 'image/png')

  return downloads.map(({ version, file }) => {
    const body = renderToStaticMarkup(<PrintCV version={version} logo={logo} />)
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>CV | Sam Shiles</title>' +
      `<style>${fonts}${css}</style></head><body>${body}</body></html>`
    return { version, file, html }
  })
}
