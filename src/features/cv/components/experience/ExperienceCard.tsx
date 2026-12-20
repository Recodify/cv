import type { ExperienceRole } from '@/features/cv/types/experience';
import AchievementText from './AchievementText';
import { TechnologyBadge } from './TechnologyBadge';

export default function ExperienceCard({ role }: Readonly<{ role: ExperienceRole; }>) {
    const containerClasses = [
        role.printBreak?.styled && 'print:break-margin print:break-before-auto',
        role.bumpdown && `print:mt-${role.bumpdown}`
    ].filter(Boolean).join(' ');
    const visibleAchievements = role.achievements?.filter(achievement => !achievement.hidden) ?? [];
    const [firstAchievement, ...remainingAchievements] = visibleAchievements;

    const renderAchievement = (achievement: typeof firstAchievement) => achievement && (
        <li className={achievement.printPageTop ? 'print-page-top' : undefined} key={achievement.id}>
            <AchievementText text={achievement.text} />
        </li>
    );

    return (
        <article className={containerClasses}>
            <div className="print:break-inside-avoid">
                <div className="space-y-2">
                    <div className="flex flex-col md:flex-row print:flex-row md:items-center print:items-center gap-1">
                        <div className="flex-1">
                            <a href={`https://${role.website}`} target="_blank" rel="noopener noreferrer">
                                <h3 className="inline font-medium text-base">{role.title}</h3>
                                <span className="whitespace-nowrap">
                                    <span aria-hidden="true"> | </span>
                                    <span className="text-base font-medium print-company">{role.company}</span>
                                </span>
                            </a>
                        </div>
                        <div className=" font-medium  md:text-sm print:text-sm">{role.period.start} - {role.period.end}</div>
                    </div>
                </div>

                <hr hidden={!role.technologies?.length} className="mt-2 mb-4 border-transparent" />

                <div className="space-y-6">
                    {role.technologies?.length ? <div className="flex flex-wrap gap-2">
                        {role.technologies.map(tech => (
                            <TechnologyBadge key={tech} name={tech} />
                        ))}
                    </div> : null}
                    <p hidden={!role.introduction} className="text-primary">{role.introduction}</p>
                    <ul hidden={!firstAchievement} className="list-disc text-primary ml-10 [&>li]:mb-2 print:[&>li]:mb-1">
                        {renderAchievement(firstAchievement)}
                    </ul>
                </div>
            </div>

            <div>
                <ul hidden={!remainingAchievements.length} className="list-disc text-primary ml-10 [&>li]:mb-2 print:[&>li]:mb-1">
                    {remainingAchievements.map(renderAchievement)}
                </ul>
                <hr className="mt-6" />
            </div>
        </article>
    );
}
