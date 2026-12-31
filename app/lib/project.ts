export interface Project {
  slug: string;
  repo?: string; // GitHub owner/repo; leave empty until linked.
  repoOwner?: string;
  title: string;
  description: string;
  image?: string;
  technologies?: string[];
  languages?: string[];
  demoUrl?: string;
}


//Should be able to add gifs to image fiel, then the gif video will play while cursoir is hovering iover it
export const projects: Project[] = [
  {
    slug: "portfolio",
    repo: "portfolio",
    repoOwner: "dave-the-desk",
    title: "THIS WEBSITE",
    description: "My personal portfolio, built with Next.js and React, with project articles, work experience, and a design inspired by vintage hi-fi equipment.",
    image: "/project-assets/portfolio/portfolio-architecture.svg",
    technologies: ["Next.js", "React", "TypeScript", "CSS", "Markdown"],
    languages: ["TypeScript", "JavaScript", "CSS", "SVG", "Mermaid"]
  },
  {
    slug: "WolfPackRadio-Refresh",
    repo: "WolfPackRadio-Refresh",
    repoOwner: "ASUN-Tech",
    title: "Wolf Pack Radio Refresh",
    description: "A WordPress radio-station theme with a React interface, persistent live audio, editorial content, and server-side event discovery.",
    image: "/project-assets/WolfPackRadio-Refresh/WolfPackRadio-Refresh-architecture.svg",
    technologies: ["WordPress", "React", "Vite", "Radio.co", "Playwright", "Axe"],
    languages: ["TypeScript", "PHP", "CSS", "HTML", "Shell", "YAML"]
  },
  {
    slug: "ai-workout-tracker",
    repo: "ai-workout-tracker",
    repoOwner: "david-rd-iee",
    title: "AI Workout Tracker",
    description: "An Ionic/Angular fitness app with AI-assisted workout logging, Firebase event processing, and pose analysis—the project that led to my ATLAS internship.",
    image: "/project-assets/ai-workout-tracker/ai-workout-tracker-architecture.svg",
    technologies: ["Angular", "Ionic", "Capacitor", "Firebase", "MediaPipe", "SwiftUI"],
    languages: ["TypeScript", "HTML", "SCSS", "JavaScript", "Swift", "Ruby", "Shell", "Objective-C", "YAML"]
  },
  {
    slug: "finicial-data-project",
    repo: "finicial-data-project",
    repoOwner: "dave-the-desk",
    title: "Financial Data Project",
    description: "A financial research pipeline with bounded collection, traceable raw data, PostgreSQL storage, and a read-only query CLI.",
    image: "/project-assets/finicial-data-project/finicial-data-project-architecture.svg",
    technologies: ["Python", "PostgreSQL", "Docker Compose", "SQL"],
    languages: ["Python", "SQL", "PLpgSQL", "Shell", "Dockerfile", "YAML"]
  },
  {
    slug: "obsidian-finance-ledger",
    repo: "obsidian-finance-ledger",
    repoOwner: "dave-the-desk",
    title: "Obsidian Finance Ledger",
    description: "A local-first Obsidian finance plugin with a SQLite ledger, receipt review, weekly budget controls, and an auditable debt payoff plan.",
    image: "/project-assets/obsidian-finance-ledger/obsidian-finance-ledger-architecture.svg",
    technologies: ["TypeScript", "Obsidian", "SQLite", "sql.js", "Tesseract.js"],
    languages: ["TypeScript", "JavaScript", "CSS", "SQL"]
  },
  {
    slug: "git-for-music",
    repo: "git-for-music",
    repoOwner:"dave-the-desk",
    title: "Git for Music",
    description: "A collaborative music editor with Git-like version history and realtime synchronization.",
    image: "/project-assets/git-for-music/git-for-music-architecture.png",
    technologies: ["Next.js", "React", "Prisma", "PostgreSQL", "MinIO"]
  }
];
