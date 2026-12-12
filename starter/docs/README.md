# 첫 메모 앱 실행하기

UniKit Starter는 React 웹 앱에서 시작해 필요한 플랫폼을 하나씩 추가하는 CLI입니다. 이 예제에서는 브라우저에서 메모를 저장한 다음, 같은 화면을 Expo와 Tauri에서 사용합니다. NSH는 같은 메모 로직을 쓰되 화면은 네이티브 TSX로 그립니다.

> 이 문서는 **저장소 버전** 기준입니다. npm의 `create-unikit@0.1.0`에는 `--shared`와 `add nsh-ui`가 없습니다. 아래 명령은 macOS·Linux 셸에서 실행하세요.

## 1. 웹에서 시작하기

Node.js 22.18 이상인 22.x, 24.11 이상인 24.x 또는 26 이상과 Bun을 준비하세요. 웹만 시작할 때는 Rust, Android SDK, Xcode가 필요하지 않습니다.

`unikit` 저장소 루트에서 실행하세요. `CLI`에 절대 경로를 저장하므로 프로젝트로 이동한 뒤에도 같은 명령을 쓸 수 있습니다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

터미널에 표시된 주소를 열고 **Note text**에 메모를 입력한 다음 **Add note**를 누르세요. 새로고침한 뒤에도 메모가 남고, **Edit**과 **Delete**가 동작하면 첫 실행이 끝났습니다.

## 2. 파일이 어디에 생겼나요?

- `apps/web/src/App.tsx`에서 브라우저용 클라이언트를 화면에 전달합니다.
- `packages/app-ui/index.jsx`에서 입력란과 메모 목록을 수정합니다. Expo와 Tauri도 이 화면을 씁니다.
- `packages/features/src/notes`에서 빈 메모를 거부하는 규칙과 생성·수정·삭제 동작을 관리합니다.
- `packages/core-client`에서 화면이 사용할 메모 서비스와 선택적 코어 확인 함수를 정의합니다.
- `unikit.config.json`은 선택한 플랫폼과 기능을 기록합니다. 의존성 버전까지 재현하려면 잠금 파일도 보관하세요.

## 3. 다음 작업 선택하기

개발 서버를 `Ctrl+C`로 종료하고 같은 터미널에서 이어서 실행하세요. 새 터미널이라면 `CLI`를 다시 지정해야 합니다.

| 하고 싶은 일 | 읽을 문서 |
| --- | --- |
| 한 화면이 플랫폼별 저장소를 사용하는 구조 보기 | [아키텍처와 호출 흐름](architecture.md) |
| SQLite와 웹 API로 요청 접수 서비스 만들기 | [단계별 서비스 실습](service.md) |
| UI의 속성, 이벤트, 타입과 가져오기 경로 찾기 | [컴포넌트 API](api.md) |
| 기존 Vite 앱을 유지하거나 새 기능 만들기 | [CLI 사용법](cli.md) |
| Android·iOS·데스크톱·NSH에서 실행하기 | [플랫폼별 실행](platforms.md) |
| Rustra, Scriptca, NSH용 UniKit UI 연결하기 | [공유 화면과 코어 연결](shared.md) |
| 에이전트로 파일 변경 전 미리보기 | [MCP 사용법](agents.md) |
| 업데이트 서버 준비와 이전 버전 복구 | [OTA 운영](updates.md) |
| 빌드 오류, 실행 환경, 지원 범위 확인 | [문제 해결](troubleshooting.md) · [검증 기록](compatibility.md) |

**코드를 공유해도 데이터가 동기화되지는 않습니다.** 브라우저와 Tauri는 각자의 웹 저장소, Expo는 SQLite, NSH는 자체 저장소를 사용합니다. 포털의 Markdown 편집기와 Rust 계산기는 이 메모 앱과는 별도 예제입니다.
