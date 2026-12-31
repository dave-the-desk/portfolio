export interface Jobs {
  slug: string;
  company: string;
  companyDescription: string;
  companyWebsite: string;
  companyLinkedIn: string;
  position: string;
  positionDescription: string;
  companyLogo: string;
  skills: string[];
  startDate: Date;
  endDate?: Date;
}

export const jobs: Jobs[] = [
  {
    slug: "wolf-pack-radio",
    company: "Wolf Pack Radio",
    companyDescription:
      "The University of Nevada, Reno’s student-run freeform radio station, supporting student broadcasting and independent, underground, and local music.",
    companyWebsite: "https://wolfpackradio.org/",
    companyLinkedIn: "https://www.linkedin.com/company/wolf-pack-radio/",
    position: "Music Director",
    positionDescription:
      "Troubleshot live broadcast systems, managed music-catalog metadata, documented collection, tagging, upload, and verification workflows for staff handoff, produced interviews, coordinated programming and artist communications, and developed website modernization and event-discovery features using source normalization, classification, deduplication, and REST integration.",
    companyLogo: "/job-assets/wolf-pack-radio/logo.svg",
    skills: [
      "Music Catalog Management",
      "Metadata Management",
      "Technical Troubleshooting",
      "Logic Pro",
      "WordPress",
      "React",
      "REST APIs",
      "Technical Documentation",
    ],
    startDate: new Date(2023, 8, 1),
    endDate: new Date(2026, 11, 1),
  },
  {
    slug: "atlas",
    company: "Atlas",
    companyDescription:
      "A wellness platform connecting clients with specialized personal trainers, nutritionists, and physical therapists.",
    companyWebsite: "https://www.atlaspersonaltrainer.com/",
    companyLinkedIn: "https://www.linkedin.com/company/atlapt/",
    position: "Full Stack Engineering Intern",
    positionDescription:
      "Developed personalized post-workout analytics that summarized statistics, compared previous workouts, and highlighted progress and streaks. Created visual workout recaps and implemented a client-to-trainer video feedback workflow with skeletal pose overlays for exercise-form review.",
    companyLogo: "/job-assets/atlas/logo.svg",
    skills: [
      "TypeScript",
      "Angular",
      "Ionic",
      "Firebase",
      "Node.js",
      "Git",
    ],
    startDate: new Date(2026, 5, 1),
    endDate: new Date(2026, 6, 1),
  },
  {
    slug: "stephen-gould",
    company: "Stephen Gould",
    companyDescription:
      "A global provider of custom packaging, product design, manufacturing, fulfillment, and inventory-management solutions.",
    companyWebsite: "https://www.stephengould.com/",
    companyLinkedIn:
      "https://www.linkedin.com/company/stephen-gould-corporation/",
    position: "Data Intern",
    positionDescription:
      "Built an end-to-end data warehouse for company sales and internal business data within the Microsoft Power BI ecosystem. Used Python to define database schemas and implement ingestion pipelines, organizing the solution around seven databases and independently resolving data-integration challenges.",
    companyLogo: "/job-assets/stephen-gould/logo.svg",
    skills: [
      "Python",
      "Data Modeling",
      "Extract, Transform, Load (ETL)",
      "Data Warehousing",
      "PySpark",
      "Microsoft Fabric",
      "Microsoft Power BI",
    ],
    startDate: new Date(2025, 5, 1),
    endDate: new Date(2025, 9, 1),
  },
];