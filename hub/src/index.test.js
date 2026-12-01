import { expect, test } from 'bun:test';
import hub from './index.js';

const origin = 'https://unikit.ll3.kr';
const assets = {
  ASSETS: {
    fetch(request) {
      if (new URL(request.url).pathname === '/llms.txt') {
        return new Response(request.method === 'HEAD' ? null : '한글 설치 가이드', { headers: { 'content-type': 'text/plain', etag: '"guide"' } });
      }
      return new Response('<main>UniKit</main>', { headers: { 'content-type': 'text/html' } });
    },
  },
};

test('serves the Korean recipe as UTF-8 and preserves asset headers', async () => {
  const result = await hub.fetch(new Request(`${origin}/llms.txt`), assets);
  expect(result.headers.get('content-type')).toBe('text/plain; charset=utf-8');
  expect(result.headers.get('etag')).toBe('"guide"');
  expect(await result.text()).toBe('한글 설치 가이드');
  const head = await hub.fetch(new Request(`${origin}/llms.txt`, { method: 'HEAD' }), assets);
  expect(head.headers.get('content-type')).toBe('text/plain; charset=utf-8');
  expect(await head.text()).toBe('');
});

test('leaves HTML and alias redirects unchanged', async () => {
  const root = await hub.fetch(new Request(origin), assets);
  expect(root.headers.get('content-type')).toBe('text/html');
  const alias = await hub.fetch(new Request(`${origin}/ui/docs?lang=ko`), assets);
  expect(alias.status).toBe(302);
  expect(alias.headers.get('location')).toBe('https://ui.ll3.kr/docs?lang=ko');
});

test('does not label an asset fallback as a plain-text recipe', async () => {
  const fallback = await hub.fetch(new Request(`${origin}/llms.txt`), { ASSETS: { fetch: () => new Response('not found', { status: 404, headers: { 'content-type': 'text/html' } }) } });
  expect(fallback.status).toBe(404);
  expect(fallback.headers.get('content-type')).toBe('text/html');
});
