import React from 'react'

export default function ShellPrompt({ directory = '~', children }: { directory?: string, children: string }) {
  return <p className="prompt" aria-hidden="true">sam:{directory}$ {children}</p>
}
