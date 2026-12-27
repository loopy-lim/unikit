# UniKit — Starter · 포털 · MCP

[한국어 개발 문서](starter/docs/README.md) · [CLI 사용법](starter/docs/cli.md) · [플랫폼별 실행](starter/docs/platforms.md) · [문제 해결](starter/docs/troubleshooting.md)

포털의 `/docs`도 `starter/docs/`의 같은 Markdown 파일을 읽습니다. `bun run dev`로 포털을 실행한 뒤 **개발 문서**를 열어 보세요.

## 앱부터 실행하기

웹과 Expo, Tauri에서 같은 메모 화면을 실행하고, NSH에서는 같은 메모 로직을 네이티브 TSX로 렌더링한다. 데이터는 각 앱에 저장한다. 아래 명령은 이 저장소 루트에서 실행하며 아직 npm에 게시하지 않은 옵션을 사용한다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

| 하고 싶은 일 | 문서 |
| --- | --- |
| 실제 API 서버와 SQLite를 연결한 웹 서비스 만들기 | [요청 접수 실습](starter/docs/service.md) |
| 화면과 저장소의 관계, 컴포넌트별 속성과 이벤트 | [아키텍처](starter/docs/architecture.md) · [UI API](starter/docs/api.md) |
| 모바일·데스크톱 추가, 같은 Rust 호출, WASM과 NSH UI 연결 | [공유 메모 앱 실습](starter/docs/shared.md) |
| 새 프로젝트 생성·기존 Vite 앱 도입·코드 생성 | [Starter CLI](starter/README.md) |
| 지원 범위와 실제 실행 결과 확인 | [호환성](starter/docs/compatibility.md) · [설계 결정](starter/docs/decisions.md) |
| 외부 패키지와 독립 코어 선택 | [버전 조사](starter/docs/upstreams.md) · [네이티브 코어](starter/docs/native.md) |
| UI 소스 복사 및 OTA 운영 | [레지스트리](starter/docs/registry.md) · [업데이트](starter/docs/ota.md) |
| 에이전트 연결·설치 가이드 | [MCP](packages/mcp/README.md) · [플랫폼별 레시피](public/llms.txt) |

## unikit.ll3.kr — 제품 포털

홈(`/`)은 React 웹 앱에 Expo와 Tauri를 추가하는 과정을 소개한다. `/#demo`에서 제목과 색상을 바꾸면 세 브라우저 미리보기에 함께 반영된다. `/#quickstart`에서 메모 앱을 만들고 같은 프로젝트에 모바일과 데스크톱을 추가한다. `/#proof`는 별도 Markdown 편집기의 실제 실행 화면을 보여준다. `/#projects`에서 기존 앱에 추가할 도구를 비교한다. 설치 가이드(`/setup`)는 제품·실행 환경·프로젝트 상태를, MCP 연결(`/mcp`)은 클라이언트를 URL에 보존한다. 예전 `/#setup`, `/#mcp` 링크도 새 페이지로 연결된다.

| 프로젝트    | 저장소                                          | 사이트                    | 패키지                         |
| ----------- | ----------------------------------------------- | ------------------------- | ------------------------------ |
| unikit-ui   | [loopy-lim/unikit-ui](https://github.com/loopy-lim/unikit-ui)   | ui.ll3.kr        | `@unikit-bridge/ui`       |
| rustra      | [loopy-lim/unikit-bridge](https://github.com/loopy-lim/unikit-bridge) | rustra.ll3.kr   | `@unikit-bridge/rustra` · crates.io `unikit-bridge` |
| scriptca    | [loopy-lim/scriptca](https://github.com/loopy-lim/scriptca)     | scriptca.ll3.kr  | 소스 `@unikit-bridge/scriptca` · npm `@unikit-bridge/scriptcable` |

포털은 `@unikit-bridge/ui`(zinc 프리셋)를 직접 쓴다. 첫 방문 시 시스템의 밝기 설정을 따르고, 이후에는 선택한 테마를 우선한다. `public/favicon.svg`의 UniKit 로고와 `public/brand/`의 제품 아이콘은 같은 각도와 파란색 계열을 쓴다. 영문 제품명은 Syne 800, 본문은 Public Sans·시스템 한글 글꼴, 코드는 IBM Plex Mono를 쓴다.

UniKit Wide Hangul은 [도현체 원본 TTF](https://github.com/google/fonts/blob/c6f97839901e4707d3792b1c50f3f92eb66b3d2f/ofl/dohyeon/DoHyeon-Regular.ttf)의 제목용 파생본이다. 글리프와 글자 폭을 가로 127%, 글리프 높이를 82%로 조정했다. CSS로 텍스트 상자를 늘리지 않아 실제 글자 폭에 맞춰 줄이 바뀐다. [원저작권과 OFL 1.1](public/fonts/unikit-wide-hangul/OFL.txt)은 웹폰트와 함께 배포한다. 제목 문구가 바뀌면 생성 스크립트의 글자 목록을 갱신한 뒤 FontTools와 Brotli가 설치된 환경에서 다시 생성한다.

```sh
python scripts/build-heading-font.py DoHyeon-Regular.ttf
```

## Expo와 Tauri에서 같은 편집기 보기

홈의 실행 화면 섹션에서 [실제 실행 화면과 단계별 가이드](https://unikit.ll3.kr/setup?product=ui&platform=expo-tauri&mode=new)를 볼 수 있다. 예제는 포털이 아니라 [unikit-ui](https://github.com/loopy-lim/unikit-ui)에 있다. `apps/mobile`(Expo)과 `apps/desktop`(Tauri)이 `@unikit-bridge/ui/editor`를 공유하며, 문서는 각 앱에 따로 저장한다.

Git, Bun, 호환되는 Node.js와 [Tauri의 OS별 준비물](https://v2.tauri.app/start/prerequisites/)을 설치한 뒤 실행한다.

```sh
git clone --depth 1 https://github.com/loopy-lim/unikit-ui.git
cd unikit-ui
bun install --frozen-lockfile
bunx mprocs@0.9.6 --names Expo,Tauri "bun run --cwd apps/mobile start --go" "bun run --cwd apps/desktop tauri dev"
```

- **Expo:** 같은 Wi-Fi에서 [앱 SDK에 맞는 Expo Go](https://expo.dev/go)로 QR을 스캔한다. ‘새 문서’에 글을 쓰고 목록에서 다시 열어 확인한다.
- **Tauri:** 첫 Rust 빌드 뒤 열린 창에서 `.md`를 저장하고 다시 연다. Vite를 별도로 시작할 필요는 없다. 1420 포트를 바꿀 때는 `apps/desktop/vite.config.ts`와 `apps/desktop/src-tauri/tauri.conf.json`의 `devUrl`을 맞춘다.
- **종료와 진단:** mprocs 목록에서 `q`로 함께 종료한다. 한쪽만 재현하려면 루트에서 해당 따옴표 안의 명령만 실행한다. 기존 앱의 경로, 개발 빌드, 코어 연결은 설치 가이드의 ‘기존 앱에 추가’에서 확인한다.

`public/screens/`의 캡처는 unikit-ui `58e9b59`의 Android Expo Go와 Linux Tauri 창이다. 브라우저 모형이나 실시간 기기 스트림이 아니다.

### 같은 Rust 함수까지 확인하기 (Linux + Android)

[실행 환경과 준비물](packages/mcp/README.md#rust-pair-runner)을 갖춘 뒤 x86_64 에뮬레이터를 켠다. 이 저장소 루트에서 아래 명령으로 로컬 MCP를 한 번 등록한다(Claude Code 예시). `emulator-5554`는 `adb devices`에 나온 번호로 바꾼다.

```sh
bun install --frozen-lockfile && bun run --cwd packages/mcp bundle
claude mcp add unikit-rust-pair -- node "$PWD/packages/mcp/dist/index.js" --rust-pair emulator-5554
```

이제 **“Expo와 Tauri에서 같은 Rust 계산기를 실행하고 두 결과를 확인해 줘”**라고 요청한다. `run_rust_pair`가 설치 대상을 먼저 보여주고, 승인 후 `start` 한 번으로 두 앱을 빌드한다. `status`에서 두 호스트 모두 `addNumbers(42,58) = 100`이어야 `verified`다. 실패하면 중단된 단계와 빌드 로그 경로를 확인한다. 일반 MCP 연결은 그대로 읽기 전용이며, 이 예제는 Expo Go가 아닌 네이티브 APK를 사용한다.

## 구조

- React 19 + Vite 6 + Tailwind v4, 빌드 없음 수준의 가벼운 정적 배포
- bun 워크스페이스(`packages/*`)
- `src/site.ts` — 제품별 설명, 지원 환경, 설치 상태, 제품 문서와 패키지 링크.
- `src/components/LiveWorkbench.tsx` — 실제 `@unikit-bridge/ui` 컴포넌트(`Card`, `Tabs`, `Input`, `Switch`, `ToggleGroup`, `Button`, `Badge`)와 실시간 테마 프리셋·반경 전환을 직접 조작하는 워크벤치.
- `src/components/ShowcaseSections.tsx` — Android Expo Go · Linux Tauri 실측 캡처 섹션과 `Tabs` 기반 빠른 시작 명령 블록.
- `src/components/SetupPlanner.tsx` — 브라우저·서버·모바일·Tauri·NSH 중 실행 환경과 프로젝트 상태를 선택해 설치 명령 또는 연결 가이드를 본다.
- `src/components/ProjectsSection.tsx` — 제품 비교. 기존 `/#architecture` 링크도 도구 선택 탭으로 연결된다.
- `src/components/McpSection.tsx` — MCP 클라이언트 연결과 첫 요청 예시.
- `public/llms.txt` — 웹 플래너 및 MCP `plan_setup`과 같은 `packages/mcp/src/scenarios.ts`에서 생성한다. 레시피만 갱신하려면 `cd packages/mcp && bun run sync:recipes`를 실행한다.
- `packages/mcp/` — `@unikit-bridge/mcp`: 제품군 MCP 서버(기본 도구는 데이터 동봉형, 런타임
  네트워크 0). 형제 레포(unikit-ui·scriptca·rustra)의 레지스트리·llms.txt와
  포털 `src/site.ts`를 읽어 `packages/mcp`에서 `bun run sync:data`를 돌려
  `packages/mcp/src/data.ts`(레지스트리·문서 스냅샷)와 `public/llms.txt`를 재생성한다 —
  형제 체크아웃이 있는 로컬에서만 돌고, CI는 커밋된 산출물만 검증한다.
  `plan_setup`은 플랫폼·제품·프로젝트 상태별로 설치, 소스 예제, 수동 연결, 지원하지 않는 조합을 나눠 안내한다.
- `hub/` — unikit.ll3.kr 진입 워커(`unikit-hub`). dist/를 Workers Static
  Assets로 직접 서빙하고, 옛 허브의 단축 경로(`/ui`, `/scriptca`, `/rustra`
  302)를 `hub/src/index.js`가 처리한다. Pages 프로젝트는 쓰지 않는다.

## 배포

`.github/workflows/deploy.yml` — push to main → typecheck + build →
`unikit-hub` 워커 배포(자산 포함). `unikit.ll3.kr`은 워커의 Workers Custom
Domain(라우트 `custom_domain = true`)이 DNS·인증서를 관리한다.
시크릿: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

## 컴포넌트 API 갱신

`starter/docs/api.md`는 포털이 설치한 UI가 아니라 Starter의 `@unikit-bridge/ui@0.7.2` 배포 파일에서 생성합니다. 저장소 루트에서 실행하세요. 두 번째 경로는 한국어 카탈로그가 있는 UniKit UI 체크아웃입니다.

```sh
DIR=$(mktemp -d)
npm pack @unikit-bridge/ui@0.7.2 --ignore-scripts --pack-destination "$DIR"
tar xzf "$DIR/unikit-bridge-ui-0.7.2.tgz" -C "$DIR"
bun scripts/component-api.ts "$DIR/package" ../unikit-ui
```

## 로컬 개발

```sh
bun install
bun run dev        # http://localhost:5173
bun run typecheck
bun run build      # dist/
```
