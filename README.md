# THIS WEBSITE

My personal portfolio, built with Next.js, React, and TypeScript. It brings together project articles, work experience, technology lists, and repository language statistics in a design inspired by vintage hi-fi equipment.

Public repository: https://github.com/dave-the-desk/portfolio

## Origin and history

This website originated in `PROJECTS/portWeb/portfolio/`, starting with Create Next App. The public repository and local folder are named `portfolio`; the project title on the site is **THIS WEBSITE**. The original Git history is retained. No local directory move is needed because the existing folder already has the selected name.

The [original starter README](docs/history/create-next-app-README.md) is preserved and labeled as a historical artifact. Unused starter SVGs in `public/` and the original scaffold commit are historical artifacts too. Existing project articles and diagrams are retained; dated reports, earlier publication notes, and linked external repositories describe their respective projects and are not fresh validation of those systems.

## Run locally

Use Node.js 20.9 or newer and npm:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. `npm run build` builds the site; `npm start` serves the production build. Publication of the source does not deploy the website.

## Content and architecture

- `app/lib/project.ts`: project catalog, repository links, technologies, and declared languages.
- `app/lib/jobs.ts`: experience catalog.
- `app/content/public/`: Markdown articles and their local assets.
- `app/components/`: shared cards, panels, Markdown renderer, and language display.
- `app/pages/`: homepage, project pages, and experience pages.
- `app/project-assets/` and `app/job-assets/`: validated local image routes.

[Read the website article](app/content/public/portfolio/portfolio.md) or [open its architecture diagram](app/content/public/portfolio/portfolio-architecture.svg).

GitHub's languages endpoint reports source-byte counts. The website calculates percentages from those counts and labels declared languages absent from the response as **Used**. `.gitattributes` includes authored SVG assets and Mermaid diagram sources in GitHub's statistics, alongside TypeScript, JavaScript, and CSS. Markdown articles are prose content, rather than implementation languages.

## Checks

```sh
node --test tests/*.test.mjs
npx tsc --noEmit
npx eslint app/lib/project.ts tests/github-languages.test.mjs tests/obsidian-finance-ledger.test.mjs
```

Local environment files, dependency directories, Next.js output, browser sessions, test reports, caches, private key files, and generated TypeScript data are excluded from version control. Keep credentials outside the source tree. Existing local files are not removed by these exclusions.
