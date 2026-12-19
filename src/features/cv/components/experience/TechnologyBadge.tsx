export function TechnologyBadge({ name }: Readonly<{ name: string; }>) {
    return (
        <span className="print-technology inline-block text-xs rounded">
            {name}
        </span>
    );
}
