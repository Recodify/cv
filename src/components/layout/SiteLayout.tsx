import React from 'react'

export const sections = [
  { id: '01', title: 'CV', href: '/cv' },
  { id: '02', title: 'Blog', href: '/blog' },
  { id: '03', title: 'Projects', href: '/projects' },
  { id: '04', title: 'Research', href: '/research' }
] as const

const navigation = [{ id: '00', title: 'Home', href: '/' }, ...sections]
const email = 'sam@recodify.co.uk'
export const contact = 'mailto:' + email

export default function SiteLayout({ path, children }: { path: string, children: React.ReactNode }) {
  return <div className="site">
    <div className="site-frame">
      <header className="site-header">
        <a className="brand" href="/" target="_self">
          <img src="/site/recodify.png" alt="" width="34" height="32" />recodify
        </a>
        <nav aria-label="Primary">
          {navigation.map(({ id, title, href }) => {
            const current = path === href ? 'page' : path.startsWith(href + '/') ? 'location' : undefined
            return <a key={href} href={href} target="_self" aria-current={current}>
              <span aria-hidden="true">{id}</span>{title}
            </a>
          })}
          <a href={contact} target="_self">Contact</a>
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <a href={contact} target="_self">{email}</a>
        <div>
          <a href="https://github.com/recodify" target="_self">GitHub</a>
          <a href="https://www.linkedin.com/in/sam-shiles-8494577/" target="_self">LinkedIn</a>
          <span>Bristol, UK</span>
        </div>
      </footer>
    </div>
  </div>
}
