# 실습: 요청 접수 서비스 만들기

두 브라우저 창을 열고 한쪽에서 요청을 등록한 뒤 다른 쪽에서 처리 완료로 바꿔 보세요. 기존 메모 예제와 달리 서버의 SQLite 파일에 저장하므로 브라우저 저장소를 지워도 기록이 남습니다. 로그인 없는 로컬 실습입니다. 인터넷에 공개하지 마세요.

## 1. 빈 프로젝트 준비

저장소 루트에서 실행하세요. 실습에서는 공유 메모 화면 대신 새 웹 화면을 작성합니다. 기존 앱을 덮어쓰지 않도록 새 이름을 사용합니다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new inbox --ui unikit --no-example --package-manager bun --skip-git --no-interactive
cd inbox
printf '\n/inbox.sqlite*\n' >> .gitignore
```

브라우저는 `/api/tickets`로 요청을 보내고 Bun이 입력을 검증해 SQLite에 기록합니다. 개발 중에는 Vite가 API 요청만 Bun으로 전달합니다. 데이터베이스 파일은 웹 앱의 공개 디렉터리 밖에 둡니다.

## 2. API와 저장소 만들기

프로젝트 루트에 `server.ts`를 만드세요. Bun에 내장된 SQLite를 사용하므로 별도 서버 설치가 필요 없습니다. 등록은 `201`, 잘못된 입력은 `400`, 없는 요청의 완료 처리는 `404`를 반환합니다. 완료 요청을 반복해도 상태가 뒤집히지 않습니다.

```ts
import { Database } from 'bun:sqlite';

const db = new Database('inbox.sqlite', { create: true });
db.run(`CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0
)`);
const list = db.query('SELECT id, title, done FROM tickets ORDER BY id DESC');
const insert = db.query('INSERT INTO tickets(title) VALUES (?) RETURNING id, title, done');
const finish = db.query('UPDATE tickets SET done = 1 WHERE id = ? RETURNING id, title, done');

Bun.serve({
  hostname: '127.0.0.1', port: 3031, maxRequestBodySize: 4096,
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/api/tickets' && request.method === 'GET') {
      return Response.json(list.all());
    }
    if (path === '/api/tickets' && request.method === 'POST') {
      if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
        return new Response(null, { status: 415 });
      }
      const body = await request.json().catch(() => null);
      const title = typeof body?.title === 'string' ? body.title.trim() : '';
      if (!title || title.length > 120) return new Response(null, { status: 400 });
      return Response.json(insert.get(title), { status: 201 });
    }
    const match = /^\/api\/tickets\/(\d+)\/done$/.exec(path);
    if (match && request.method === 'PATCH') {
      const id = Number(match[1]);
      const row = Number.isSafeInteger(id) && finish.get(id);
      if (row) return Response.json(row);
    }
    return new Response(null, { status: 404 });
  },
});
```

첫 터미널에서 `bun server.ts`를 실행해 두세요. 두 번째 터미널도 `inbox` 루트에서 열고 API를 확인합니다.

```sh
curl -i http://127.0.0.1:3031/api/tickets
curl -i -H 'Content-Type: application/json' -d '{"title":"   "}' http://127.0.0.1:3031/api/tickets
```

처음에는 `200`과 빈 배열, 두 번째에는 `400`이 나와야 합니다. SQL에 사용자 입력을 문자열로 조합하지 않고 `?`에 바인딩합니다.

## 3. 웹에서 API 연결하기

`apps/web/vite.config.ts`를 다음 내용으로 교체하세요. 이 프록시는 개발 서버용입니다. `vite build`가 API 서버를 배포하지는 않습니다.

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: { include: ['@unikit-bridge/ui', 'react-dom'] },
  server: { proxy: { '/api': 'http://127.0.0.1:3031' } },
});
```

`apps/web/src/App.tsx`를 아래 코드로 교체하세요. 동기식 메모 저장 계약에 네트워크 요청을 끼워 넣지 않고 비동기 작업의 진행 상태와 실패를 화면에서 관리합니다. 등록에 실패하면 입력값을 유지합니다.

```tsx
import { useEffect, useState } from 'react';
import { Button, Input } from '@unikit-bridge/ui';
import './unikit.css';

type Ticket = { id: number; title: string; done: 0 | 1 };

async function api(path = '', init?: RequestInit) {
  const response = await fetch('/api/tickets' + path, init);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export function App() {
  const [items, setItems] = useState<Ticket[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await action(); }
    catch { setError('처리하지 못했습니다. 서버와 목록을 확인하세요.'); }
    finally { setBusy(false); }
  }
  const reload = () => run(async () => setItems(await api()));
  useEffect(() => {
    const controller = new AbortController();
    api('', { signal: controller.signal }).then(setItems).catch(() => {
      if (!controller.signal.aborted) setError('목록을 불러오지 못했습니다.');
    }).finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, []);

  function submit() {
    return run(async () => {
      const ticket = await api('', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: draft }),
      });
      setItems(old => [ticket, ...old]);
      setDraft('');
    });
  }
  function finish(id: number) {
    return run(async () => {
      const result = await api(`/${id}/done`, { method: 'PATCH' });
      setItems(old => old.map(item => item.id === id ? result : item));
    });
  }

  return <main className="mx-auto grid max-w-xl gap-4 p-6">
    <h1>요청 접수</h1>
    <Input accessibilityLabel="요청 제목" value={draft} onChangeText={setDraft} editable={!busy} />
    <Button disabled={busy || !draft.trim() || draft.trim().length > 120} onPress={submit}>등록</Button>
    <Button variant="outline" disabled={busy} onPress={reload}>목록 새로고침</Button>
    {error && <p role="alert">{error}</p>}
    {!busy && !error && !items.length && <p>아직 요청이 없습니다.</p>}
    {items.map(item => <div key={item.id} className="flex items-center justify-between gap-3">
      <span>{item.title}</span>
      {item.done ? <span>처리 완료</span> :
        <Button disabled={busy} onPress={() => finish(item.id)}>완료</Button>}
    </div>)}
  </main>;
}
```

## 4. 두 창에서 검증하기

```sh
bun run check
bun run build
bun run dev
```

1. 표시된 주소를 창 두 개에서 엽니다. 첫 창에서 `회의실 조명 교체`를 등록합니다.
2. 두 번째 창에서 **목록 새로고침**을 누르고 **완료**를 선택합니다. 첫 창에서도 새로고침하면 **처리 완료**로 바뀝니다. 실시간 푸시 방식은 아닙니다.
3. 첫 터미널의 서버를 `Ctrl+C`로 중지합니다. 다른 제목을 입력하고 등록하면 오류가 표시되고 입력은 남아야 합니다.
4. 같은 디렉터리에서 `bun server.ts`를 다시 실행합니다. 목록을 새로고침해 처리 기록을 확인한 뒤 등록을 재시도하세요.

## 운영 전 바꿀 점

로컬 예제에는 사용자 구분이 없습니다. 공개하기 전 인증과 요청별 접근 권한, 요청 제한, 중복 등록 방지 키, 백업과 복구 절차를 추가하세요. 실서비스에서는 HTTPS 서버가 정적 파일과 `/api`를 같은 출처에서 제공하도록 구성하세요. 모바일 기기의 `127.0.0.1`은 개발 PC가 아닌 기기 자신입니다. 모바일로 확장하려면 API 주소와 네트워크 클라이언트를 [플랫폼 어댑터](architecture.md)로 분리하세요.
