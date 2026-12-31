import ProjectCard from "./ProjectCard";
import { projects } from "../lib/project";
import { getProjectUpdates } from "../lib/projectUpdates";

export default function ProjectsPanel() {
  const orderedProjects = projects
    .map((project) => ({ project, inactive: getProjectUpdates(project.slug).inactive }))
    .sort((a, b) => Number(a.inactive) - Number(b.inactive));

  return (
    <section className="brushed-aluminum instrument-panel projects-panel">

      <h2 className="projects-panel-title">
        My Projects
      </h2>

           <div className="projects-grid jobs-grid">
        {orderedProjects.map(({ project }) => (
          <ProjectCard
            key={project.slug}
            project={project}
          />
        ))}
      </div>

    </section>
  );
}
