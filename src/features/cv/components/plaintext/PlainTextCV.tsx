import React from 'react'
import { CapabilityPanels, Feature, SkillsInventory, Summary } from '../CVContent'
import ExperienceCard from '../experience/ExperienceCard'
import { connection } from '../../data/connections'
import { profile } from '../../data/profile'
import { previousRoles, recentRoles } from '../../data/roles'
import { sectionLabels } from '../../sectionLabels'

export default function PlainTextCV() {
  return <main className="print-ats">
    <header>
      <h1>{profile.name}</h1>
      <p>{profile.title}</p>
      <ul className="ats-contacts">{connection.map(({ text, href, type }) =>
        <li key={type}>{href ? <a href={href}>{text}</a> : text}</li>
      )}</ul>
    </header>
    <Summary />
    <CapabilityPanels />
    <Feature kind="project" print />
    <section>
      <h2>{sectionLabels.experience}</h2>
      {recentRoles.map(role => <ExperienceCard key={role.id} role={role} showDatesLabel />)}
    </section>
    <Feature kind="research" print />
    <SkillsInventory linear />
    <section>
      <h2>{sectionLabels.previous}</h2>
      {previousRoles.map(role => <ExperienceCard key={role.id} role={role} />)}
    </section>
  </main>
}
