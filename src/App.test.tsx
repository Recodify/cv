import { render, screen, within } from '@testing-library/react'
import SiteLayout from './components/layout/SiteLayout'
import CurriculumVitae from './features/cv/page'
import Home from './features/home/page'
import Projects from './features/projects/page'

test('the homepage links to each section and shows static blog and research previews', () => {
  render(<SiteLayout path="/"><Home /></SiteLayout>)
  const nav = within(screen.getByRole('navigation', { name: 'Primary' }))
  const main = within(screen.getByRole('main'))
  expect(nav.getByRole('link', { name: 'Home' })).toHaveTextContent(/00\s*Home/)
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

test('the projects listing uses the projects directory prompt', () => {
  render(<Projects />)
  expect(screen.getByText('sam:~$ cd projects')).toBeInTheDocument()
  expect(screen.getByText('sam:projects$ ls -la')).toBeInTheDocument()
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

test('the CV retains its standalone layout', () => {
  render(<CurriculumVitae />)
  expect(screen.getByText('Download me!')).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument()
})
