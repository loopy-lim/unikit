import { expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { chapterIndex, componentIndex, searchKey, sectionId, topics } from './docs';

const root = new URL('../starter/docs/', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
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
