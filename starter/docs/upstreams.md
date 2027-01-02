# 패키지 버전과 소스 조사

현재 설치 방법은 [UniKit UI](https://ui.ll3.kr/docs), [rustra](https://rustra.ll3.kr/docs/README), [scriptca](https://scriptca.ll3.kr/docs?topic=quickstart), [Engine](engine.md) 문서를 참고하세요.

## 현재 공개 버전

**2027-01-02 확인:** npm에서 `@unikit-bridge/ui@0.9.0`, `@unikit-bridge/rustra@0.19.0`, `@unikit-bridge/scriptca@0.1.2`를 받을 수 있습니다. 새 Rustra 프로젝트는 `add(20, 22)`로 `42`를 출력하고 Rust 코어는 crates.io `unikit-bridge@0.14.0`을 사용합니다. Tauri 호스트는 Tauri 2.13.1과 Rust 1.92 이상이 필요합니다.

Starter 템플릿은 재현성을 위해 위 최신 버전과 다른 고정 버전을 사용합니다. 공유 앱은 [공유 메모 앱](shared.md), 독립 코어 템플릿은 [네이티브 코어](native.md)에서 확인하세요.

## Starter 고정 버전

| 템플릿 | 고정 버전 |
| --- | --- |
| 공유 앱 UI (`--shared`) | `@unikit-bridge/ui@0.7.2` |
| 기본 Vite·모바일 UI | `@unikit-bridge/ui@0.6.0` |
| 공유 모바일 Rustra (Bun JSI) | `@unikit-bridge/rustra@0.15.0` |
| 독립 Rustra (`native/rustra`) | `@unikit-bridge/rustra@0.13.0` · Cargo `unikit-bridge = "=0.13.0"` |
| 독립 Scriptca (`native/scriptca`) | `@unikit-bridge/scriptcable@0.1.1` · `scriptc@0.4.12` |

## 이전 확인 기록

**2026-12-12 확인:** npm에는 UI 0.7.2와 Rustra 0.15.0이 게시되어 있습니다. `bunx --bun @unikit-bridge/rustra@0.15.0 init my-core --host node --setup`은 crates.io `unikit-bridge` 0.13.0과 함께 `hello from TypeScript`를 반환했습니다. `@unikit-bridge/scriptca`는 여전히 404를 반환했습니다.

## 초기 조사 기록 (2026-12-02 UTC)

아래는 당시 공개 레지스트리와 압축 파일을 대조한 기록입니다. 소스 링크는 당시 커밋으로 고정했습니다. 제품별 검사 명령은 별도 체크아웃에서 재현하는 방법이며 [Starter 생성 앱의 검증 결과](compatibility.md)와 다릅니다.

### UniKit UI: 패키지와 소스 복사

- 당시 [npm 0.6.0](https://registry.npmjs.org/@unikit-bridge/ui/0.6.0)의 웹 조합은 `@unikit-bridge/ui@0.6.0 class-variance-authority clsx tailwind-merge`와 React, React DOM, 선택한 컴포넌트의 피어 의존성입니다. `Button`, `Card`, `UnikitThemeProvider`는 루트에서, `./primitives`, `./chart`, `./editor`, `./behaviors`, `./motion`은 별도 진입점에서 가져옵니다. 앱 생성 CLI는 아닙니다. `bunx shadcn@latest add https://ui.ll3.kr/r/button.json`은 소스를 복사하며 에디터 엔진을 설치하지 않습니다.
- [배포 파일](https://registry.npmjs.org/@unikit-bridge/ui/-/ui-0.6.0.tgz)의 루트는 `./src/index.ts`입니다. `./primitives`는 `react-native` 조건이면 `native.tsx`, 기본은 `web.tsx`입니다. React와 React DOM은 18·19, RN은 0.81 이상, Uniwind는 1.13 이상입니다. npm에서 선택 사항인 DOM, 아이콘, 네이티브·에디터 피어도 실제 진입점에 따라 필요합니다. TS/TSX를 변환하고 Vite와 Tauri 웹뷰에서는 `react-native` 조건을 켜지 마세요.
- [설치 안내](https://github.com/loopy-lim/unikit-ui/blob/58e9b59c46bcc4075c9ee7d27f095c2f7d7e1ca3/docs/install.en.md)의 웹 구성은 Tailwind v4, 토큰 CSS, `web:` 변형과 CSS 파일 기준 설치된 `src`를 가리키는 `@source`입니다. Next는 패키지 변환, 네이티브는 Metro·Uniwind 설정, CSS 진입점과 네이티브 아이콘이 필요합니다. 안내서의 React 19·Strict DOM 지침과 당시 npm 허용 범위는 다릅니다. 같은 API가 모든 상호작용이나 shadcn과의 동등성을 보장하지 않습니다.
- [원본 저장소](https://github.com/loopy-lim/unikit-ui/blob/58e9b59c46bcc4075c9ee7d27f095c2f7d7e1ca3/package.json)에서는 Bun 1.4.4 이상으로 `bun install`, `bun run typecheck`, `bun run test`를 실행합니다. `apps/web`의 `bun run build`와 `apps/expo`의 `bun x expo export --platform web`은 기기 조작이나 Vite+ 검사가 아닙니다.

### Rustra: Rust 스키마에서 클라이언트 생성

- 당시 [npm 0.13.0](https://registry.npmjs.org/@unikit-bridge/rustra/0.13.0), [Cargo 본체](https://index.crates.io/un/ik/unikit-bridge)와 [매크로](https://index.crates.io/un/ik/unikit-bridge-macros) 0.13.0이 공개되어 있었습니다. 두 크레이트는 철회되지 않았고 Rust 1.88 이상이 필요했습니다. [당시 개발 브랜치](https://github.com/loopy-lim/unikit-bridge/blob/fa6d25dc584235040a4ce13952e63b20236d687f/packages/rustra/package.json)의 npm 버전은 0.14.0이었습니다.
- `bun add @unikit-bridge/rustra@0.13.0`과 Cargo의 `unikit-bridge = "=0.13.0"`을 함께 사용합니다. 이 버전의 실행 파일은 `rustra`가 아닌 `unikit`입니다. [init 구현](https://github.com/loopy-lim/unikit-bridge/blob/83351f77ca8774c6f8b533307d7c8d4ab4ebfb0e/packages/rustra/src/cli/cli-init.ts)은 `node`, `bun`, `react-native`를 받습니다. `/tauri`를 내보내더라도 `--host tauri`는 지원하지 않습니다.
- `#[bridge_type]`과 `#[command]`로 입출력과 핸들러를 선언합니다. Rust 측에서 `schema.json`을 만든 뒤 Rustra의 `unikit codegen --config unikit.json`으로 클라이언트를 생성합니다. 직접 추측한 `invoke` 대신 생성된 명령을 가져오세요. 공개 경로는 `/node`, `/bun`, `/react-native`, `/tauri`, `/react`, `/testing`, `/vite`, `/cli` 등입니다. Node 최소 버전 18, 선택적 RN 피어 0.76 이상은 네이티브 도구 요구 사항과 별개입니다.
- [호스트 호환표](https://github.com/loopy-lim/unikit-bridge/blob/fa6d25dc584235040a4ce13952e63b20236d687f/docs/compatibility-matrix.md)에서 Node 프로세스·네이티브, Bun FFI, Tauri IPC, RN JSI를 구분하세요. Vite 플러그인만으로는 브라우저가 Rust를 실행할 수 없습니다. RN은 개발 빌드와 모듈 등록, Tauri는 셸에 명령 등록이 필요합니다.
- [원본 스크립트](https://github.com/loopy-lim/unikit-bridge/blob/fa6d25dc584235040a4ce13952e63b20236d687f/package.json)는 `bun run build`, `bun run test`, `bun run test:runtime:crud`, `bun run test:runtime:tauri`입니다. [예제](https://github.com/loopy-lim/unikit-bridge/tree/fa6d25dc584235040a4ce13952e63b20236d687f/examples)의 `crud`, `tauri-calculator`, `react-native-calculator`와 Android·iOS 소비자 검사를 참고하세요. 소스 테스트와 게시된 패키지의 실제 호출은 별개입니다.

### Scriptca: 게시된 이름과 변경된 이름 구분

[새 npm 이름](https://registry.npmjs.org/@unikit-bridge/scriptca)은 조사 당시 404였습니다. `bun add -d @unikit-bridge/scriptcable@0.1.1`로 설치하는 실행 파일은 `scriptcable`입니다. [v0.1.1 태그](https://github.com/loopy-lim/scriptca/blob/76c8d4276857e3c41b9e9371415f9d29cab741f8/packages/scriptcable/package.json)와 [npm 파일](https://registry.npmjs.org/@unikit-bridge/scriptcable/-/scriptcable-0.1.1.tgz)이 일치했습니다. [이름 변경](https://github.com/loopy-lim/scriptca/commit/dae263d) 후에도 [소스 버전](https://github.com/loopy-lim/scriptca/blob/1f43a1f003efe6481dd5e08cc1785c46949856d8/packages/scriptca/package.json)은 0.1.1이지만 실행 파일, 설정, 생성 패키지와 출력 경로가 달라 별칭으로 대체할 수 없습니다.

당시 npm 무결성 값은 `sha512-tFXcEznbnkwnOgQIsSqg+BsaiWBpLibUHVivpELW1IZjFc9k+wKcdLUIgHebyQXQbeoGoSZTXbs599iAJChf5g==`입니다. [GitHub 릴리스 API](https://api.github.com/repos/loopy-lim/scriptca/releases)는 빈 배열이었습니다. 태그 v0.1.0과 v0.1.1은 있었지만 첨부 파일은 없었습니다. npm 패키지는 앱의 WASM 바이너리가 아니며 [scriptc 릴리스](https://github.com/vercel-labs/scriptc/releases)는 컴파일러입니다.

- [기존 Vite 예제](https://github.com/loopy-lim/scriptca/tree/76c8d4276857e3c41b9e9371415f9d29cab741f8/examples/vite-app)는 `scriptcable.json`과 `scriptcable build --target both --hosts browser,node`로 `.scriptcable`을 생성합니다. `@unikit-bridge/scriptcable/vite` 플러그인, 최상위 await용 ES2022, 도구 의존성 최적화 제외를 설정합니다. 직접 가져온 TS 코어를 컴파일 결과로 전환하는 검사와 `loadWasmModule`·`createMinimalWasi`로 `calculator.wasm`의 `add(20, 22)`를 호출하는 검사는 별개입니다. `scriptc`와 `@scriptc/runtime-wasm32-wasi`는 `^0.4.12`입니다. 소비자에 `workspace:*`를 복사하지 마세요.
- [변경된 소스](https://github.com/loopy-lim/scriptca/blob/1f43a1f003efe6481dd5e08cc1785c46949856d8/README.md)는 `scriptca init`, `scriptca build`, `scriptca doctor`, `scriptca.json`, `.scriptca/generated`, `@unikit-bridge/scriptca-client`를 사용합니다. `/vite`, `/next`, `/webpack`, `/expo`, `/tauri`, `/react-native`, `/node`, `/bun`, `/core/wasm` 등을 내보냅니다. `@scriptca/*`는 내부 워크스페이스입니다. 게시 전에는 명시적인 소스 빌드가 필요합니다.
- CLI는 Bun 1.2 이상, Node 클라이언트는 Node 24 이상이 필요합니다. 네이티브는 clang/cc 또는 Zig, WASM은 Zig 0.13.x, WASI 런타임과 브라우저 ABI가 필요합니다. 도구 자동 설치에 네트워크를 사용할 수 있습니다. 숫자·불리언·문자열·바이트 배열 등 지원하는 타입만 추론합니다. 기본 빌드는 네이티브입니다. Expo·RN은 네이티브 연결, Tauri는 셸 연결이 필요하며 웹뷰 WASM과 다릅니다.
- [원본 저장소](https://github.com/loopy-lim/scriptca/blob/1f43a1f003efe6481dd5e08cc1785c46949856d8/package.json)에서 `bun install`, `bun run build`, `bun run typecheck`, `bun run test`를 실행합니다. 태그의 Vite 예제에서는 `bun run test:wasm`, `bun run test:dropin`, `bun run build`를 실행합니다. [릴리스 워크플로](https://github.com/loopy-lim/scriptca/blob/1f43a1f003efe6481dd5e08cc1785c46949856d8/.github/workflows/release.yml)의 패키지 소비자 검사만으로 게시나 Starter 실행을 입증할 수는 없습니다.
