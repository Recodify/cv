export const skills = [
  {
    title: 'Technology',
    rows: [
      { title: 'Code', items: ['TypeScript', 'JavaScript', 'C# / .NET', 'Python', 'Go', 'SQL', 'Bash', 'PowerShell'] },
      { title: 'Database', items: ['ClickHouse', 'PostgreSQL', 'MySQL', 'SQL Server', 'Elasticsearch'] },
      { title: 'AI & Agents', items: ['Codex', 'Claude Code', 'Agentic Workflows', 'Agent Orchestration', 'Context Engineering', 'Agent Memory', 'LLM Tooling'] },
      { title: 'Data & Observability', items: ['Parquet', 'OpenTelemetry', 'Prometheus', 'Performance'] },
      { title: 'Cloud & DevOps', items: ['AWS', 'Azure', 'CI + CD', 'Docker', 'Serverless', 'Terraform', 'CloudFormation'] },
      { title: 'Frontend', items: ['HTML', 'CSS', 'Angular', 'React'] },
      { title: 'Operating Systems', items: ['Linux', 'Windows'] },
      { title: 'Messaging', items: ['Kafka', 'Redpanda', 'RabbitMQ', 'MQTT'] }
    ]
  },
  {
    title: 'Business',
    rows: [
      { title: 'Industry', items: ['Energy Trading', 'Insurance', 'Public Sector', 'Proptech', 'IoT', 'Marketing', 'Loyalty', 'SaaS', 'Automotive', 'Developer Tools'] },
      { title: 'Leadership', items: ['Building Teams', 'Agile / Scrum', 'Remote Teams', 'Mentoring', 'Process Design', 'Board Collaboration'] },
      { title: 'Commercial', items: ['Start-ups', 'Scale-ups', 'Investment', 'Due Diligence', 'Compliance', 'Lean', 'Pre-sales', 'Sales', 'Acquisitions', 'Cost Control'] }
    ]
  }
] as const

export const capabilityGroups = [
  { title: 'Key capabilities', items: ['Software Architecture', 'Technical Leadership', 'Full-stack Development', 'Cloud Infrastructure', 'Start-ups & Scale-ups'] },
  { title: 'Specialisms', items: ['High-performance Data Platforms', 'Large-scale Time-series Data', 'ClickHouse', 'AI-assisted Engineering'] }
] as const
