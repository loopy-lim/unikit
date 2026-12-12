import { expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { componentIndex, searchKey, topics } from './docs';

const root = new URL('../starter/docs/', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');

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
