# 첫 메모 앱 실행하기

브라우저에서 메모 한 줄을 저장하고, 제목을 바꾼 뒤 같은 화면을 모바일이나 데스크톱에서 열어 봅니다. 웹만 실행할 때는 Rust, Android SDK, Xcode가 필요 없습니다.

> 이미 React Native 앱이 있고 macOS나 Linux에서 웹뷰 없이 실행하려면 [UniKit Engine 설치와 실행](engine.md)으로 건너뛰세요. 이 메모 앱은 만들지 않아도 됩니다.

## 1. 브라우저에서 메모 저장하기

Node.js 22.18 이상인 22.x, 24.11 이상인 24.x 또는 26 이상과 Bun을 준비하세요. `--shared`는 `create-unikit` 0.2.0부터 지원합니다. `migrate mobile`은 npm `create-unikit@0.2.2`에 포함되지 않은 저장소 CLI 기능입니다. 아래 실습은 모든 단계에서 같은 버전을 사용하도록 저장소의 CLI를 직접 실행합니다.

처음이라면 macOS나 Linux 터미널에서 저장소를 내려받으세요. 이미 `unikit` 저장소 루트에 있다면 다음 코드 블록부터 실행하세요.

```sh
git clone https://github.com/loopy-lim/unikit.git
cd unikit
```

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

터미널에 나온 주소를 열고 **Note text**에 `우유 사기`를 입력하세요. **Add note**를 누르고 새로고침해도 메모가 남아 있어야 합니다. **Edit**으로 내용을 고친 다음 **Save changes**를 누르세요.

## 2. 공유 화면 한 줄 바꾸기

`notes/packages/app-ui/index.jsx`에서 `Notes`가 들어 있는 제목 줄을 찾아 다음처럼 바꿔 저장하세요.

```jsx
<Text className="text-2xl font-semibold text-foreground">오늘 할 일</Text>
```

메모 목록 위에 **오늘 할 일**이 보이고 아까 적은 메모는 그대로 남습니다. 아래 표에서 파일 경로는 모두 `notes/` 기준입니다.

| 바꾸려는 동작 | 열어 볼 파일이나 폴더 |
| --- | --- |
| 제목, 입력란, 편집 버튼 | `packages/app-ui/index.jsx` |
| 빈 메모 거부, 생성, 수정, 삭제 | `packages/features/src/notes` |
| 화면에 전달할 메모 서비스와 선택적 코어 확인 함수 | `packages/core-client/index.ts` |
| 브라우저 저장소와 화면 연결 | `apps/web/src/App.tsx` |
| 선택한 플랫폼과 기능 | `unikit.config.json` |

## 3. 다른 앱에서 확인하기

`Ctrl+C`로 웹 서버를 종료하세요. [플랫폼별 준비물](platforms.md)을 확인한 뒤 같은 터미널의 `notes` 폴더에서 한 가지를 선택하세요. 새 터미널을 열었다면 `CLI`에 `starter/bin/starter.mjs`의 절대 경로를 다시 지정하세요.

| 대상 | 처음 한 번 | 실행 |
| --- | --- | --- |
| Expo 모바일 | `node "$CLI" add mobile` | `node "$CLI" dev mobile` |
| Tauri 데스크톱 | `node "$CLI" add desktop` | `node "$CLI" dev desktop` |

Expo와 Tauri에서도 **오늘 할 일**이 보입니다. 브라우저에서 적은 메모가 보이지 않는 것은 정상입니다. 브라우저와 Tauri는 각자의 웹 저장소를 쓰고 Expo는 SQLite를 씁니다.

## 다음 실습

| 궁금한 점 | 문서 |
| --- | --- |
| 저장 버튼을 누르면 어떤 코드가 실행되나요? | [호출 흐름과 저장소 그림](architecture.md) |
| 실제 서버에 데이터를 저장하려면요? | [SQLite와 웹 API로 요청 접수 서비스 만들기](service.md) |
| 버튼 속성을 찾거나 소스를 직접 바꾸려면요? | [컴포넌트 API](api.md) · [UI 레지스트리](registry.md) |
| 기존 앱에 적용하거나 새 기능을 만들려면요? | [Starter CLI](cli.md) · [UniKit Engine](engine.md) · [MCP로 미리보기](agents.md) |
| 레거시 NSH 프로젝트를 Expo로 옮기려면요? (저장소 CLI 전용) | [Starter CLI](cli.md) · [문제 해결](troubleshooting.md) |
| Rust나 WASM 호출을 확인하려면요? | [코어만 실행하기](native.md) · [공유 화면에 연결하기](shared.md) |
| 설치된 앱에 새 버전을 보내려면요? | [업데이트 게시와 복구](updates.md) · [Cloudflare 설정](ota.md) |
| 예제와 다르게 동작하나요? | [문제 해결](troubleshooting.md) · [검증 기록](compatibility.md) |
