import { AppWindow, Box, ChartNoAxesColumn } from 'lucide-react'

export const projects = [
  {
    name: 'Click Play Boom',
    description: 'A single-file ClickHouse workbench.',
    kind: 'Workbench',
    stack: 'ClickHouse',
    icon: AppWindow,
    href: 'https://github.com/Recodify/click-play-boom'
  },
  {
    name: 'Lightspeed',
    description: 'Repeatable ClickHouse schema benchmarks.',
    kind: 'Benchmarks',
    stack: 'ClickHouse',
    icon: ChartNoAxesColumn,
    href: 'https://github.com/Recodify/lightspeed'
  },
  {
    name: 'DeepSeek R1 Local',
    description: 'Run DeepSeek R1 locally with Docker.',
    kind: 'Local setup',
    stack: 'Docker, DeepSeek R1',
    icon: Box,
    href: 'https://github.com/Recodify/deepseek-r1-local-docker'
  }
]
