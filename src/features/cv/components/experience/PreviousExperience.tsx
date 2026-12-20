import { sectionLabels } from '../../sectionLabels';

import Heading from '../heading/Heading';
import { PreviousExperienceCard } from './PreviousExperienceCard';
import { previousRoles } from '../../data/roles';

export default function PreviousExperience() {
  return (
    <div className="print:break-inside-avoid previous-experience">
      <Heading title={sectionLabels.previous} />
      <div className="space-y-2 print:space-y-0.5">
        {previousRoles.map(role => (
          <PreviousExperienceCard key={role.id} role={role} />
        ))}
      </div>
    </div>
  );
}