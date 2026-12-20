import React from 'react'
import type { ExperienceRole } from '../../types/experience'
import AchievementText from './AchievementText'

export default function ExperienceCard({ role, showDatesLabel = false, compact = false }: {
  role: ExperienceRole
  showDatesLabel?: boolean
  compact?: boolean
}) {
  const achievements = role.achievements?.filter(achievement => !achievement.hidden)
  const dates = <span className="cv-meta">{role.period.start} – {role.period.end}</span>
  const hasDetails = showDatesLabel || Boolean(role.industry || role.technologies?.length)

  return <article className="cv-role">
    <header>
      <h3><span>{role.title}</span> <span className="cv-company">
        {role.website
          ? <a href={'https://' + role.website} target="_blank" rel="noopener noreferrer">{role.company}</a>
          : role.company}
      </span></h3>
      {!showDatesLabel && dates}
    </header>
    {!compact && <>
      {hasDetails && <dl className="cv-role-details">
        {showDatesLabel && <><dt>Dates</dt><dd>{dates}</dd></>}
        {role.industry && <><dt>Industry</dt><dd>{role.industry}</dd></>}
        {!!role.technologies?.length && <>
          <dt>Stack</dt>
          <dd><ul aria-label="Technologies">{role.technologies.map(name => <li key={name}>{name}</li>)}</ul></dd>
        </>}
      </dl>}
      {role.introduction && <p>{role.introduction}</p>}
      {!!achievements?.length && <ul className="cv-achievements">
        {achievements.map(({ id, text }) => <li key={id}><AchievementText text={text} /></li>)}
      </ul>}
    </>}
  </article>
}
