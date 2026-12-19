import { render, screen } from '@testing-library/react';
import type { ExperienceRole } from '@/features/cv/types/experience';
import ExperienceCard from './ExperienceCard';

const role: ExperienceRole = {
    id: 'edf-trading-test',
    title: 'ClickHouse Developer / Architect',
    company: 'EDF Trading',
    website: 'www.edftrading.com',
    period: {
        start: 'Dec 2025',
        end: 'Aug 2026'
    },
    technologies: ['ClickHouse', 'OpenTelemetry'],
    introduction: 'Responsible for replacing a large-scale legacy platform.',
    achievements: [
        {
            id: 'edf-trading-test-1',
            printPageTop: true,
            text: '{{Improved query performance}} across high-volume workloads.'
        }
    ]
};

test('renders a complete role with its link, technologies and achievements', () => {
    render(<ExperienceCard role={role} />);

    expect(screen.getByText('EDF Trading').closest('a')).toHaveAttribute(
        'href',
        'https://www.edftrading.com'
    );
    expect(screen.getByText('EDF Trading').closest('a')).toHaveTextContent(
        'ClickHouse Developer / Architect | EDF Trading'
    );
    expect(screen.getByText('ClickHouse')).toBeInTheDocument();
    expect(screen.getByText('OpenTelemetry')).toBeInTheDocument();
    expect(screen.getByText(role.introduction!)).toBeInTheDocument();
    expect(screen.getByText('Improved query performance')).toBeInTheDocument();
    expect(screen.getByText('Improved query performance').closest('li')).toHaveClass('print-page-top');
    expect(screen.getByText(/across high-volume workloads/)).toBeInTheDocument();

    const fields = [
        screen.getByRole('heading', { name: role.title }),
        screen.getByText('Dec 2025 - Aug 2026'),
        screen.getByText('ClickHouse'),
        screen.getByText(role.introduction!),
        screen.getByText('Improved query performance')
    ];
    fields.slice(1).forEach((field, i) => {
        expect(fields[i].compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    expect(fields[4].tagName).toBe('STRONG');
});
