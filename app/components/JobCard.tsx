import Link from "next/link";
import { VT323 } from "next/font/google";
import ContentImage from "./ContentImage";

const terminalFont = VT323({
  weight: "400",
  subsets: ["latin"],
});

export interface Jobs {
  slug: string;
  company: string;
  position: string;
  positionDescription: string;
  companyLogo: string;
  skills: string[];
}

export default function JobCard({
  job,
}: {
  job: Jobs;
}) {
  return (
    <Link
      href={`/pages/jobs/${job.slug}`}
      className={`project-card-link ${terminalFont.className}`}
    >
      <section>
        <div className="project-display">
          <div className="job-card-header">
            {job.companyLogo && (
              <div className="project-preview job-logo">
                <ContentImage
                  src={job.companyLogo}
                  alt={`${job.company} logo`}
                  sizes="64px"
                />
              </div>
            )}

            <h3 className="card-display-title">
              {job.company}
            </h3>
          </div>

          <div className="card-display-technologies">
            {job.skills.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>

          <p className="card-display-description">
            {job.positionDescription}
          </p>

          <span className="card-display-link">
            Read More →
          </span>
        </div>
      </section>
    </Link>
  );
}
