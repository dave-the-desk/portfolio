import { projects } from "@/app/lib/project";
import { notFound } from "next/navigation";


import ProjectLanguages from "@/app/components/ProjectLanguages";
import TechStack from "@/app/components/TechStack";
import ProjectHeader from "@/app/components/ProjectHeader";
import Article from "@/app/components/Article";

export const instant = false;

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug
  }));
}

export default async function ProjectPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const project = projects.find(
    (project) => project.slug === slug
  );

  if (!project) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
      
      <ProjectHeader
        title={project.title}
        description={project.description}
        repo={project.repo}
        repoOwner={project.repoOwner}
      />

    
      <div
        className={`mt-8 grid gap-6 grid-cols-1 ${
          project.repoOwner && project.repo
            ? "lg:grid-cols-[2fr_3fr]"
            : ""
        }`}
      >
        {project.repoOwner && project.repo && (
          <ProjectLanguages
            owner={project.repoOwner}
            repo={project.repo}
            declaredLanguages={project.languages}
          />
        )}

        <TechStack technologies={project.technologies ?? []} />
      </div>

      <div className="mt-8">
        <Article
          slug={project.slug}
          image={project.image}
        />
      </div>
    </main>
  );
}
