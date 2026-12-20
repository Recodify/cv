import { TechnologyBadge } from './TechnologyBadge';
import type { ExperienceRole } from '@/features/cv/types/experience';

export function PreviousExperienceCard({ role }: Readonly<{ role: ExperienceRole; }>) {
    return (
        <div className="print-previous-role print:break-inside-avoid ml-2">
            <div className="flex flex-col md:flex-row print:flex-row md:items-center print:items-center gap-1">
                <div className="flex-1">
                    {role.website ? (
                        <a href={`https://${role.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2">
                            <h3 className=" text-slate-800 text-base">{role.title}</h3>
                            <span>|</span>
                            <span className="print-company">{role.company}</span>
                        </a>
                    ) : (
                    <div className="inline-flex items-center gap-2">
                            <h3 className=" text-slate-800 text-base">{role.title}</h3>
                            <span>|</span>
                            <span className="print-company">{role.company}</span>
                        </div>
                    )}
                </div>
                <div className="text-slate-600 text-sm md:text-base print:text-sm ">
                    {role.period.start} - {role.period.end}
                </div>
            </div>
            {role.technologies?.length ? <div className="print-previous-technologies flex flex-wrap gap-2">
                {role.technologies.map(name => <TechnologyBadge key={name} name={name} />)}
            </div> : null}
        </div>
    );
}
