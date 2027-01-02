# Starter CLI 사용법

`create-unikit`은 새 앱을 만들고, `unikit`은 프로젝트를 관리하거나 별도 Engine을 실행합니다. 아래 예시는 저장소 버전의 `unikit`을 사용합니다. `unikit` 저장소 루트에서 다음 경로를 한 번 지정하세요. 그다음 `new`는 새 프로젝트를 둘 상위 폴더에서, 나머지 명령은 대상 앱의 루트에서 실행합니다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
```

## 어떤 명령으로 시작하나요?

| 현재 상태 | 명령 | 달라지는 점 |
| --- | --- | --- |
| 빈 프로젝트가 필요함 | `new my-app --no-example` | 기본 Vite React 앱 생성 |
| 공유 메모 앱이 필요함 | `new notes --shared --package-manager bun` | UniKit UI, 메모 기능, 공유 화면과 클라이언트 생성 |
| 서버 렌더링이 필요함 | `new site --web next` | Next.js App Router 사용. Tauri와 Vite+는 함께 선택할 수 없음 |
| Starter의 기존 Vite Notes 예제 | `add shared` | 공유 화면으로 전환. 레지스트리 UI는 제외 |
| 독립 Vite React 앱이 이미 있음 | `init` | 소스를 옮기지 않고 설정과 워크스페이스 추가 |
| 기존 React Native 앱을 데스크톱에서 실행하려 함 | `engine doctor` | 앱과 별도 설치한 Engine의 실행 환경 확인 |
| 레거시 NSH 프로젝트를 Expo로 이전함 | `migrate mobile --dry-run` | 바뀔 파일을 먼저 확인한 뒤 `migrate mobile`로 적용. `apps/nsh`를 `retired-mobile/`로 보관하고 Expo와 Rustra 활성화 |

`migrate mobile`은 npm `create-unikit@0.2.2`에 포함되지 않았습니다. 0.2.2를 사용한다면 위 표와 아래 명령 예시처럼 저장소 CLI에서 실행합니다.

## React Native 앱을 UniKit Engine으로 실행하기

기존 React Native 앱을 웹뷰 없이 열려면 `engine dev`를 사용하세요. [첫 메모 앱](README.md)처럼 Vite 앱을 Tauri로 열 때는 `dev desktop`을 사용합니다. Engine은 `add desktop`으로 설치되지 않으며 `unikit.config.json`도 읽지 않습니다.

먼저 [Engine 설치와 실행 가이드](engine.md)에서 앱 버전을 확인하고 macOS 로컬 패키지나 Linux 소스 빌드를 준비하세요. 앱 폴더에서 아래 명령을 실행합니다.

```sh
node "$CLI" engine doctor && node "$CLI" engine dev
```

Starter는 `UNIKIT_ENGINE_CLI`의 절대 경로를 먼저 사용합니다. 값이 없으면 앱에 설치된 `@unikit-bridge/engine`을 찾습니다. `node "$CLI" engine dev --help`로 호스트별 옵션을 확인하세요.

## 기존 앱을 보존하며 확장하기

npm 또는 Bun을 사용하는 독립 Vite React 앱에서 실행합니다. 첫 명령이 출력한 파일 목록을 확인한 뒤 적용하세요.

```sh
node "$CLI" init --dry-run --json
node "$CLI" init
node "$CLI" add mobile --dry-run --json
node "$CLI" add mobile
```

`init`은 임의의 모노레포를 변환하지 않습니다. 이 방식으로 도입한 앱에는 모바일, OTA, Rustra, Scriptca를 추가할 수 있지만 기존 웹 화면을 `add shared`로 교체하거나 Tauri를 자동 연결할 수 없습니다.

## 기능과 화면 생성하기

다음 예시는 `new`로 만든 프로젝트용입니다. `--feature`에는 먼저 만든 기능 이름을 넣으세요.

```sh
node "$CLI" g feature chat
node "$CLI" g component message --feature chat
node "$CLI" add query
node "$CLI" add zod
node "$CLI" g resource document
```

`resource`는 타입, 서비스, 저장소 계약을 만듭니다. 서버나 실제 데이터베이스를 만들지는 않습니다. 선택한 라이브러리에 따라 스키마·쿼리·스토어가 추가됩니다. 라우트, Provider와 저장소 구현은 앱에서 연결하세요.

`component`와 `screen`의 기본 대상은 DOM입니다. Expo를 추가했다면 `apps/mobile` 아래에 전용 TSX를 생성할 수 있습니다.

```sh
node "$CLI" g screen inbox --platform mobile
node "$CLI" g component counter --platform mobile
```

## 변경과 검증

- `info` 또는 `config`: 현재 프로젝트 설정을 출력합니다.
- `doctor --runtime --json`: 파일, 스크립트, 의존성 선언과 필요한 CLI 버전을 확인합니다. SDK와 기기 연결을 검사하는 명령은 아닙니다.
- `check`와 `test`: 기본 웹 프로젝트의 타입 검사와 테스트를 실행합니다. 다른 플랫폼은 [별도 실행](platforms.md)이 필요합니다.
- `migrate --toolchain vite-plus --dry-run`: Starter Vite 템플릿에서 Vite+로 바뀌는 파일을 미리 확인합니다.
- `migrate mobile --dry-run`: npm `create-unikit@0.2.2`에 없는 저장소 CLI 명령입니다. 레거시 NSH 프로젝트에서 바뀔 파일을 출력합니다. 실제 적용은 `migrate mobile`을 실행하며, `apps/nsh`를 `retired-mobile/`로 보관하고 Expo와 Rustra를 활성화합니다. 이전 전에는 다른 명령이 이 프로젝트를 거부합니다. 충돌 파일은 덮어쓰지 않으며, OTA 소스가 바뀌면 `retired-updates/`에 복사합니다. 적용 후 `codegen rustra`와 `doctor`를 실행하세요.
- `--skip-install`은 설치를, `new --skip-git`은 Git 초기화를 생략합니다. [레지스트리 방식](registry.md)은 미리보기에서도 npm과 네트워크를 사용합니다.

충돌이 나면 변경이 필요한 파일을 먼저 비교하세요. `--force`는 해당 템플릿 파일의 사용자 변경을 덮어쓸 수 있습니다. 설치만 실패했다면 [설치 복구 방법](troubleshooting.md)을 따르세요.
