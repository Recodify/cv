import React from 'react'
import { Download } from 'lucide-react'
import AchievementText from './components/experience/AchievementText'
import { recommendationImages } from './assets/assets'
import { connection } from './data/connections'
import { downloads, downloadPath } from './data/downloads'
import { profile } from './data/profile'
import { recommendations } from './data/recommendations'
import { previousRoles, recentRoles } from './data/roles'
import { skills } from './data/skills'
import { sectionLabels } from './sectionLabels'
import type { ExperienceRole } from './types/experience'
import type { Skill } from './types/skills'

const contactLabels: Partial<Record<(typeof connection)[number]['type'], string>> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  stackoverflow: 'Stack Overflow'
}

function Role({ role }: { role: ExperienceRole }) {
  const achievements = role.achievements?.filter(achievement => !achievement.hidden)
  return <article className="cv-role">
    <header>
      <h3>{role.title} <span className="cv-company">
        <span className="cv-company-separator" aria-hidden="true">| </span>
        {role.website ? <a href={'https://' + role.website}>{role.company}</a> : role.company}
      </span></h3>
      <p className="cv-meta">{role.period.start} – {role.period.end}</p>
    </header>
    {role.technologies?.length ? <ul className="cv-tags" aria-label="Technologies">
      {role.technologies.map(name => <li key={name}>{name}</li>)}
    </ul> : null}
    {role.introduction && <p>{role.introduction}</p>}
    {achievements && achievements.length > 0 && <ul className="cv-achievements">
      {achievements.map(({ id, text }) => <li key={id}><AchievementText text={text} /></li>)}
    </ul>}
  </article>
}

function SkillList({ items }: { items: Skill[] }) {
  return <ul className="cv-tags">{items.map(({ name }) => <li key={name}>{name}</li>)}</ul>
}

export default function CurriculumVitae() {
  return <main className="cv-page">
    <header className="intro">
      <h1>{profile.name}</h1>
      <p className="cv-title">{profile.title}</p>
      <ul className="cv-contacts">
        {connection.map(({ type, text, href }) => <li key={type}>{href ? <a href={href}>{contactLabels[type] ?? text}</a> : text}</li>)}
      </ul>
    </header>

    <section className="panel cv-downloads" aria-labelledby="cv-downloads">
      <h2 id="cv-downloads">Download CV</h2>
      <ul>
        {downloads.map(({ file, label }) => <li key={file}>
          <a className="button secondary" href={downloadPath + file} download={file}>
            <Download size={18} aria-hidden="true" /><span>{label}</span> <span className="cv-format">PDF</span>
          </a>
        </li>)}
      </ul>
    </section>

    <div className="cv-columns">
      <div className="cv-content">
        <section className="cv-summary" aria-labelledby="cv-about">
          <h2 id="cv-about">{sectionLabels.about}</h2>
          {profile.summary.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>
        <section aria-labelledby="cv-experience">
          <h2 id="cv-experience">{sectionLabels.experience}</h2>
          {recentRoles.map(role => <Role key={role.id} role={role} />)}
        </section>
        <section aria-labelledby="cv-previous">
          <h2 id="cv-previous">{sectionLabels.previous}</h2>
          {previousRoles.map(role => <Role key={role.id} role={role} />)}
        </section>
      </div>
      <aside className="cv-skills" aria-labelledby="cv-skills">
        <h2 id="cv-skills">{sectionLabels.skills}</h2>
        {skills.map(group => <section className="panel cv-skill-group" key={group.category}>
          <h3>{group.title}</h3>
          {group.skills && <SkillList items={group.skills} />}
          {group.subGroups?.map(subgroup => <div key={subgroup.title}>
            <h4>{subgroup.title}</h4>
            <SkillList items={subgroup.skills} />
          </div>)}
        </section>)}
      </aside>
    </div>

    <section className="cv-recommendations" aria-labelledby="cv-recommendations">
      <h2 id="cv-recommendations">{sectionLabels.recommendations}</h2>
      <div className="cv-quotes">
        {recommendations.map(rec => <figure className="panel" key={rec.id}>
          <figcaption>
            <img src={recommendationImages[rec.image]} alt="" width="48" height="48" loading="lazy" />
            <div><strong>{rec.author}</strong><p>{rec.position}</p>
              <p className="cv-meta">{rec.date} · {rec.relationship}</p></div>
          </figcaption>
          <blockquote>{rec.content}</blockquote>
        </figure>)}
      </div>
    </section>
  </main>
}
