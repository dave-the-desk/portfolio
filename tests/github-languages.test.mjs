import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);

function load(file, globals = {}, dependencies = {}) {
  const exports = {};
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  vm.runInNewContext(outputText, {
    exports,
    require: (name) => dependencies[name] ?? require(name),
    ...globals,
  });
  return exports;
}

function github(status, data = {}) {
  return load('app/lib/github.ts', {
    fetch: async () => ({ status, ok: status === 200, json: async () => data }),
  });
}

const { projects } = load('app/lib/project.ts');
const project = projects.find(({ slug }) => slug === 'WolfPackRadio-Refresh');

async function render(getLanguages, selectedProject = project) {
  const { default: Languages } = load('app/components/ProjectLanguages.tsx', {}, {
    '../lib/github': { getLanguages },
  });
  return renderToStaticMarkup(await Languages({
    owner: selectedProject.repoOwner, repo: selectedProject.repo, declaredLanguages: selectedProject.languages,
  }));
}

test('private repository 404 renders every declared language as Used', async () => {
  const html = await render(github(404).getLanguages);
  for (const language of project.languages) assert.ok(html.includes(`>${language}</span>`));
  assert.equal((html.match(/>Used</g) ?? []).length, project.languages.length);
  assert.ok(!html.includes('NaN'));
});

test('reported languages retain accurate percentages and missing languages use Used', async () => {
  const api = github(200, { TypeScript: 75, PHP: 25 });
  const languages = await api.getLanguages('owner', 'repo');
  assert.equal(languages[0].percentage, 75);
  assert.equal(languages[1].percentage, 25);
  const html = await render(api.getLanguages);
  assert.ok(html.includes('75.0%'));
  assert.ok(html.includes('25.0%'));
  assert.equal((html.match(/>Used</g) ?? []).length, project.languages.length - 2);
});

test('other GitHub failures remain visible rather than being presented as no statistics', async () => {
  await assert.rejects(github(500).getLanguages('owner', 'repo'), /Failed to fetch/);
});

test('project article and architecture asset match the existing content route', () => {
  assert.equal(project.repoOwner, 'ASUN-Tech');
  const base = `app/content/public/${project.slug}/`;
  const article = readFileSync(new URL(`../${base}${project.slug}.md`, import.meta.url), 'utf8');
  const filename = project.image.split('/').at(-1);
  const svg = readFileSync(new URL(`../${base}${filename}`, import.meta.url), 'utf8');
  assert.ok(article.includes(project.image));
  assert.ok(article.includes('https://github.com/ASUN-Tech/WolfPackRadio-Refresh'));
  assert.ok(article.includes('**Repository access:** This is not a public repo'));
  assert.match(svg, /role="img" aria-labelledby="title desc"/);
  assert.match(svg, /<title id="title">/);
  assert.match(svg, /<desc id="desc">/);
});


test('architecture route serves accessible SVG with security headers', async () => {
  const { GET } = load('app/project-assets/[slug]/[file]/route.ts', {
    process, Response, Uint8Array,
  });
  const response = await GET(null, {
    params: Promise.resolve({ slug: project.slug, file: project.image.split('/').at(-1) }),
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'image/svg+xml');
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(await response.text(), /<title id="title">Wolf Pack Radio Refresh/);
});


test('THIS WEBSITE links its article and accessible architecture and renders every language', async () => {
  const website = projects.find(({ slug }) => slug === 'portfolio');
  assert.equal(website.title, 'THIS WEBSITE');
  assert.equal(website.repoOwner, 'dave-the-desk');
  assert.equal(website.repo, 'portfolio');
  assert.deepEqual(Array.from(website.languages), ['TypeScript', 'JavaScript', 'CSS', 'SVG', 'Mermaid']);
  const fallback = await render(github(404).getLanguages, website);
  assert.equal((fallback.match(/>Used</g) ?? []).length, website.languages.length);
  const reported = await render(github(200, { TypeScript: 3, CSS: 1 }).getLanguages, website);
  assert.ok(reported.includes('75.0%'));
  assert.ok(reported.includes('25.0%'));
  assert.equal((reported.match(/>Used</g) ?? []).length, 3);
  for (const language of website.languages) assert.ok(reported.includes(`>${language}</span>`));
  const article = readFileSync(new URL('../app/content/public/portfolio/portfolio.md', import.meta.url), 'utf8');
  assert.ok(article.includes('PROJECTS/portWeb/portfolio/'));
  assert.ok(article.includes(website.image));
  assert.ok(!article.includes('## Technical references'));
  const { GET } = load('app/project-assets/[slug]/[file]/route.ts', { process, Response, Uint8Array });
  const response = await GET(null, {
    params: Promise.resolve({ slug: website.slug, file: website.image.split('/').at(-1) }),
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'image/svg+xml');
  const svg = await response.text();
  assert.match(svg, /role="img" aria-labelledby="title desc"/);
  assert.match(svg, /<title id="title">THIS WEBSITE architecture/);
  assert.match(svg, /<desc id="desc">/);
  assert.ok(!svg.includes('<script'));
});
