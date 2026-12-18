import React from 'react'

export const sections = [
  { id: '01', title: 'CV', href: '/cv' },
  { id: '02', title: 'Blog', href: '/blog' },
  { id: '03', title: 'Projects', href: '/projects' },
  { id: '04', title: 'Research', href: '/research' }
] as const

const navigation = [{ id: '00', title: 'Home', href: '/' }, ...sections]
export const email = 'sam@recodify.co.uk'
export const github = 'https://github.com/recodify'
export const linkedin = 'https://linkedin.com/in/samshiles'

export default function SiteLayout({ path, children }: { path: string, children: React.ReactNode }) {
  return <div className="site">
    <div className="site-frame">
      <header className="site-header">
        <a className="brand" href="/" target="_self" aria-label="Recodify home" aria-current={path === '/' ? 'page' : undefined}>
          <img src="/site/recodify.png" alt="" width="34" height="32" /><span>recodify</span>
        </a>
        <nav aria-label="Primary">
          {navigation.map(({ id, title, href }) => {
            const current = path === href ? 'page' : path.startsWith(href + '/') ? 'location' : undefined
            return <a key={href} href={href} target="_self" aria-current={current}>
              <span aria-hidden="true">{id}</span>{title}
            </a>
          })}
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <a href={'mailto:' + email} target="_self">{email}</a>
        <div>
          <a href={github} target="_self">GitHub</a>
          <a href={linkedin} target="_self">LinkedIn</a>
          <span>Bristol, UK</span>
        </div>
      </footer>
    </div>
  </div>
}
