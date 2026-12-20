import { render, screen } from '@testing-library/react'
import type { ExperienceRole } from '../../types/experience'
import ExperienceCard from './ExperienceCard'

const role: ExperienceRole = {
  id: 'edf-trading-test',
  title: 'ClickHouse Developer / Architect',
  company: 'EDF Trading',
  website: 'www.edftrading.com',
  period: { start: 'Dec 2025', end: 'Aug 2026' },
  technologies: ['ClickHouse', 'OpenTelemetry'],
  introduction: 'Responsible for replacing a large-scale legacy platform.',
  achievements: [
    { id: 'public', text: '{{Improved query performance}} across high-volume workloads.' },
    { id: 'hidden', text: 'Internal benchmark notes.', hidden: true }
  ]
}

test('renders a complete role in reading order and excludes hidden achievements', () => {
  render(<ExperienceCard role={role} showDatesLabel />)

  const company = screen.getByRole('link', { name: 'EDF Trading' })
  expect(company).toHaveAttribute('href', 'https://www.edftrading.com')
  expect(company).toHaveAttribute('target', '_blank')
  expect(company).toHaveAttribute('rel', 'noopener noreferrer')
  expect(screen.queryByText('Internal benchmark notes.')).not.toBeInTheDocument()
  expect(screen.getByText('OpenTelemetry')).toBeInTheDocument()
  expect(screen.getByText(/across high-volume workloads/)).toBeInTheDocument()

  const fields = [
    screen.getByRole('heading', { name: /ClickHouse Developer \/ Architect.*EDF Trading/ }),
    screen.getByText('Dec 2025 – Aug 2026'),
    screen.getByText('ClickHouse'),
    screen.getByText(role.introduction!),
    screen.getByText('Improved query performance')
  ]
  fields.slice(1).forEach((field, i) => {
    expect(fields[i].compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  expect(fields[4].tagName).toBe('STRONG')
})
