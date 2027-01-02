<p align="center">
  <a href="https://unikit.ll3.kr"><img src=".github/unikit.svg" alt="UniKit — React across screens" width="100%"></a>
</p>

<p align="center">
  <a href="https://unikit.ll3.kr/#demo">화면 데모</a> ·
  <a href="https://unikit.ll3.kr/engine">UniKit Engine</a> ·
  <a href="https://unikit.ll3.kr/docs">개발 문서</a> ·
  <a href="https://unikit.ll3.kr/setup">설치 가이드</a> ·
  <a href="https://unikit.ll3.kr/mcp">MCP 연결</a>
</p>

**React 웹 앱을 확장하거나, 기존 React Native 앱을 데스크톱에서 실행하세요.** 어떤 코드를 갖고 있는지에 따라 시작점이 다릅니다.

| 지금 가진 것 | 하고 싶은 일 | 시작점 |
| --- | --- | --- |
| 새 프로젝트 | 웹에서 시작해 Expo와 Tauri로 확장하기 | [UniKit Starter](#starter로-메모-앱-만들기) |
| 기존 Vite React 앱 | 웹 코드를 옮기지 않고 Expo 추가하기 | [Starter로 기존 앱 확장](starter/docs/cli.md#기존-앱을-보존하며-확장하기) |
| 기존 React Native 앱 | 웹뷰 없이 macOS와 Linux에서 실행하기 | [UniKit Engine](#engine으로-react-native-앱-실행하기) |
| 코딩 에이전트 | 컴포넌트 소스 조회, 설치 방법 확인, 프로젝트 생성 미리보기 | [UniKit MCP](packages/mcp/README.md) |

## Starter로 메모 앱 만들기

Node.js 22.18 이상인 22.x, 24.11 이상인 24.x 또는 26 이상과 Bun을 준비하세요. `--shared`와 `engine`은 `create-unikit` 0.2.0부터 지원합니다. 아래 예제는 **저장소의 CLI**를 사용합니다. [npm으로 바로 시작하기](starter/README.md#run-shared-notes)도 가능합니다.

```sh
git clone https://github.com/loopy-lim/unikit.git
cd unikit
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

터미널에 나온 주소에서 메모를 추가하고 새로고침해 보세요. `packages/app-ui/index.jsx`에서 `Notes` 제목을 바꾸면 웹, Expo, Tauri가 모두 같은 변경을 읽습니다. **메모는 앱마다 따로 저장됩니다.**

[플랫폼별 준비물](starter/docs/platforms.md)을 확인한 뒤 `Ctrl+C`로 웹 서버를 종료하세요. 같은 터미널의 `notes` 폴더에서 원하는 대상만 추가합니다.

| 대상 | 추가 | 실행 | 공유하는 코드 |
| --- | --- | --- | --- |
| Expo | `node "$CLI" add mobile` | `node "$CLI" dev mobile` | `NotesApp` 화면과 메모 서비스 |
| Tauri | `node "$CLI" add desktop` | `node "$CLI" dev desktop` | Vite 웹 앱 전체 |

[첫 메모 앱 실습](starter/docs/README.md) · [Starter 명령 모음](starter/README.md) · [문제 해결](starter/docs/troubleshooting.md)

## Engine으로 React Native 앱 실행하기

[UniKit Engine](https://github.com/loopy-lim/unikit-engine)은 별도 저장소에서 개발하는 React Native 데스크톱 런타임입니다. 위 메모 앱을 만들거나 `unikit init`을 실행할 필요가 없습니다. `dev desktop`은 Vite 앱을 Tauri 웹뷰로 열고, `engine dev`는 React Native 앱의 진입점을 읽습니다.

Engine은 아직 npm에 공개되지 않았습니다. 먼저 운영체제에 맞는 호스트를 준비하세요.

| 환경 | 준비 방법 | `engine dev` 동작 |
| --- | --- | --- |
| macOS 26 이상 · Apple Silicon | [로컬 패키지 만들기](https://github.com/loopy-lim/unikit-engine/blob/main/docs/macos.md) 후 앱에 `.tgz` 설치 | Hermes로 번들을 한 번 실행 |
| Linux x86_64 | [Skia 기본 경로 준비](https://github.com/loopy-lim/unikit-engine/blob/main/docs/skia.md) 후 `UNIKIT_ENGINE_CLI`에 `bin/unikit-engine.mjs`의 절대 경로 지정 | Skia 호스트로 번들을 만들고 변경 파일을 감시해 다시 불러옴 |

Windows는 아직 범용 앱 호스트가 아니라 ABI 검사와 카운터 예제만 제공합니다. macOS와 Linux에서도 앱이 쓰는 네이티브 모듈에 따라 데스크톱 구현이 필요할 수 있습니다.

`unikit` 저장소 루트에서 시작해 의존성을 설치한 **신뢰하는 bare React Native 앱**으로 이동하세요. `doctor`가 앱 이름, 진입점, 의존성 버전과 호스트 경로를 출력하는지 확인합니다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
cd /absolute/path/to/MyReactNativeApp
node "$CLI" engine doctor && node "$CLI" engine dev
```

[Engine 제품 페이지](https://unikit.ll3.kr/engine) · [설치와 버전 요구 사항](starter/docs/engine.md) · [플랫폼별 검증 범위](https://github.com/loopy-lim/unikit-engine/blob/main/STATUS.md)

## 같은 편집기, 두 실행 화면

아래는 메모 앱과 별개인 [UniKit UI 편집기 예제](https://github.com/loopy-lim/unikit-ui/tree/58e9b59)입니다. 두 앱이 `@unikit-bridge/ui/editor`를 공유합니다. 이미지를 누르면 실제 실행 화면을 원본 크기로 볼 수 있습니다.

<table>
  <tr><th width="28%">Android · Expo Go</th><th>Linux · Tauri</th></tr>
  <tr>
    <td><a href="public/screens/expo-markdown.webp"><img src="public/screens/expo-markdown.webp" alt="Expo Go에서 연 UniKit Markdown 문서"></a></td>
    <td><a href="public/screens/tauri-markdown.webp"><img src="public/screens/tauri-markdown.webp" alt="Tauri에서 파일 열기와 저장을 지원하는 UniKit Markdown 편집기"></a></td>
  </tr>
</table>

<details>
<summary>Expo와 Tauri 편집기를 함께 실행하기</summary>

Git, Bun, 호환되는 Node.js와 [Tauri 준비물](https://v2.tauri.app/start/prerequisites/)을 설치한 뒤 작업 디렉터리에서 실행하세요.

```sh
git clone --depth 1 https://github.com/loopy-lim/unikit-ui.git
cd unikit-ui
bun install --frozen-lockfile
bunx mprocs@0.9.6 --names Expo,Tauri "bun run --cwd apps/mobile start --go" "bun run --cwd apps/desktop tauri dev"
```

같은 Wi-Fi에 연결한 기기에서 [SDK에 맞는 Expo Go](https://expo.dev/go)로 QR 코드를 스캔하세요. 모바일에서는 새 문서를 목록에서 다시 열고, 데스크톱에서는 `.md` 파일을 저장하고 다시 열어 보세요. Tauri가 Vite도 시작합니다. `mprocs` 목록에서 `q`로 종료합니다.

[편집기 설치 가이드](https://unikit.ll3.kr/setup?product=ui&platform=expo-tauri&mode=new) · [별도 Rust 계산기 검증 실습](packages/mcp/README.md#rust-pair-runner)

</details>

## 개발 가이드

| 작업 | 문서와 소스 |
| --- | --- |
| 화면에서 저장소까지 호출 따라가기 | [아키텍처](starter/docs/architecture.md) · [SQLite와 웹 API 실습](starter/docs/service.md) |
| 웹과 React Native에서 같은 컴포넌트 쓰기 | [UniKit UI](https://ui.ll3.kr) · [컴포넌트 API](starter/docs/api.md) · [소스 복사](starter/docs/registry.md) |
| Rust 함수 또는 TypeScript 코어 호출하기 | [Rustra](https://rustra.ll3.kr) · [Scriptca](https://scriptca.ll3.kr) · [독립 실행](starter/docs/native.md) · [공유 화면에 연결](starter/docs/shared.md) |
| 배포한 앱 업데이트하기 | [OTA 게시와 복구](starter/docs/updates.md) · [Cloudflare 설정](starter/docs/ota.md) |
| 기존 NSH 프로젝트를 Expo로 이전하기 | [이전 안내](starter/README.md#migrate-a-retired-native-workspace) · [CLI](starter/docs/cli.md) |
| 도입 전 제약 확인하기 | [호환성](starter/docs/compatibility.md) · [설계 결정](starter/docs/decisions.md) · [패키지 조사](starter/docs/upstreams.md) |

## 포털 개발하기

`unikit` 저장소 루트에서 실행하세요. `bun run dev`는 메모 앱이 아니라 [제품 포털](https://unikit.ll3.kr)의 개발 서버를 시작합니다. `/docs`는 [starter/docs](starter/docs)의 Markdown을 그대로 읽습니다.

```sh
bun install --frozen-lockfile
bun run dev
```

| 변경할 내용 | 위치 |
| --- | --- |
| 홈 데모와 실행 화면 | [SharedDemo.tsx](src/components/SharedDemo.tsx) · [ShowcaseSections.tsx](src/components/ShowcaseSections.tsx) |
| 제품 비교와 설치 안내 | [site.ts](src/site.ts) · [SetupPlanner.tsx](src/components/SetupPlanner.tsx) |
| 문서 목차와 렌더링 | [docs.ts](src/docs.ts) · [DocsPage.tsx](src/components/DocsPage.tsx) |
| MCP와 포털이 공유하는 설치 절차 | [scenarios.ts](packages/mcp/src/scenarios.ts) · [llms.txt](public/llms.txt) · [데이터 갱신](packages/mcp/README.md#regenerate-bundled-data) |

<details>
<summary>검사와 배포 경로</summary>

```sh
bun run typecheck
bun test src/guide-links.test.js src/docs.test.js hub/src/index.test.js
bun run --cwd packages/mcp typecheck
bun run --cwd packages/mcp smoke
bun run build
(cd starter && npm test)
```

`main`에 푸시하면 [배포 워크플로](.github/workflows/deploy.yml)가 포털과 MCP를 검사하고 `dist/`를 Cloudflare Worker `unikit-hub`에 배포합니다. [Worker](hub/src/index.js)는 `/ui`, `/rustra`, `/scriptca`도 리디렉션합니다. `unikit.ll3.kr`은 Workers Custom Domain이며 배포에는 `CLOUDFLARE_API_TOKEN`과 `CLOUDFLARE_ACCOUNT_ID`가 필요합니다.

</details>

<details>
<summary>컴포넌트 API와 제목 글꼴 다시 만들기</summary>

[컴포넌트 API](starter/docs/api.md)는 포털에 설치된 버전이 아니라 공유 템플릿(`--shared`)의 `@unikit-bridge/ui@0.7.2`에서 생성합니다. 기본 Vite·모바일 템플릿은 `0.6.0`을 사용하며 전체 고정 버전은 [패키지 버전과 소스 조사](starter/docs/upstreams.md)에 정리합니다. 두 번째 경로에는 한국어 카탈로그가 있는 UniKit UI 저장소를 지정하세요.

```sh
DIR=$(mktemp -d)
npm pack @unikit-bridge/ui@0.7.2 --ignore-scripts --pack-destination "$DIR"
tar xzf "$DIR/unikit-bridge-ui-0.7.2.tgz" -C "$DIR"
bun scripts/component-api.ts "$DIR/package" ../unikit-ui
```

UniKit Wide Hangul은 [도현체 원본 TTF](https://github.com/google/fonts/blob/c6f97839901e4707d3792b1c50f3f92eb66b3d2f/ofl/dohyeon/DoHyeon-Regular.ttf)의 글리프와 글자 폭을 가로 127%, 글리프 높이를 82%로 조정한 제목용 글꼴입니다. [원저작권과 OFL 1.1](public/fonts/unikit-wide-hangul/OFL.txt)을 함께 배포합니다. 제목을 바꾸면 [생성 스크립트](scripts/build-heading-font.py)의 글자 목록을 갱신한 뒤 FontTools와 Brotli가 설치된 환경에서 실행하세요.

```sh
python scripts/build-heading-font.py DoHyeon-Regular.ttf
```

</details>
