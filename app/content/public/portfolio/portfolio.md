## Overview

I built this website to bring my projects and work experience together in one place. It gives each project its own page with a description, the technologies I used, a repository link, and an architecture diagram.

## Design

The design takes inspiration from the Luxman K-5A cassette deck and vintage hi-fi equipment. Wood textures, brushed-aluminum panels, green displays, and terminal-style lettering carry that idea through the homepage and project pages.

## How it works

I used Next.js, React, and TypeScript to build the site. Shared components display project cards, work experience, technology lists, and articles, while CSS controls the visual design and responsive layout.

Project details live in a small TypeScript catalog, and the longer descriptions are Markdown files. This keeps adding a project straightforward: write the article, add its images, and register it in the catalog. The article renderer supports tables, diagrams, and mathematical notation.

![Website architecture: the project and experience catalogs feed React pages; Markdown articles and local images are rendered on the server, and the GitHub API supplies repository language statistics.]({{image}} "vfd-diagram")

[Open the scalable architecture diagram](/project-assets/portfolio/portfolio-architecture.svg)

The Repository Languages panel fetches language statistics from GitHub and calculates percentages from the reported source bytes. When a declared language has no reported percentage, the panel shows **Used**. Local asset routes serve the diagrams and images alongside the articles.

## Where it started

I started the site in `PROJECTS/portWeb/portfolio/` using the Next.js starter, then built the portfolio layout, content system, and visual style around it. The repository keeps the original starter commit and its unused starter artwork as historical artifacts.

## Updates

### December 30, 2026

Finished this website, this is never done, I plan to always update this thing with all new ideas, possible add music I wanna make soon. I'll also update this place with new projects and ideas and probably will also update the site as a whole if I think of anything.