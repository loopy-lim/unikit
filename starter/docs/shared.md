# 공유 메모 앱: 한 화면과 호스트별 코어

`--shared`는 이 저장소의 Starter에서 제공하는 Vite Notes 구성이다. npm `create-unikit@0.1.0`에는 없다. Node 22.18+, 24.11+ 또는 26+, Bun이 필요하다. 아래 명령은 저장소 루트에서 시작한다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

메모를 추가하고 새로고침한 뒤 수정·삭제해 본다. 기존 Starter Vite Notes 프로젝트라면 `node "$CLI" add shared --dry-run --json`으로 변경될 화면과 의존성을 먼저 확인하고 `node "$CLI" add shared`로 적용한다. 기존 소스를 임의로 덮어쓰지 않는다. `init`으로 가져온 앱, Next.js, 레지스트리 UI에는 이 전환을 적용하지 않는다.

## 코드의 경계

| 위치 | 책임 |
| --- | --- |
| `packages/features/src/notes` | 메모 CRUD 규칙, 저장소와 ID 생성기 계약 |
| `packages/core-client` | `createClient(notes, verify?)`로 앱에 주입할 클라이언트 구성 |
| `packages/app-ui` | 하나의 React `NotesApp`으로 입력, 목록, 편집, 삭제 및 선택적 코어 확인 |
| `apps/web` | 브라우저 저장소. Tauri에서도 이 화면을 사용 |
| `apps/mobile` | Expo Router, SQLite, 선택적 Rustra JSI |
| `apps/nsh` | NSH TSX와 Storage. React를 가져오지 않고 메모 규칙만 공유 |

One과 같이 화면에는 클라이언트를 주입한다. **메모 저장은 기기별로 독립적**이다. 아래 Rust와 WASM 호출은 연결을 확인하는 예제이며 메모를 Rust DB로 옮기거나 기기 간 동기화하지 않는다.

## 필요한 플랫폼만 추가

```sh
node "$CLI" add mobile
node "$CLI" add desktop
node "$CLI" add nsh
node "$CLI" g screen compose --platform mobile
node "$CLI" g component counter --platform nsh
node "$CLI" doctor --runtime --json
```

`dev all`은 선택한 패키지 관리자로 `mprocs@0.9.6`을 실행해 여러 대상을 실행한다. Tauri를 선택한 경우 브라우저에서도 `http://localhost:1420`을 열면 된다. `build all`은 순서대로 실행하고 첫 실패에서 멈춘다. Tauri가 웹 빌드를 포함하며 모바일 산출물은 APK가 아닌 Android JS 번들이다. `doctor --runtime`은 활성 대상에 따라 패키지 관리자·Bun·Cargo·NSH 버전을 조회한다. SDK, NDK, 서명 상태는 별도로 확인해야 한다.

## Rustra와 Scriptca 연결

```sh
node "$CLI" add rustra
node "$CLI" add scriptca
node "$CLI" codegen
node "$CLI" dev desktop
```

- **Rustra**: Rust ≥1.88과 Cargo를 설치한다. `native/rustra`의 Rust 크레이트와 독립 Node 예제는 0.13.0을 유지한다. Tauri 2.12.5에서는 `unikit-bridge` 0.13.0의 Tauri 기능이 요구하는 2.11.6을 섞지 않고 앱 명령 `echo`만 `Package::invoke_json`에 전달한다. 웹뷰에서 **Check core**를 누르면 `Rustra: hello from TypeScript`가 보인다. 일반 브라우저에는 IPC를 노출하지 않는다.
- **Expo + Rustra**: Bun 워크스페이스에서만 모바일 JSI를 생성한다. `codegen rustra`는 독립 코어 외에 모바일용 Rustra CLI 0.15.0으로 `apps/mobile/generated`와 `modules/unikit-bridge`를 만들고 Bun 워크스페이스와 의존성을 갱신한다. 생성 코드는 직접 수정하지 않는다. 새로 빌드할 때는 `apps/mobile`에서 `bun run android` 또는 `bun run ios`를 사용한다. Android는 `cargo-ndk`, `x86_64-linux-android`와 `aarch64-linux-android` Rust 타깃, Android SDK·NDK가 필요하다. Expo Go로는 실행할 수 없다. 스키마 변경 후에는 코드 생성과 앱 빌드 모두 다시 실행한다. 이 조합을 새로 생성하면 Bun이 기본값이며 명시적인 npm 선택은 거부한다.
- **Scriptca**: 현재 npm 배포명은 `@unikit-bridge/scriptcable@0.1.1`이다. Bun, 네이티브 컴파일러와 Zig 0.13.0을 준비한다. 웹 개발·빌드 때 Bun 네이티브 라이브러리와 브라우저용 WASM을 함께 만든다. `Check core`에서 `Scriptca: 42`를 확인한다. Tauri에서도 이 호출은 WASM이고 Expo 및 NSH에는 자동 연결되지 않는다.
- **Bun 패치**: `patches/`의 버전별 패치는 Xcode 26.0에서 ExpoModulesJSI의 Swift 컴파일 문제와 Android에서 `cargo ndk`가 외부 크레이트를 찾지 못하는 문제를 해결한다. 패치 파일과 잠금 파일을 같이 관리한다.

## NSH 테마와 버튼

`add nsh`는 독립 NSH 앱을 만든다. `@unikit-bridge/ui/nsh`는 npm UI 0.7.2에 없는 소스 진입점이다. 해당 진입점이 있는 신뢰할 수 있는 `unikit-ui` 체크아웃에서 `packages/unikit`으로 이동해 `bun pm pack`을 실행한다. 생성된 압축 파일을 **생성 프로젝트의** `vendor/unikit-ui.tgz`로 복사한 뒤 실행한다.

```sh
node "$CLI" add nsh-ui --dry-run
node "$CLI" add nsh-ui
(cd apps/nsh && nsh check && nsh build --release)
node "$CLI" dev nsh
```

NSH 0.8.1 기준 `applyTheme()`과 `Button`을 사용한다. 기존 React 컴포넌트 전체를 NSH로 변환하지 않는다. `vendor/unikit-ui.tgz`는 다른 개발 환경에서도 설치할 수 있도록 보존한다. [OTA](ota.md)를 켜려면 앱별 빌드 전 업데이트 주소와 서명 키부터 설정한다.
