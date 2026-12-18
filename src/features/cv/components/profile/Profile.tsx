import { profile } from '../../data/profile';
import ConnectionList from './ConnectionList';
import { connection as connections } from '../../data/connections';

export default function Profile() {
  return (
    <div className="space-y-6 profile-section px-2 md:px-0">
      <div className="text-center md:text-left print:text-left">
        <h1 className="me font-bold text-highlight text-3xl md:text-4xl">{profile.name}</h1>
        <h2 className="text-lg md:text-xl text-accent mt-2">
          {profile.title}
        </h2>
      </div>
      <ConnectionList items={connections} className="flex flex-wrap justify-center md:justify-start print:justify-start gap-4 md:gap-0 md:flex-col" />
    </div>
  );
};