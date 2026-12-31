import Bio from "@/app/components/Bio";
import ProjectsPanel from "@/app/components/ProjectPanel";
import DesignInspiration from "@/app/components/DesignInspiration";
import JobPanel from "@/app/components/JobPanel";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 p-8">
      <Bio />

      <ProjectsPanel/>

      <JobPanel/>

      <DesignInspiration />
    </main>
  );
}
