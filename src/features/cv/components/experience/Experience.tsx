import { recentRoles } from '../../data/roles';
import Heading from '../heading/Heading';
import ExperienceCard from './ExperienceCard';

export default function Experience() {
  return (
    <div className="">
      <Heading title="EXPERIENCE" />
      <div className="space-y-12 sm:space-y-8 md:space-y-10 print:space-y-10">
        {recentRoles.map(role => (
          <ExperienceCard key={role.id} role={role} />
        ))}
      </div>
    </div>
  );
}