import React from 'react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { MdEmail } from 'react-icons/md'
import { email, github, linkedin } from '../../components/layout/SiteLayout'

const channels = [
  {
    name: 'github', icon: FaGithub, handle: 'recodify', url: github, action: 'Open GitHub',
    description: 'For code, repositories and open-source work.'
  },
  {
    name: 'linkedin', icon: FaLinkedin, handle: 'Sam Shiles', url: linkedin, action: 'Open LinkedIn',
    description: 'For introductions and professional enquiries.'
  },
  {
    name: 'email', icon: MdEmail, handle: email, url: 'mailto:' + email, action: 'Send email',
    description: 'For anything that needs more than a few lines.'
  }
]

export default function Contact() {
  return <main className="contact">
    <section className="intro">
      <p className="prompt" aria-hidden="true">$ cd contact</p>
      <div className="contact-heading">
        <h1>Contact</h1>
        <p>Three ways to reach me. Pick whichever suits.</p>
      </div>
    </section>
    <section className="panel query" aria-label="Query">
      <div>Query</div>
      <code>
        <span>SELECT</span> channel, handle, action_url, action_text<br />
        <span>FROM</span>   recodify.contact
      </code>
    </section>
    <p id="results" className="results-label">Results <span>{channels.length} rows</span></p>
    <div className="cards" role="group" aria-labelledby="results">
      {channels.map(({ name, icon: Icon, description, handle, url, action }, index) => {
        const isEmail = name === 'email'
        return <section className="panel card" key={name}>
          <header>
            <h2><span aria-hidden="true">0{index + 1}</span>{name}</h2>
            <Icon size={22} aria-hidden="true" />
          </header>
          <p>{description}</p>
          <dl>
            <div><dt>{isEmail ? 'Address' : 'Profile'}</dt><dd>{handle}</dd></div>
            <div><dt>URL</dt><dd><code>{url}</code></dd></div>
            <div><dt>Opens</dt><dd>{isEmail ? 'Your email app' : 'New tab'}</dd></div>
          </dl>
          <div className="actions">
            <a className="button primary" href={url} target={isEmail ? undefined : '_blank'}
              rel={isEmail ? undefined : 'noopener noreferrer'}>{action}<span aria-hidden="true">→</span></a>
            {isEmail && <button hidden type="button" className="button secondary" data-copy-email={email}
              aria-label="Copy address to clipboard">Copy address</button>}
          </div>
          {isEmail && <div role="status" id="copy-status" />}
        </section>
      })}
    </div>
    <script defer src="/site/contact.js" />
  </main>
}
