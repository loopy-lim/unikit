import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const entry = fileURLToPath(new URL('../dist/index.js', import.meta.url));
async function connect(args, env = {}) {
  const client = new Client({ name: 'rust-pair-test', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [entry, ...args], env: { ...process.env, ...env }, stderr: 'ignore' }));
  return client;
}
const call = (client, args) => client.callTool({ name: 'run_rust_pair', arguments: args });
const result = async (client, action) => JSON.parse((await call(client, { action })).content[0].text);

test('상속된 Git 작업 경로가 있어도 러너는 전용 저장소만 사용한다', { skip: process.platform !== 'linux' }, () => {
  execFileSync('python3', ['-B', fileURLToPath(new URL('./rust-pair-checkout.test.py', import.meta.url))], { stdio: 'pipe' });
});

test('기본 MCP는 실행 도구를 노출하지 않는다', async () => {
  const client = await connect([]);
  try { assert(!(await client.listTools()).tools.some(t => t.name === 'run_rust_pair')); }
  finally { await client.close(); }
});

test('실행 모드는 실물 기기 시리얼을 거부한다', () => assert.rejects(connect(['--rust-pair', 'physical-device'])));

test('미리보기·상태는 빌드하지 않고, 실행 시 준비물 실패를 보고한다', { skip: process.platform !== 'linux' }, async () => {
  const cache = await mkdtemp(join(tmpdir(), 'rust-pair-test-'));
  const client = await connect(['--rust-pair', 'emulator-5594'], { DISPLAY: '', WAYLAND_DISPLAY: '', XDG_CACHE_HOME: cache });
  try {
    assert((await client.listTools()).tools.some(t => t.name === 'run_rust_pair'));
    assert.equal((await call(client, { action: 'start' })).isError, true);
    assert.equal(JSON.parse((await call(client, {})).content[0].text).state, 'preview');
    assert.equal((await result(client, 'status')).state, 'idle');
    assert.equal((await result(client, 'stop')).state, 'idle');
    assert.equal((await call(client, { action: 'shell' })).isError, true);
    const started = await result(client, 'start');
    assert.equal(started.state, 'running');
    let last;
    for (let i = 0; i < 50; i++) {
      last = await result(client, 'status');
      if (last.state === 'failed') break;
      await delay(100);
    }
    assert.equal(last.state, 'failed');
    assert.match(last.error, /데스크톱/);
    assert.equal(last.tauri, undefined);
    assert.equal(last.expo, undefined);
    assert.equal((await call(client, { action: 'start' })).isError, true);
  } finally { await client.close(); await rm(cache, { recursive: true, force: true }); }
});

test('stop과 stdio 연결 종료가 진행 중인 runner를 남기지 않는다', { skip: process.platform !== 'linux' }, async () => {
  const cache = await mkdtemp(join(tmpdir(), 'rust-pair-stop-'));
  try {
    await writeFile(join(cache, 'python3'), '#!/bin/sh\nprintf \'{"stage":"fixture:%s"}\\n\' "$$"\nexec sleep 60\n', { mode: 0o700 });
    for (const disconnect of [false, true]) {
      const client = await connect(['--rust-pair', 'emulator-5554'], { XDG_CACHE_HOME: cache, PATH: `${cache}:${process.env.PATH}` });
      try {
        await result(client, 'preview');
        const started = await result(client, 'start');
        assert.equal((await result(client, 'start')).log, started.log);
        let pid;
        for (let i = 0; i < 50 && !pid; i++) {
          const { stage } = await result(client, 'status');
          pid = Number(/^fixture:(\d+)$/.exec(stage)?.[1]);
          if (!pid) await delay(50);
        }
        assert(pid > 0);
        if (disconnect) await client.close();
        else assert.equal((await result(client, 'stop')).state, 'stopping');
        for (let i = 0; i < 50; i++) {
          try { process.kill(pid, 0); } catch (error) { assert.equal(error.code, 'ESRCH'); break; }
          await delay(100);
        }
        assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
        if (!disconnect) assert.equal((await result(client, 'status')).state, 'stopped');
      } finally { await client.close(); }
    }
  } finally { await rm(cache, { recursive: true, force: true }); }
});

const emulator = process.env.UNIKIT_TEST_EMULATOR;
test('실제 Android·Tauri 런타임 결과와 중복 실행·종료', { skip: !emulator, timeout: 65 * 60_000 }, async () => {
  const client = await connect(['--rust-pair', emulator]);
  try {
    assert.equal((await result(client, 'preview')).emulator, emulator);
    const first = await result(client, 'start');
    assert.equal((await result(client, 'start')).log, first.log);
    let stage;
    for (;;) {
      const job = await result(client, 'status');
      if (stage !== job.stage || job.state !== 'running') console.log(job);
      stage = job.stage;
      if (job.state !== 'running') {
        assert.equal(job.state, 'verified', job.error);
        assert.match(job.tauri, /addNumbers\(42,58\) = 100/);
        assert.match(job.expo, /13 checks · [0-9a-f]{64}/);
        break;
      }
      await delay(1500);
    }
    assert.equal((await result(client, 'stop')).state, 'stopping');
    for (let i = 0; i < 50; i++) {
      if ((await result(client, 'status')).state === 'stopped') return;
      await delay(100);
    }
    assert.fail('runner did not stop');
  } finally { await client.close(); }
});
