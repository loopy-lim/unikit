import { expect, test } from 'bun:test';
import { ALL_PRODUCTS, PLATFORMS, PROJECT_MODES } from '../packages/mcp/src/scenarios';
import { guideHref, readSelection, setupPrompt } from './guide-links';

test('설치 가이드와 MCP 첫 요청에 같은 선택을 전달한다', () => {
  expect(PLATFORMS).toEqual(['web', 'server', 'native', 'tauri', 'expo-tauri']);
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

test('Expo와 Tauri를 함께 요청하는 구버전 MCP에는 문서 대안을 준다', () => {
  const selection = readSelection('?platform=expo-tauri&mode=new');
  expect(selection).toEqual({ platform: 'expo-tauri', product: 'ui', mode: 'new' });
  expect(setupPrompt(selection)).toContain('https://unikit.ll3.kr/llms.txt');
});

test('Rust 페어에서만 미리보기와 호스트별 실행 결과를 요청한다', () => {
  const selection = { platform: 'expo-tauri', product: 'rustra', mode: 'new' };
  expect(setupPrompt(selection)).toContain('run_rust_pair({"action":"preview"})');
  expect(setupPrompt({ ...selection, product: 'ui' })).not.toContain('run_rust_pair');
});

test('누락되거나 알 수 없는 선택값에는 유효한 기본값을 사용한다', () => {
  expect(readSelection('?product=rustra')).toEqual({ product: 'rustra', platform: 'server', mode: 'existing' });
  expect(readSelection('?platform=server&product=typo')).toEqual({ product: 'rustra', platform: 'server', mode: 'existing' });
  expect(readSelection('?platform=x&product=y&mode=z')).toEqual(readSelection(''));
});
