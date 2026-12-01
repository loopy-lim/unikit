import { expect, test } from 'bun:test';
import { ALL_PRODUCTS, PLATFORMS, PROJECT_MODES } from '../packages/mcp/src/scenarios';
import { guideHref, readSelection, setupPrompt } from './guide-links';

test('설치 가이드와 MCP 첫 요청에 같은 선택을 전달한다', () => {
  for (const product of ALL_PRODUCTS) for (const platform of PLATFORMS) for (const mode of PROJECT_MODES) {
    const selection = { product, platform, mode };
    for (const page of ['setup', 'mcp']) {
      const url = new URL(guideHref(page, selection), 'https://unikit.ll3.kr');
      expect(url.pathname).toBe(`/${page}`);
      expect(readSelection(url.search)).toEqual(selection);
    }
    expect(setupPrompt(selection)).toContain(JSON.stringify({ platform, products: [product], projectMode: mode }));
  }
});

test('누락되거나 알 수 없는 선택값에는 유효한 기본값을 사용한다', () => {
  expect(readSelection('?product=rustra')).toEqual({ product: 'rustra', platform: 'server', mode: 'existing' });
  expect(readSelection('?platform=server&product=typo')).toEqual({ product: 'rustra', platform: 'server', mode: 'existing' });
  expect(readSelection('?platform=x&product=y&mode=z')).toEqual(readSelection(''));
});
