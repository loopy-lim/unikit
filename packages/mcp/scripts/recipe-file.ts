import { readFileSync, writeFileSync } from 'node:fs';
import { renderLlmsTxt } from '../src/scenarios';

const output = new URL('../../../public/llms.txt', import.meta.url);
const content = `<!-- bun run sync:recipes 재생성 산출물 — 원천은 packages/mcp/src/scenarios.ts -->\n${renderLlmsTxt()}`;

export function syncRecipes() {
  writeFileSync(output, content, 'utf8');
}

export function recipesAreCurrent() {
  return readFileSync(output, 'utf8') === content;
}

if (import.meta.main) syncRecipes();
