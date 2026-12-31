import { SiGithub } from "react-icons/si";
import { FaExternalLinkAlt } from "react-icons/fa";

interface ProjectHeaderProps {
  title: string;
  description: string;
  repo?: string;
  repoOwner?: string;
}

export default function ProjectHeader({
  title,
  description,
  repo,
  repoOwner,
}: ProjectHeaderProps) {
  const githubUrl =
    repo && repoOwner
      ? `https://github.com/${repoOwner}/${repo}`
      : null;

  return (
    <section className="brushed-aluminum instrument-panel">
      <article>

      <h1 className="project-title">{title}</h1>

      <p className="project-description">
        {description}
      </p>

      <div className="job-company-links">
        {githubUrl && (
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="project-github"
          >
            <SiGithub aria-hidden="true" />
            GitHub Repo

            <FaExternalLinkAlt          aria-hidden="true" />
          </a>
        )}
      </div>
      </article>
    </section>
  );
}