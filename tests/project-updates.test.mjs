import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const require = createRequire(import.meta.url);

function load(file, dependencies = {}) {
  const exports = {};
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  vm.runInNewContext(outputText, {
    exports, process,
    require: (name) => dependencies[name] ?? require(name),
  });
  return exports;
}

const updates = load('app/lib/projectUpdates.ts');
const { parseProjectUpdates, getProjectUpdates } = updates;

test('missing, empty, and undated Updates use November 2026', () => {
  for (const article of ['', '### December 30, 2026', '## Updates', '## Updates\n### Notes']) {
    const result = parseProjectUpdates(article);
    assert.equal(result.lastUpdated, 'November 2026');
    assert.equal(result.inactive, false);
  }
});

test('last dated heading in Updates wins in document order, bounded by sections', () => {
  const result = parseProjectUpdates(`### December 31, 2026
## Updates
### December 30, 2026
### December 1, 2026
### Notes
#### December 29, 2026
## Other
### December 28, 2026`);
  assert.equal(result.lastUpdated, 'December 1, 2026');
  assert.equal(parseProjectUpdates('## Updates\n# Other\n### December 30, 2026').lastUpdated, 'November 2026');
});

test('inactive marker works anywhere and does not replace the date', () => {
  for (const article of ['### NoProgressForNow', '## Updates\n### NoProgressForNow']) {
    assert.equal(parseProjectUpdates(article).inactive, true);
    assert.equal(parseProjectUpdates(article).lastUpdated, 'November 2026');
  }
  const result = parseProjectUpdates('## Updates\r\n### December 30, 2026\r\n## Other\r\n### NoProgressForNow');
  assert.equal(result.lastUpdated, 'December 30, 2026');
  assert.equal(result.inactive, true);
});

test('fenced examples cannot supply headings or inactive markers', () => {
  const result = parseProjectUpdates(`\`\`\`md
## Updates
### NoProgressForNow
\`\`\`
## Updates
### December 1, 2026
~~~~md
### December 30, 2026
### NoProgressForNow
~~~
### December 31, 2026
~~~~`);
  assert.equal(result.lastUpdated, 'December 1, 2026');
  assert.equal(result.inactive, false);
});

test('missing articles fall back, invalid paths and other read errors remain visible', () => {
  const reader = (code) => load('app/lib/projectUpdates.ts', {
    'node:fs': { readFileSync: () => { throw Object.assign(new Error(code), { code }); } },
  });
  assert.equal(reader('ENOENT').getProjectUpdates('missing').lastUpdated, 'November 2026');
  assert.throws(() => reader('EACCES').getProjectUpdates('private'), /EACCES/);
  assert.throws(() => getProjectUpdates('../outside'), /Invalid article path/);
});

test('Wolf Pack Radio reads its real update date', async () => {
  assert.equal((await getProjectUpdates('WolfPackRadio-Refresh')).lastUpdated, 'December 30, 2026');
});

test('cards render date and inactive message on separate lines', async () => {
  const { default: ProjectCard } = load('app/components/ProjectCard.tsx', {
    'next/font/google': { VT323: () => ({ className: 'terminal' }) },
    './ContentImage': { default: () => null },
    '../lib/projectUpdates': updates,
  });
  const project = { slug: 'example', title: 'Example', description: 'Description' };
  for (const markdown of ['### NoProgressForNow', '## Updates\n### December 30, 2026\n### NoProgressForNow', '']) {
    updates.getProjectUpdates = () => parseProjectUpdates(markdown);
    const html = renderToStaticMarkup(await ProjectCard({ project }));
    const { lastUpdated, inactive } = parseProjectUpdates(markdown);
    assert.ok(html.includes(`Last Updated ${lastUpdated}`));
    assert.equal(html.includes('<br/>This project is not active.'), inactive);
  }
});

test('Wolf Pack Radio hides the control heading in its article and shows inactive on its card', async () => {
  const { default: Article } = load('app/components/Article.tsx', {
    'react-markdown': ReactMarkdown,
    'remark-gfm': remarkGfm,
    'remark-math': remarkMath,
    'rehype-katex': rehypeKatex,
    'katex/dist/katex.min.css': {},
    './ContentImage': () => null,
  });
  const article = renderToStaticMarkup(await Article({ slug: 'WolfPackRadio-Refresh' }));
  assert.ok(!article.includes('NoProgressForNow'));
  assert.ok(article.includes('<h3>December 30, 2026</h3>'));
  const { default: ProjectCard } = load('app/components/ProjectCard.tsx', {
    'next/font/google': { VT323: () => ({ className: 'terminal' }) },
    './ContentImage': { default: () => null },
    '../lib/projectUpdates': { getProjectUpdates },
  });
  const card = renderToStaticMarkup(ProjectCard({
    project: { slug: 'WolfPackRadio-Refresh', title: 'Wolf Pack Radio Refresh', description: '' },
  }));
  assert.ok(card.includes('Last Updated December 30, 2026<br/>This project is not active.'));
});

test('metadata reads see article changes without retaining an earlier status', () => {
  let markdown = '## Updates\n### December 30, 2026';
  const reader = load('app/lib/projectUpdates.ts', {
    'node:fs': { readFileSync: () => markdown },
  });
  assert.equal(reader.getProjectUpdates('example').inactive, false);
  markdown += '\n### NoProgressForNow';
  assert.equal(reader.getProjectUpdates('example').inactive, true);
});

test('panel puts inactive projects last and preserves group order without changing the project list', () => {
  const projects = ['first', 'second', 'third', 'fourth'].map((slug) => ({ slug }));
  for (const [inactive, expected] of [
    [[], 'first|second|third|fourth|'],
    [['first', 'third'], 'second|fourth|first|third|'],
    [['first', 'second', 'third', 'fourth'], 'first|second|third|fourth|'],
  ]) {
    const { default: ProjectsPanel } = load('app/components/ProjectPanel.tsx', {
      './ProjectCard': ({ project }) => `${project.slug}|`,
      '../lib/project': { projects },
      '../lib/projectUpdates': { getProjectUpdates: (slug) => ({ inactive: inactive.includes(slug) }) },
    });
    assert.ok(renderToStaticMarkup(ProjectsPanel()).includes(expected));
    assert.deepEqual(projects.map(({ slug }) => slug), ['first', 'second', 'third', 'fourth']);
  }
});
