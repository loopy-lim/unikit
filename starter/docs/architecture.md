# 한 화면을 여러 플랫폼에서 실행하는 구조

[공유 메모 앱](shared.md)은 화면에서 실행 환경을 판별하지 않습니다. 각 앱의 시작점이 저장소를 고르고, 그 저장소를 사용하는 메모 서비스를 만들어 화면에 전달합니다. 어디를 수정할지는 바꾸려는 동작에 따라 다릅니다.

## 저장 버튼을 누르면

![웹·Tauri·Expo는 NotesApp을 거치고 NSH는 공통 메모 서비스를 직접 호출합니다. 각 앱은 주입받은 저장소 한 곳에만 기록합니다.](notes-flow.svg)

1. `packages/app-ui/index.jsx`의 `NotesApp`이 입력과 편집 상태를 관리합니다. `client.notes.create(draft)`를 호출하고 성공하면 목록을 다시 읽습니다.
2. `packages/features/src/notes`의 `createNotes`가 앞뒤 공백을 제거하고 빈 메모를 거부합니다. ID도 앱이 전달한 함수로 만듭니다.
3. `NotesStorage.read()`는 `Note[]`를 반환하고 `write(notes)`는 새 목록을 저장합니다. 웹과 Tauri가 같은 구현을 쓰더라도 저장 영역은 다릅니다.
4. NSH는 React를 로드하지 않습니다. `apps/nsh/App.tsx`에서 같은 기능 모듈을 직접 호출합니다. 입력 규칙 변경은 모든 대상에 적용되지만 화면 문구는 별도로 수정해야 합니다.

## 코어 확인 버튼을 누르면

```text
NotesApp → client.verify?()
             ├─ 브라우저 → Scriptca WASM → 42
             ├─ Tauri ──┬─ 앱 IPC → Rustra echo → 문자열
             │          └─ 웹뷰 → Scriptca WASM → 42
             └─ Expo → 생성된 TS 클라이언트 → JSI → Rustra echo
```

`verify`는 선택 사항입니다. 대상에서 호출 가능한 코어가 없으면 버튼이 표시되지 않습니다. 이 호출은 메모 저장 경로와 별개입니다. Rustra를 추가해도 기존 메모가 Rust 데이터베이스로 이동하지 않습니다. NSH에는 이 연결이 없습니다.

## 예시: 모든 앱에서 메모를 120자로 제한하기

`createNotes` 내부 `clean` 함수에서 빈 문자열 검사 직후에 다음 코드를 추가하세요. 입력란의 길이 제한만 바꾸면 NSH나 다른 호출자가 규칙을 건너뛸 수 있습니다.

```ts
if (value.length > 120) throw new Error('메모는 120자 이내로 입력하세요.');
```

`create`와 `update`가 같은 검사를 통과하는지 확인하세요. 앞뒤 공백을 제거한 뒤 120이면 저장하고, 121이면 오류를 반환하며 기존 목록은 유지해야 합니다. 여기서 `length`는 UTF-16 코드 단위입니다. 이모지를 한 글자로 세려면 별도의 기준을 정하세요.

## 서버를 추가할 때

```text
웹 화면 ── fetch('/api/tickets') ── Vite 개발 프록시 ─┐
                                                      ├─ Bun API → SQLite
다른 창 ── 목록 새로고침 ──────────────────────────────┘
```

`NotesStorage`는 동기식이므로 HTTP 응답을 그대로 반환할 수 없습니다. [요청 접수 실습](service.md)에서는 비동기 응답과 실패를 별도로 관리합니다. 여러 호스트에서 사용할 때는 조회와 변경이 `Promise`를 반환하는 계약을 만들고, 주소·인증 정보·재시도 정책을 호스트에서 주입하세요.

| 바꾸고 싶은 것 | 먼저 볼 곳 |
| --- | --- |
| 버튼 배치와 입력란 | `packages/app-ui/index.jsx`, NSH는 `apps/nsh/App.tsx` |
| 공통 입력 검증 | `packages/features/src/notes` |
| 화면에서 호출할 수 있는 기능 | `packages/core-client/index.ts` |
| 웹 저장 방식 | `apps/web/src/browser-notes.ts` |
| Rust 명령과 타입 | `native/rustra/src/lib.rs` 변경 후 재생성 및 네이티브 빌드 |
| WASM 연산 | `native/scriptca/src/core.ts` 변경 후 재빌드 |

[설계 결정](decisions.md) · [컴포넌트 API](api.md) · [플랫폼별 실행](platforms.md)
