import { DateRangeDisplay } from "./DateRangeDisplay";
import ContentImage from "./ContentImage";

import { FaLinkedin, FaExternalLinkAlt } from "react-icons/fa";

interface JobHeaderProps {
  company: string;
  companyDescription: string;
  companyWebsite: string;
  companyLinkedIn: string;
  companyLogo: string;
  startDate: Date;
  endDate?: Date;
}

export default function JobHeader({
  company,
  companyDescription,
  companyWebsite,
  companyLinkedIn,
  companyLogo,
  startDate,
  endDate,
}: JobHeaderProps) {
  return (
    <section className="brushed-aluminum instrument-panel">
      <article>

      <h1 className="project-title">{company}</h1>

    <h2 className="card-sub-title">{
            <DateRangeDisplay
                startDate={startDate}
                endDate={endDate}
            />
        }
    </h2>

      <p className="project-description">
        {companyDescription}
      </p>

    <div className="job-company-links">
        {companyWebsite && companyLogo && (
            <a
                href={companyWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="company-website-link"
                aria-label="Visit company website"
            >
            <ContentImage
                src={companyLogo}
                alt={`${company} logo`}
                className="company-logo"
            />
            <FaExternalLinkAlt          aria-hidden="true" />
            </a>
        )}

        {companyLinkedIn && (
            <a
                href={companyLinkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="company-linkedin-link"
                aria-label="Visit company LinkedIn"
            >
                <FaLinkedin aria-hidden="true" />
                <span>LinkedIn</span>
                <FaExternalLinkAlt          aria-hidden="true" />
            </a>
        )}
    </div>

      </article>
    </section>
  );
}
