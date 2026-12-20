import React, { type ReactNode } from 'react'
import { CapabilityPanels, Feature, RecommendationCard, SkillsInventory, Summary } from './components/CVContent'
import ExperienceCard from './components/experience/ExperienceCard'
import PlainTextCV from './components/plaintext/PlainTextCV'
import { connection } from './data/connections'
import { cvSite, profile } from './data/profile'
import { recommendations } from './data/recommendations'
import { previousRoles, recentRoles } from './data/roles'
import { sectionLabels } from './sectionLabels'
import type { ExperienceRole } from './types/experience'
import type { Recommendation } from './types/recommendations'

const experiencePages = [
  ['edf-trading-2025'],
  ['maya-tyres-2024', 'speakeasy-2023', 'homelink-2008'],
  ['civica-2017', 'inty-2016', 'collinson-2013']
]

const recommendationPages = [[0, 1, 2, 3], [4, 6, 7]]

function paginate<T extends { id: K }, K extends string | number>(
  entries: readonly T[], pageIds: readonly (readonly K[])[], section: string
): T[][] {
  const byId = new Map(entries.map(entry => [entry.id, entry]))
  const pages = pageIds.map(ids => ids.map(id => {
    const entry = byId.get(id)
    if (!entry) throw new Error(`Invalid ${section} print pagination: unknown or repeated ID ${id}.`)
    byId.delete(id)
    return entry
  }))
  if (byId.size) throw new Error(`Invalid ${section} print pagination: unassigned IDs ${Array.from(byId.keys()).join(', ')}.`)
  return pages
}

function Brand({ logo }: { logo: string }) {
  return <a className="print-brand" href={cvSite}>recodify<span>.co.uk</span><img src={logo} alt="" width="26" /></a>
}

function PrintPage({ page, total, logo, children }: { page: number, total: number, logo: string, children: ReactNode }) {
  return <section className="print-page" data-print-page={page}>
    {page > 1 && <header className="print-running"><span>{profile.name}</span><Brand logo={logo} /></header>}
    <div className="print-body"><div className="print-content">{children}</div></div>
    <footer className="print-footer">
      <span>{page === 1 ? profile.name + ' · CV' : 'CV'}</span>
      {page === 1 && <a href={cvSite}>recodify.co.uk</a>}
      <span>Page {page} of {total}</span>
    </footer>
  </section>
}

function PrintProfile({ logo }: { logo: string }) {
  return <header className="print-hero">
    <div className="print-name"><h1>{profile.name}</h1><Brand logo={logo} /></div>
    <p>{profile.title}</p>
    <ul className="print-contacts">
      {connection.map(({ type, text, href, icon }) => <li key={type}>
        {icon}{href ? <a href={href}>{text}</a> : text}
      </li>)}
    </ul>
  </header>
}

function Roles({ roles }: { roles: ExperienceRole[] }) {
  return <div className="print-roles">{roles.map(role => <ExperienceCard key={role.id} role={role} showDatesLabel />)}</div>
}

function Quotes({ entries, heading = false }: { entries: Recommendation[], heading?: boolean }) {
  return <>
    {heading && <h2 className="print-heading">{sectionLabels.recommendations}</h2>}
    <div className="print-quotes">
      {entries.map(recommendation => <RecommendationCard key={recommendation.id} recommendation={recommendation} />)}
    </div>
  </>
}

export default function PrintCV({ version, logo }: { version: 'styled' | 'styled-no-recommendations' | 'ats', logo: string }) {
  if (version === 'ats') return <PlainTextCV />

  const [firstRoles, secondRoles, thirdRoles] = paginate(recentRoles, experiencePages, 'experience')
  const quotes = version === 'styled' ? paginate(recommendations, recommendationPages, 'recommendation') : []
  const total = 4 + quotes.length
  return <main className="print-styled">
    <PrintPage page={1} total={total} logo={logo}>
      <PrintProfile logo={logo} />
      <div className="print-overview">
        <div><Summary /><Feature kind="project" print /></div>
        <CapabilityPanels />
      </div>
      <h2 className="print-heading">{sectionLabels.experience}</h2>
      <Roles roles={firstRoles} />
    </PrintPage>
    <PrintPage page={2} total={total} logo={logo}>
      <Roles roles={secondRoles} />
    </PrintPage>
    <PrintPage page={3} total={total} logo={logo}>
      <Roles roles={thirdRoles} />
      <Feature kind="research" print />
    </PrintPage>
    <PrintPage page={4} total={total} logo={logo}>
      <SkillsInventory linear />
      <section className="print-previous">
        <h2>{sectionLabels.previous}</h2>
        <div className="print-previous-roles">
          {previousRoles.map(role => <ExperienceCard key={role.id} role={role} compact />)}
        </div>
      </section>
    </PrintPage>
    {quotes.map((entries, index) => <PrintPage key={index} page={5 + index} total={total} logo={logo}>
      <Quotes entries={entries} heading={index === 0} />
    </PrintPage>)}
  </main>
}
