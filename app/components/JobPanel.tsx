import JobCard from "./JobCard";
import { jobs } from "../lib/jobs";

export default function JobPanel() {
  return (
    <section className="brushed-aluminum instrument-panel projects-panel">

      <h2 className="projects-panel-title">
        My Experience
      </h2>

      <div className="projects-grid jobs-grid">
        {jobs.map((job) => (
          <JobCard
            key={job.slug}
            job={job}
          />
        ))}
      </div>

    </section>
  );
}
