import Link from "next/link";
import { VT323 } from "next/font/google";
import ContentImage from "./ContentImage";
import { getProjectUpdates } from "../lib/projectUpdates";

const terminalFont = VT323({
  weight: "400",
  subsets: ["latin"],
});

interface Project {
  slug: string;
  title: string;
  description: string;
  image?: string;
  technologies?: string[];
}

export default function ProjectCard({
  project,
}: {
  project: Project;
}) {
  const { lastUpdated, inactive } = getProjectUpdates(project.slug);

  return (
    <Link
      href={`/pages/projects/${project.slug}`}
      className={`project-card-link ${terminalFont.className}`}
    >
      <section>
        <div className="project-display">
          {project.image && (
            <div className="project-preview">
              <ContentImage
                src={project.image}
                alt={`${project.title} preview`}
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 576px"
              />
            </div>
          )}

          <h3 className="card-display-title">
            {project.title}
          </h3>

          <p className="card-display-description">
            {project.description}
          </p>

          <p>
            Last Updated {lastUpdated}
          </p>
          
          {inactive && (
            <p className="card-display-technologies">
              <span>This project is not active.</span>
            </p>
          )}
          <div className="card-display-technologies">
            {project.technologies?.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>

          <span className="card-display-link">
            View Project →
          </span>
        </div>
      </section>
    </Link>
  );
}
