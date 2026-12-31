import { jobs } from "@/app/lib/jobs";
import { notFound } from "next/navigation";

import Article from "@/app/components/Article";
import JobHeader from "@/app/components/JobHeader";
import PositionDisplay from "@/app/components/PositionDisplay";

export const instant = false;

export function generateStaticParams() {
  return jobs.map((job) => ({
    slug: job.slug
  }));
}

export default async function JobPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const job = jobs.find(
    (job) => job.slug === slug
  );

  if (!job) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-8">
        <JobHeader
            company={job.company}
            companyDescription={job.companyDescription}
            companyWebsite={job.companyWebsite}
            companyLinkedIn={job.companyLinkedIn}
            companyLogo={job.companyLogo}
            startDate={job.startDate}
            endDate={job.endDate}
        />

        <div className="mt-8">
            <PositionDisplay
                position={job.position}
                positionDescription={job.positionDescription}
                skills={job.skills}
            />
        </div>


        <div className="mt-8">
            <Article
                slug={job.slug}
                image={job.companyLogo}
            />
        </div>
    </main>
  );
}
