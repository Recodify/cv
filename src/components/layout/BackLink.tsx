import React from 'react'

export default function BackLink({ href, title }: { href: string, title: string }) {
  return <a className="back-link" href={href} target="_self">
    <span aria-hidden="true">←</span> Back to {title}
  </a>
}
