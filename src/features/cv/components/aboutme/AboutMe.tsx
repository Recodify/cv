import { sectionLabels } from '../../sectionLabels';
import { profile } from "../../data/profile";
import Heading from "../heading/Heading";

export default function AboutMe() {
    return (
        <div className="space-y-4">
            <div><Heading title={sectionLabels.about} isPageTop={true} /></div>
            <div className="space-y-4 text-primary aboutme-section">
                <p>{profile.summary[0]}</p>
                <p>{profile.summary[1]}</p>
                <p> </p>
                <p>{profile.summary[2]}</p>
            </div>
        </div>
    );
}
