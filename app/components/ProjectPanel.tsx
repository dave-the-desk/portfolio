import ProjectCard from "./ProjectCard";
import { projects } from "../lib/project";

export default function ProjectsPanel() {
  return (
    <section className="brushed-aluminum instrument-panel projects-panel">

      <h2 className="projects-panel-title">
        My Projects
      </h2>

           <div className="projects-grid jobs-grid">
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
          />
        ))}
      </div>

    </section>
  );
}
