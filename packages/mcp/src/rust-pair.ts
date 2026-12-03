import { spawn, type ChildProcess } from 'node:child_process';
import { closeSync, mkdirSync, mkdtempSync, openSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

const revision = 'ad827e7c76c03535e76536e50c1a108e1d89a25f';
const actions = ['preview', 'start', 'status', 'stop'] as const;
const runner = fileURLToPath(new URL('../runner/rust_pair.py', import.meta.url));
type Job = {
  state: 'running' | 'verified' | 'stopping' | 'stopped' | 'closed' | 'failed';
  stage: string; log: string; tauri?: string; expo?: string; error?: string;
};

export function registerRustPair(server: McpServer, emulator: string) {
  if (process.platform !== 'linux' || !/^emulator-\d{1,5}$/.test(emulator)) {
    throw new Error('--rust-pair는 Linux에서만 지원하며 adb의 emulator-번호를 지정해야 합니다.');
  }
  let previewed = false;
  let current: Job | undefined;
  let worker: ChildProcess | undefined;
  let deadline: NodeJS.Timeout | undefined;
  let forceStop: NodeJS.Timeout | undefined;
  const signalGroup = (signal: NodeJS.Signals) => {
    if (!worker?.pid) return;
    try { process.kill(-worker.pid, signal); } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ESRCH') throw error;
    }
  };
  const stop = () => {
    if (!worker || !current || current.state === 'stopping') return;
    current.state = 'stopping';
    signalGroup('SIGTERM');
    forceStop = setTimeout(() => signalGroup('SIGKILL'), 3000);
    forceStop.unref();
  };
  process.stdin.once('end', stop);
  process.once('SIGTERM', () => { stop(); void server.close(); });
  process.once('SIGINT', () => { stop(); void server.close(); });
  process.once('exit', () => signalGroup('SIGKILL'));
  const start = () => {
    const cache = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'unikit-rust-pair');
    mkdirSync(cache, { recursive: true, mode: 0o700 });
    const dir = mkdtempSync(join(cache, 'run-'));
    const job: Job = { state: 'running', stage: '시작', log: join(dir, 'build.log') };
    const fd = openSync(job.log, 'wx', 0o600);
    try {
      worker = spawn('python3', [runner, emulator, revision], { cwd: dir, detached: true, stdio: ['ignore', 'pipe', fd] });
    } finally { closeSync(fd); }
    current = job;
    const lines = createInterface({ input: worker.stdout! });
    lines.on('line', line => {
      if (job.state === 'stopping') return;
      try {
        const event = JSON.parse(line);
        if (typeof event.error === 'string') job.error = event.error;
        if (typeof event.tauri === 'string') job.tauri = event.tauri;
        if (typeof event.expo === 'string') job.expo = event.expo;
        if (typeof event.stage === 'string') job.stage = event.stage;
        if (job.stage === 'verified' && job.tauri && job.expo) {
          job.state = 'verified';
          clearTimeout(deadline);
        }
      } catch { job.error = '검증 프로세스의 응답을 해석할 수 없습니다.'; stop(); }
    });
    worker.on('error', error => { job.error = error.message; });
    worker.once('close', (code, signal) => {
      clearTimeout(deadline);
      clearTimeout(forceStop);
      signalGroup('SIGKILL');
      worker = undefined;
      if (job.state === 'stopping' && !job.error) job.state = 'stopped';
      else if (job.state === 'verified' && code === 0 && !job.error) job.state = 'closed';
      else { job.state = 'failed'; job.error ??= `검증 프로세스 종료 (${signal ?? code}). 로그를 확인하세요.`; }
      void Promise.all(['src', 'tmp'].map(name => rm(join(dir, name), { recursive: true, force: true })))
        .catch(error => console.error(`빌드 폴더 정리 실패: ${dir}: ${error.message}`));
    });
    deadline = setTimeout(() => { job.error = '60분 안에 두 호스트를 검증하지 못했습니다.'; stop(); }, 60 * 60_000);
    deadline.unref();
  };
  server.registerTool('run_rust_pair', {
    description: 'Linux Tauri + 지정된 Android 에뮬레이터에서 같은 Rust 계산기를 빌드·실행·검증합니다. preview로 대상·변경을 보여주고 사용자 승인 후 start. status로 양쪽 반환값을 확인하고 stop으로 빌드나 창을 종료하세요.',
    inputSchema: { action: z.enum(actions).default('preview') },
  }, ({ action }) => {
    if (action === 'preview' && !worker) previewed = true;
    if (action === 'start' && !worker) {
      if (!previewed) throw new Error('preview로 설치 대상과 변경 내용을 보여주고 사용자 승인 후 start를 호출하세요.');
      previewed = false;
      start();
    }
    if (action === 'stop') stop();
    const result = action === 'preview' ? {
      emulator, revision, state: 'preview',
      requires: 'Linux 데스크톱·AT-SPI, 부팅된 x86_64 에뮬레이터, Python 3/PyGObject, Git·Bun·Node·Rust/cargo-ndk·JDK 17, Android SDK/NDK, Tauri 빌드 의존성, 네트워크와 디스크 공간',
      guide: 'https://github.com/loopy-lim/unikit/tree/main/packages/mcp#rust-pair-runner',
      effects: '공식 rustra 소스를 전용 캐시에 내려받아 빌드합니다. Tauri main 창에 이벤트 구독만 허용하고 지정한 에뮬레이터에 dev.unikit.rustpair를 설치·갱신합니다. 두 앱이 addNumbers(42,58)=100을 반환하는지 확인합니다. stop은 Tauri를 닫지만 APK는 남깁니다. 사용자 프로젝트를 수정하지 않습니다.',
    } : { emulator, revision, ...(current ?? { state: 'idle' }) };
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], isError: result.state === 'failed' };
  });
}
