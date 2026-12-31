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
const project = projects.find(({ slug }) => slug === 'obsidian-finance-ledger');

async function render(getLanguages) {
  const { default: Languages } = load('app/components/ProjectLanguages.tsx', {}, {
    '../lib/github': { getLanguages },
  });
  return renderToStaticMarkup(await Languages({
    owner: project.repoOwner, repo: project.repo, declaredLanguages: project.languages,
  }));
}

test('ledger declares all implementation languages and uses the existing Used fallback', async () => {
  assert.equal(project.repoOwner, 'dave-the-desk');
  assert.deepEqual(Array.from(project.languages), ['TypeScript', 'JavaScript', 'CSS', 'SQL']);
  const html = await render(github(404).getLanguages);
  for (const language of project.languages) assert.ok(html.includes(`>${language}</span>`));
  assert.equal((html.match(/>Used</g) ?? []).length, 4);
});

test('ledger renders source-byte percentages and only falls back for missing languages', async () => {
  const html = await render(github(200, { TypeScript: 900, JavaScript: 90, CSS: 9, SQL: 1 }).getLanguages);
  for (const percentage of ['90.0%', '9.0%', '0.9%', '0.1%']) assert.ok(html.includes(percentage));
  assert.ok(!html.includes('>Used<'));
  const partial = await render(github(200, { TypeScript: 3, CSS: 1 }).getLanguages);
  assert.ok(partial.includes('75.0%'));
  assert.ok(partial.includes('25.0%'));
  assert.equal((partial.match(/>Used</g) ?? []).length, 2);
});

test('ledger article and accessible SVG resolve through the existing asset route', async () => {
  const base = `app/content/public/${project.slug}/`;
  const article = readFileSync(new URL(`../${base}${project.slug}.md`, import.meta.url), 'utf8');
  assert.ok(article.includes('## Project origin and source'));
  assert.equal(project.repo, 'obsidian-finance-ledger');
  assert.ok(article.includes(project.image));
  const { GET } = load('app/project-assets/[slug]/[file]/route.ts', { process, Response, Uint8Array });
  const response = await GET(null, {
    params: Promise.resolve({ slug: project.slug, file: project.image.split('/').at(-1) }),
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'image/svg+xml');
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  const svg = await response.text();
  assert.match(svg, /role="img" aria-labelledby="title desc"/);
  assert.match(svg, /<title id="title">/);
  assert.match(svg, /<desc id="desc">/);
  assert.ok(!/<script|https?:\/\/(?!www.w3.org)/.test(svg));
});
