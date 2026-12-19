import { skills } from '../../data/skills';
import { recentRoles, previousRoles } from '../../data/roles';
import AboutMe from '../aboutme/AboutMe';
import Profile from '../profile/Profile';

import { sectionLabels } from '../../sectionLabels';

export default function PlainTextCV() {
    return (
        <div className="w-full max-w-4xl mx-auto bg-white p-8 space-y-8 theme-plain">
            {/* Header */}
            <div className="space-y-4 text-left">
                <Profile />
            </div>

            {/* About Me */}
            <section className="space-y-4">
                <AboutMe />
            </section>

            {/* Experience */}
            <section className="space-y-6">
                <h2 className="text-xl font-bold underline">{sectionLabels.experience}</h2>
                {recentRoles.map(role => (
                    <article
                        key={role.id}
                        className={[
                            !role.allowPrintSplit && 'print:break-inside-avoid',
                            role.printBreak?.plain && 'print:break-margin',
                            'mb-6'
                        ].filter(Boolean).join(' ')}
                    >
                        <div className="space-y-2">
                            <div>
                                <h3 className="font-semibold">{role.title} | {role.company}</h3>
                                <p className="text-sm">{role.period.start} - {role.period.end}</p>
                            </div>
                            {role.technologies && (
                                <p className="text-sm">Technologies: {role.technologies.join(', ')}</p>
                            )}
                            {role.introduction && (
                                <p>{role.introduction}</p>
                            )}
                            {role.achievements && (
                                <ul className="list-disc ml-4 space-y-1">
                                    {role.achievements.filter(a => !a.hidden).map(achievement => (
                                        <li key={`${role.id}-${achievement.id}`}>{achievement.text.replace(/\{\{|\}\}/g, '')}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </article>
                ))}
            </section>

            {/* Skills Sections */}
            {skills.map(group => (
                <section
                    key={group.category}
                    className={`space-y-2 ${group.subGroups ? '' : 'print:break-inside-avoid'}`}
                >
                    <h2 className="text-lg font-bold underline">{group.title}</h2>
                    {group.subGroups ? (
                        <div className="space-y-2">
                            {group.subGroups.map(subGroup => (
                                <div
                                    key={`${group.category}-${subGroup.title}`}
                                    className="space-y-2 print:break-inside-avoid"
                                >
                                    <h3 className="font-semibold">{subGroup.title}</h3>
                                    <p>{subGroup.skills.map(skill => skill.name).join(', ')}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>{group.skills?.map(skill => skill.name).join(', ')}</p>
                    )}
                </section>
            ))}

            {/* Previous Experience */}
            <section>
                <h2 className="text-xl font-bold py-4 underline">{sectionLabels.previous}</h2>
                <div className="space-y-2">
                    {previousRoles.map(role => (
                        <div key={`previous-${role.id}`}>
                            <h3 className="font-semibold">{role.title} | {role.company}</h3>
                            <p className="text-sm">
                                {role.period.start} - {role.period.end}
                                {role.technologies?.length ? ` · Technologies: ${role.technologies.join(', ')}` : null}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
