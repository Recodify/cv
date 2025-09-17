import type { ExperienceRole } from '@/features/cv/types/experience';
import { TechnologyBadge } from './TechnologyBadge';

function formatAchievementText(text: string) {
    return text.split(/(\{\{.*?\}\})/).map((part, idx) => {
        if (part.startsWith('{{') && part.endsWith('}}')) {
            const boldText = part.slice(2, -2);
            return <strong key={`${boldText}}`} className="font-semibold">{boldText}</strong>;
        }
        return <span key={`${part}`}>{part}</span>;
    });
}

export default function ExperienceCard({ role }: Readonly<{ role: ExperienceRole; }>) {
    const containerClasses = [
        role.printBreak?.styled && 'print:breakbefore print:break-margin',
        role.bumpdown && `print:mt-${role.bumpdown}`
    ].filter(Boolean).join(' ');

    return (
        <article className={containerClasses}>
            {/* Print-only spacer for natural page breaks */}
            {role.printBreak?.spacer && (
                <div className="hidden print:block print:h-8"></div>
            )}
            <div className="space-y-2">
                <div className="row exp-hd">
                    <div className="hd-left">
                        {role.website ? (
                            <a href={`https://${role.website}`} className="inline-link" rel="noopener noreferrer" target="_blank">
                                <h3>{role.title}</h3>
                                <span className="sep">|</span>
                                <span className="company">{role.company}</span>
                            </a>
                        ) : (
                            <>
                                <h3>{role.title}</h3>
                                <span className="sep">|</span>
                                <span className="company">{role.company}</span>
                            </>
                        )}
                    </div>
                    <div className="hd-right period">
                        {role.period.start} – {role.period.end}
                    </div>
                </div>
            </div>

            <hr hidden={!role.technologies?.length} className="rule" />

            <div hidden={!role.technologies?.length} className="space-y-6">
                <div className="tags">
                    {role.technologies?.map(tech => (
                        <TechnologyBadge key={`${role.id}-${tech}`} name={tech} />
                    ))}
                </div>
                <p hidden={!role.introduction} className="intro">{role.introduction}</p>
                <ul hidden={!role.achievements?.length} className="bulleted">
                    {role.achievements?.filter(a => !a.hidden).map(achievement => (
                        <li key={achievement.id}>
                            {achievement.printSpacer && (
                                <div className="hidden print:block print:h-16"></div>
                            )}
                            {formatAchievementText(achievement.text)}
                        </li>
                    ))}
                </ul>
            </div>
        </article>
    );
}