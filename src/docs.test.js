import { expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { chapterIndex, componentIndex, searchKey, sectionId, topics } from './docs';
import { SECTIONS } from './site';

const root = new URL('../starter/docs/', import.meta.url);
const starterRoot = new URL('../starter/', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
const readStarter = (name) => readFileSync(new URL(name, starterRoot), 'utf8');
const matchVersion = (source, pattern) => {
  const match = source.match(pattern);
  if (!match) throw Error(`Missing version match: ${pattern}`);
  return match[1];
};
const legacyStarterRelease = '0.2.2';
const repoDocs = [
  new URL('../README.md', import.meta.url),
  new URL('../starter/README.md', import.meta.url),
  new URL('../packages/mcp/README.md', import.meta.url),
  ...readdirSync(root).filter((name) => name.endsWith('.md')).map((name) => new URL(name, root)),
];
const headingSlugs = (source) => new Set(
  [...source.matchAll(/^#{1,6} (.+)$/gm)].map(([, title]) => sectionId(title)),
);

test('all repository markdown links resolve', () => {
  for (const file of repoDocs) {
    const source = readFileSync(file, 'utf8');
    for (const [, href] of source.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      if (/^(?:https?:|mailto:)/.test(href)) continue;
      const [path, anchor] = href.split('#');
      const target = path ? new URL(decodeURIComponent(path), file) : file;
      expect(existsSync(target)).toBe(true);
      if (anchor && target.pathname.endsWith('.md')) expect(headingSlugs(readFileSync(target, 'utf8')).has(decodeURIComponent(anchor))).toBe(true);
    }
    for (const [, href] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|#)/.test(href)) continue;
      expect(existsSync(new URL(href, file))).toBe(true);
    }
  }
});

test('all Korean chapters are reachable and their local links resolve', () => {
  const files = readdirSync(root).filter((name) => name.endsWith('.md'));
  expect(topics.map((topic) => `${topic.id}.md`).sort()).toEqual(files.sort());
  expect(new Set(topics.map((topic) => topic.href)).size).toBe(files.length);
  for (const name of files) {
    const source = read(name);
    expect(source).toMatch(/^# [^\n]*[가-힣]/);
    for (const [, path] of source.matchAll(/\]\(([^)]+)\)/g)) {
      if (!path.startsWith('https://')) expect(existsSync(new URL(path, root))).toBe(true);
    }
  }
});

test('document search links to distinct sections and component details', () => {
  for (const topic of topics) {
    const sections = chapterIndex(topic.id, read(`${topic.id}.md`));
    expect(new Set(sections.map(section => section.suffix)).size).toBe(sections.length);
    expect(sections.every(section => section.title && section.search)).toBe(true);
  }
  const engine = chapterIndex('engine', read('engine.md'));
  expect(engine.find(section => section.search.includes(searchKey('Fast Refresh')))?.suffix).toMatch(/^#linux/);
  const api = chapterIndex('api', read('api.md'));
  expect(api.find(section => section.title === 'Checkbox')?.suffix).toBe('&component=checkbox');
});

test('component sections have distinct links, imports and searchable prop contracts', () => {
  const { entries } = componentIndex(read('api.md'));
  expect(entries).toHaveLength(64);
  expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
  for (const entry of entries) {
    if (entry.name !== '공통 속성') expect(entry.section).toContain('from "@unikit-bridge/ui');
    expect(entry.section).toMatch(/(?:type|interface) \w+Props/);
  }
  expect(entries.find((entry) => entry.id === 'checkbox').search).toContain(searchKey('onCheckedChange'));
  expect(entries.find((entry) => entry.id === 'radio-group').search).toContain(searchKey('RadioGroup'));
});

test('version docs match starter template pins', () => {
  const shared = readStarter('src/shared.mjs');
  const sharedUi = matchVersion(shared, /const ui = \{ "@unikit-bridge\/ui": "([^"]+)" \};/);
  const sharedRustra = matchVersion(shared, /\["@unikit-bridge\/rustra"\] = "([^"]+)"/);
  const webUi = matchVersion(readStarter('templates/web.mjs'), /"@unikit-bridge\/ui": "([^"]+)"/);
  const mobileUi = matchVersion(readStarter('src/platforms.mjs'), /"@unikit-bridge\/ui": "([^"]+)"/);
  const nativeRustra = matchVersion(readStarter('native/templates/rustra/package.json.tpl'), /"@unikit-bridge\/rustra": "([^"]+)"/);
  const cargoRustra = matchVersion(readStarter('native/templates/rustra/Cargo.toml.tpl'), /unikit-bridge = "=([^"]+)"/);
  const scriptca = readStarter('native/templates/scriptca/package.json.tpl');
  const scriptcable = matchVersion(scriptca, /"@unikit-bridge\/scriptcable": "([^"]+)"/);
  const scriptc = matchVersion(scriptca, /"scriptc": "([^"]+)"/);
  expect(webUi).toBe(mobileUi);
  expect(cargoRustra).toBe(nativeRustra);

  const upstreams = read('upstreams.md');
  const heading = '## Starter 고정 버전';
  const tableStart = upstreams.indexOf(heading);
  const tableEnd = upstreams.indexOf('\n## ', tableStart + heading.length);
  const pinTable = upstreams.slice(tableStart, tableEnd === -1 ? undefined : tableEnd);
  for (const row of [
    `| 공유 앱 UI (\`--shared\`) | \`@unikit-bridge/ui@${sharedUi}\` |`,
    `| 기본 Vite·모바일 UI | \`@unikit-bridge/ui@${webUi}\` |`,
    `| 공유 모바일 Rustra (Bun JSI) | \`@unikit-bridge/rustra@${sharedRustra}\` |`,
    `| 독립 Rustra (\`native/rustra\`) | \`@unikit-bridge/rustra@${nativeRustra}\` · Cargo \`unikit-bridge = "=${cargoRustra}"\` |`,
    `| 독립 Scriptca (\`native/scriptca\`) | \`@unikit-bridge/scriptcable@${scriptcable}\` · \`scriptc@${scriptc}\` |`,
  ]) expect(pinTable).toContain(row);
  const apiIntro = read('api.md').split('\n').slice(0, 5).join('\n');
  expect(apiIntro).toContain(`@unikit-bridge/ui@${sharedUi}`);
  expect(apiIntro).toContain(`\`${webUi}\``);
  expect(read('native.md')).toContain(`@unikit-bridge/rustra@${nativeRustra}`);
  expect(read('native.md')).toContain(`@unikit-bridge/scriptcable@${scriptcable}`);
});

test('Engine guides keep current packaging command and prerequisites link', () => {
  const engineDoc = read('engine.md');
  const page = readFileSync(new URL('../src/components/EnginePage.tsx', import.meta.url), 'utf8');
  for (const source of [engineDoc, page]) {
    expect(source).toContain('bun run pack:macos');
    expect(source).not.toContain('npm run pack:macos');
    expect(source).not.toContain('runtime/README.md#빌드-조건');
  }
  const prerequisites = engineDoc.split('\n').find((line) => line.includes('시스템 개발 라이브러리'));
  expect(prerequisites).toContain('/blob/main/docs/skia.md');
  expect(page).toContain('prerequisites: `${ENGINE_URL}/blob/main/docs/skia.md#빌드와-자동-부트스트랩`');
  const versions = [engineDoc, page].flatMap((source) =>
    [...source.matchAll(/unikit-bridge-engine-([0-9][0-9A-Za-z.-]*?)\.tgz/g)].map((match) => match[1]),
  );
  expect(versions).toHaveLength(2);
  expect(new Set(versions).size).toBe(1);
});

test('migrate mobile docs note repository CLI and published package version', () => {
  for (const source of [read('cli.md'), read('troubleshooting.md'), read('README.md'), readStarter('README.md')]) {
    const lines = source.split('\n').filter((line) => line.includes('migrate mobile'));
    expect(lines.some((line) => line.includes(`create-unikit@${legacyStarterRelease}`) && /(?:저장소 CLI|repository CLI)/.test(line))).toBe(true);
  }
});

test('MCP README states the bundled package and migrate mobile limitation', () => {
  const mcpVersion = JSON.parse(readFileSync(new URL('../packages/mcp/package.json', import.meta.url), 'utf8')).version;
  const starterVersion = JSON.parse(readStarter('package.json')).version;
  const mcp = readFileSync(new URL('../packages/mcp/README.md', import.meta.url), 'utf8');
  expect(mcp).toContain(`Version ${mcpVersion} includes the Rust runner, Starter ${starterVersion}`);
  expect(mcp).toContain(`@unikit-bridge/mcp@${mcpVersion}`);
  const migrationLine = mcp.split('\n').find((line) => line.includes('migrate mobile'));
  if (migrationLine) {
    expect(migrationLine).toContain(`create-unikit@${legacyStarterRelease}`);
    expect(migrationLine).toContain('repository CLI');
  }
});

test('site search exposes the Skia Engine path', () => {
  expect(SECTIONS.find((section) => section.id === 'engine')?.keywords).toContain('skia');
});
