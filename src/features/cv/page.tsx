import React from 'react'
import { ChevronDown, Download } from 'lucide-react'
import { CapabilityPanels, Feature, RecommendationCard, SkillsInventory, Summary } from './components/CVContent'
import ExperienceCard from './components/experience/ExperienceCard'
import { connection } from './data/connections'
import { downloads, downloadPath } from './data/downloads'
import { profile } from './data/profile'
import { recommendations } from './data/recommendations'
import { previousRoles, recentRoles } from './data/roles'
import { sectionLabels } from './sectionLabels'

const socialLabels: Partial<Record<(typeof connection)[number]['type'], string>> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  stackoverflow: 'Stack Overflow'
}

const [location, phone, email, ...socialProfiles] = connection
const contactGroups = [[location], [phone, email], socialProfiles]

const sectionLinks = [
  ['cv-about', 'About'],
  ['cv-experience', 'Experience'],
  ['cv-skills', 'Skills'],
  ['cv-previous', 'Previous'],
  ['cv-recommendations', 'Recommendations']
] as const

function DownloadList({ sidebar = false }: { sidebar?: boolean }) {
  return <ul>{downloads.map(({ file, label }) => <li key={file}>
    <a href={downloadPath + file} download={file}>
      {sidebar && <Download size={16} aria-hidden="true" />}
      <span>{label}</span>
      {sidebar ? <span className="cv-meta">PDF</span> : <Download size={16} aria-hidden="true" />}
    </a>
  </li>)}</ul>
}

function SplitDownload() {
  const primary = downloads[0]
  return <div className="cv-split">
    <a className="cv-download-primary" href={downloadPath + primary.file} download={primary.file}>
      <Download size={18} aria-hidden="true" />
      <span><strong>Download CV</strong><small>{primary.label}</small></span>
    </a>
    <details className="cv-download-disclosure">
      <summary aria-label="CV download options"><ChevronDown size={20} aria-hidden="true" /></summary>
      <DownloadList />
    </details>
  </div>
}

function ProfileHeader() {
  return <header className="cv-hero">
    <h1>{profile.name}</h1>
    <p className="cv-title">{profile.title}</p>
    <div className="cv-hero-row">
      <div className="cv-contacts" role="group" aria-label="Contact details">
        {contactGroups.map(group => <ul key={group[0].type}>
          {group.map(({ type, text, href, icon }) => <li key={type} className={'cv-contact-' + type}>
            <span className="cv-contact-icon" aria-hidden="true">{icon}</span>
            {type === 'email' || type === 'phone' ? <>
              <a className="cv-contact-link" href={href}>{text}</a>
              <span className="cv-contact-copy" data-copy-contact={type}>{text}</span>
              <span className="cv-copy-status" role="status" />
            </> : href
              ? <a href={href} target="_blank" rel="noopener noreferrer">{socialLabels[type] ?? text}</a>
              : text}
          </li>)}
        </ul>)}
      </div>
      <SplitDownload />
    </div>
  </header>
}

export default function CurriculumVitae() {
  return <main className="cv-page">
    <nav className="cv-section-nav" aria-label="On this page">
      {sectionLinks.map(([id, label]) => <a key={id} href={'#' + id}
        aria-current={id === 'cv-about' ? 'location' : undefined}>{label}</a>)}
    </nav>
    <ProfileHeader />

    <div className="cv-grid">
      <div className="cv-about">
        <Summary id="cv-about" />
        <Feature kind="project" />
      </div>
      <section className="cv-experience" aria-labelledby="cv-experience">
        <h2 id="cv-experience">{sectionLabels.experience}</h2>
        {recentRoles.map(role => <ExperienceCard key={role.id} role={role} />)}
      </section>
      <div className="cv-sidebar">
        <CapabilityPanels />
        <div className="cv-sidebar-rest">
          <section className="cv-downloads" aria-labelledby="cv-downloads">
            <h2 id="cv-downloads">Download CV</h2>
            <DownloadList sidebar />
          </section>
          <SkillsInventory id="cv-skills" />
        </div>
      </div>
      <Feature kind="research" />
      <section className="cv-previous" aria-labelledby="cv-previous">
        <h2 id="cv-previous">{sectionLabels.previous}</h2>
        <div className="cv-previous-roles">
          {previousRoles.map(role => <ExperienceCard key={role.id} role={role} compact />)}
        </div>
      </section>
      <section className="cv-recommendations" aria-labelledby="cv-recommendations">
        <h2 id="cv-recommendations">{sectionLabels.recommendations}</h2>
        <div className="cv-quotes">
          {recommendations.map(recommendation => <RecommendationCard key={recommendation.id} recommendation={recommendation} />)}
        </div>
      </section>
    </div>
    <script defer src="/site/cv.js" />
  </main>
}
