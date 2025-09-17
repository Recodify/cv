export function TechnologyBadge({ name }: Readonly<{ name: string; }>) {
    return (
        <span className="tech-badge">
            {name}
        </span>
    );
}
