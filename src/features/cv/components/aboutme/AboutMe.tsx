import Heading from "../heading/Heading";

export default function AboutMe() {
    return (
        <div className="space-y-4">
            <div><Heading title="ABOUT ME" isPageTop={true} /></div>
            <div className="space-y-4 text-primary aboutme-section text-sm">
                <p>
                    Hands-on software engineer and architect with 20+ years’ experience building and scaling large-scale cloud systems.
                    Deep expertise in TypeScript, C#, Python, AWS, Clickhouse and modern data platforms,
                    with a track record of optimising cloud infrastructure for cost, performance, scale and reliability.
                </p>


                    <ul>
                        <li>Scaled a AWS-native startup from bootstrap to mid 8-figure acquisition. Engineering systems that processed 100M+ IoT datapoints/day while navigating the existential cost–performance balancing act of a short runway.</li>

                        <li>Designed APIs and distrubuted backend services for global platforms handling tens of millions of daily transactions across airline and retail loyalty sectors.</li>

                        <li>Built real-time data exploration tools and analytics pipelines in TypeScript/Go backed by ClickHouse and MySQL/PostgreSQL.</li>
                    </ul>


            </div>
        </div>
    );
}








