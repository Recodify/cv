import { fireEvent, render, screen, within } from '@testing-library/react'
import SiteLayout from './components/layout/SiteLayout'
import Contact from './features/contact/page'
import CurriculumVitae from './features/cv/page'
import Home from './features/home/page'
import Projects from './features/projects/page'

test('the homepage links to each section and shows static blog and research previews', () => {
  render(<SiteLayout path="/"><Home /></SiteLayout>)
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  const main = within(screen.getByRole('main'))
  const rocket = screen.getByRole('link', { name: 'Recodify home', current: 'page' })
  expect(rocket).toHaveAttribute('href', '/')
  expect(rocket).toHaveAttribute('target', '_self')
  expect(nav.getByRole('link', { name: 'Home' })).toHaveTextContent(/00\s*Home/)
  expect(nav.queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument()
  expect(main.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '/contact')
  expect(main.getByText('sam:~$ whoami')).toBeInTheDocument()
  expect(main.getByText('sam:~$ clickhouse-client --host recodify.co.uk --user sam')).toBeInTheDocument()
  const results = within(main.getByRole('group', { name: 'Results 4 rows' }))
  expect(results.getAllByRole('heading', { level: 2 })).toHaveLength(4)
  for (const [name, action] of [
    ['CV', 'Open the CV'], ['Blog', 'Read the blog'],
    ['Projects', 'Browse projects'], ['Research', 'Read the research']
  ]) {
    const href = '/' + name.toLowerCase()
    expect(nav.getByRole('link', { name })).toHaveAttribute('href', href)
    expect(results.getByRole('link', { name: action })).toHaveAttribute('href', href)
  }
  for (const title of [
    'ClickHouse Loom Evaluation — An Update', 'ClickHouse Loom Evaluation', 'The Day OpenAI Threw it All Away',
    'How we work together.', 'How we engineer the environment in which we work together.', 'How we think together.'
  ]) {
    expect(main.getByText(title)).toBeInTheDocument()
  }
})

test('contact offers the same destinations as the footer without adding a navigation item', () => {
  render(<SiteLayout path="/contact"><Contact /></SiteLayout>)
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  expect(nav.getAllByRole('link')).toHaveLength(5)
  expect(nav.queryByRole('link', { current: 'page' })).not.toBeInTheDocument()
  const cards = within(screen.getByRole('group', { name: 'Results 3 rows' }))
  const footer = within(screen.getByRole('contentinfo'))
  for (const [name, url] of [
    ['GitHub', 'https://github.com/recodify'],
    ['LinkedIn', 'https://linkedin.com/in/samshiles']
  ]) {
    expect(cards.getByText(url)).toBeVisible()
    const link = cards.getByRole('link', { name: 'Open ' + name })
    expect(link).toHaveAttribute('href', url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(footer.getByRole('link', { name })).toHaveAttribute('href', url)
  }
  expect(cards.getByText('sam@recodify.co.uk')).toBeVisible()
  expect(cards.getByRole('link', { name: 'Send email' })).toHaveAttribute('href', 'mailto:sam@recodify.co.uk')
  expect(footer.getByRole('link', { name: 'sam@recodify.co.uk' })).toHaveAttribute('href', 'mailto:sam@recodify.co.uk')
})

test('copy address reports success and explains how to copy manually if clipboard access fails', async () => {
  render(<Contact />)
  const writeText = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Denied'))
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  try {
    jest.isolateModules(() => require('../public/site/contact.js'))
    const copy = screen.getByRole('button', { name: /Copy address/ })
    const status = within(screen.getByRole('status'))
    fireEvent.click(copy)
    expect(await status.findByText('Email address copied.')).toBeVisible()
    expect(writeText).toHaveBeenCalledWith('sam@recodify.co.uk')
    fireEvent.click(copy)
    expect(await status.findByText(/copy it manually/)).toBeVisible()
  } finally {
    if (original) Object.defineProperty(navigator, 'clipboard', original)
    else Reflect.deleteProperty(navigator, 'clipboard')
  }
})

test('the projects listing shows the query and three repository cards', () => {
  render(<Projects />)
  expect(screen.getByText('sam:~$ cd projects')).toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Query' })).getByText(/recodify\.projects/)).toBeInTheDocument()
  const results = within(screen.getByRole('group', { name: 'Results 3 rows' }))
  expect(results.getAllByRole('article')).toHaveLength(3)
  expect(results.getByText('Docker, DeepSeek R1')).toBeInTheDocument()
  for (const link of results.getAllByRole('link', { name: /^View on GitHub: / })) {
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

test.each(['/', '/projects'])('%s marks its current link and features the same three repositories', path => {
  render(<SiteLayout path={path}>{path === '/' ? <Home /> : <Projects />}</SiteLayout>)
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  expect(nav.getByRole('link', { current: 'page' })).toHaveAttribute('href', path)
  const links = within(screen.getByRole('main')).getAllByRole('link')
  expect(links.map(link => link.getAttribute('href')).filter(href => href?.startsWith('https://github.com/'))).toEqual([
    'https://github.com/Recodify/click-play-boom',
    'https://github.com/Recodify/lightspeed',
    'https://github.com/Recodify/deepseek-r1-local-docker'
  ])
})

test('the CV shares primary navigation and links directly to each PDF', () => {
  render(<SiteLayout path="/cv"><CurriculumVitae /></SiteLayout>)
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  expect(nav.getByRole('link', { name: 'CV', current: 'page' })).toHaveAttribute('href', '/cv')
  expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  const main = within(screen.getByRole('main'))
  expect(main.getByRole('heading', { name: 'Sam Shiles', level: 1 })).toBeInTheDocument()
  expect(main.getByRole('heading', { name: 'About me', level: 2 })).toBeInTheDocument()
  const previous = within(main.getByRole('region', { name: 'Previous experience' }))
  expect(previous.getAllByRole('article')).toHaveLength(6)
  expect(main.getByRole('link', { name: 'Stack Overflow' })).toHaveAttribute('href', 'https://stackoverflow.com/users/sam-shiles')
  expect(main.getByRole('link', { name: 'Stack Overflow' })).toHaveAttribute('rel', 'noopener noreferrer')
  const sectionNav = within(main.getByRole('navigation', { name: 'On this page' }))
  expect(sectionNav.getByRole('link', { name: 'About', current: 'location' })).toHaveAttribute('href', '#cv-about')
  const experience = within(main.getByRole('region', { name: 'Experience' }))
  const role = within(experience.getAllByRole('article')[0])
  const fields = [
    role.getByRole('heading', { name: /ClickHouse Architect \/ Developer.*EDF Trading/ }),
    role.getByText('Dec 2025 – Aug 2026'),
    role.getByRole('list', { name: 'Technologies' }),
    role.getByText(/^Contract engagement, hands-on developer/),
    role.getByText('Designed and implemented end-to-end replacement')
  ]
  fields.slice(1).forEach((field, i) => {
    expect(fields[i].compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  expect(fields[4].tagName).toBe('STRONG')
  expect(role.getByText('Energy Trading')).toBeInTheDocument()
  expect(within(fields[2]).getByText('MSSQL')).toBeInTheDocument()
  expect(within(fields[2]).getByText('OpenTelemetry')).toBeInTheDocument()
  expect(within(fields[2]).getByText('Parquet')).toBeInTheDocument()
  expect(main.getByRole('link', { name: 'Download CV With recommendations' })).toHaveAttribute(
    'href', '/cv/downloads/sam-shiles_cv_full.pdf'
  )
  for (const [label, file] of [
    ['With recommendations PDF', 'sam-shiles_cv_full.pdf'],
    ['Without recommendations PDF', 'sam-shiles_cv.pdf'],
    ['ATS-friendly PDF', 'sam-shiles_cv_ats.pdf']
  ]) {
    const link = main.getByRole('link', { name: label })
    expect(link).toHaveAttribute('href', '/cv/downloads/' + file)
    expect(link).toHaveAttribute('download', file)
  }
})
