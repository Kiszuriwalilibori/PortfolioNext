import { useId } from "react";

import { Timeline, TimelineElement } from "@/components/verticalTimeline";
import { career } from "@/data/career";
import { CareerItem } from "@/types";

import CareerIcons from "./icons";
import PageTitle from "@/components/pageTitle/PageTitle";
import { Company, Duties, Position, Project } from "./page.styles";
import { NotFound } from "@/components/common/NotFound/NotFound";

function Career() {
    if (!career || career.length === 0) {
        return <NotFound message="No employment history found." />;
    }
    const ID = useId();

    return (
        <section className="jobs">
            <div className="leading-image-mobile leading-image-mobile--career" />
            <article className="jobs__content" aria-label="Details of the author's work experience">
                <div className="container">
                    <PageTitle title="Jobs" isWhite />
                    <Timeline>
                        {career.map((job: CareerItem) => {
                            return (
                                <TimelineElement
                                    id={`${ID}-${job.period}`.replace(/\s/g, "")}
                                    key={`${ID}-${job.period}`}
                                    className="vertical-timeline-element--work"
                                    contentStyle={job.contentStyle}
                                    contentArrowStyle={{ borderRight: `7px solid  ${job.contentStyle!.background}` }}
                                    date={job.period}
                                    iconStyle={job.contentStyle}
                                    icon={job.name && CareerIcons[job.name] ? CareerIcons[job.name]() : undefined}
                                >
                                    <Company>{job.name}</Company>

                                    <Position>{job.position}</Position>

                                    {job.subtitle && <Project>{job.subtitle}</Project>}
                                    {job.description.map(item => {
                                        return <Duties key={item}>{item}</Duties>;
                                    })}
                                </TimelineElement>
                            );
                        })}
                    </Timeline>
                </div>
            </article>
        </section>
    );
}

export default Career;
