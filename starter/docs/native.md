# 네이티브 코어를 독립 실행하기

화면을 연결하기 전에 Rust 또는 TypeScript 코어만 빌드하고 반환값을 확인할 수 있습니다. `add rustra`와 `add scriptca`는 `native/` 아래에 독립 프로젝트를 만듭니다. 기본 템플릿에서는 웹 앱이 이 패키지를 가져오지 않습니다. Expo JSI, Tauri IPC, 웹·Tauri WASM을 쓰려면 [공유 앱 연결](shared.md)을 참고하세요.

아래 템플릿 버전은 재현성을 위한 고정값입니다. 최신 공개 패키지는 [패키지 조사](upstreams.md)를 참고하세요.

## 준비와 실행

메인 앱이 npm을 사용하더라도 코어 예제에는 Bun이 필요합니다. Rustra는 Cargo와 Rust 1.88 이상, Scriptcable은 호스트에 맞는 `scriptc` 실행 파일과 런타임, 네이티브 컴파일러와 링커가 필요합니다. 첫 빌드는 네트워크를 사용할 수 있습니다. Linux x64에서 Bun 1.4.3, Rust 1.100, clang 23으로 확인했습니다.

추가한 코어에 해당하는 명령을 생성 프로젝트 루트에서 실행합니다.

```sh
(cd native/rustra && bun install && bun run start)
```

`native/rustra/src/lib.rs`의 `echo`가 `hello from TypeScript`를 반환하면 성공입니다. `start`는 PATH에서 `unikit`을 찾지 않고 고정된 Rustra 0.13.0 패키지의 CLI를 호출합니다. Rust 스키마와 TS 클라이언트를 만든 뒤 Rust 실행 파일을 빌드합니다. Bun에서 실행한 `src/index.ts`가 생성된 **Node 프로세스 전송 방식**을 사용합니다. 브라우저 호출은 아닙니다.

```sh
(cd native/scriptca && bun install && bun run build && bun run start)
```

`native/scriptca/src/core.ts`의 내보낸 함수에서 `@unikit-bridge/scriptcable@0.1.1`이 계약을 추론합니다. `build`가 코어를 컴파일하고 `.scriptcable/generated`를 생성해 `@unikit-bridge/scriptcable-client`를 로컬 `node_modules`에 연결합니다. Bun에서 실행한 결과는 `{"sum":42,"hi":"hello, bun"}`입니다. 함수 선언을 바꾸거나 다시 설치했다면 빌드를 반복하세요. 생성 코드는 수정하지 않습니다.

첫 설치·빌드 후 각 코어의 `bun.lock`과 Rustra의 `Cargo.lock`을 버전 관리에 포함하세요.

## 템플릿 재현과 검증

깨끗한 임시 디렉터리에서 공개 패키지만으로 원본 예제를 생성할 수 있습니다.

```sh
bunx --bun --package @unikit-bridge/rustra@0.13.0 unikit init rustra --host node
bunx --bun --package @unikit-bridge/scriptcable@0.1.1 scriptcable init scriptca --host bun
```

`starter/native/templates/`는 이 결과를 UTF-8 `.tpl` 파일로 관리합니다. Rustra JS와 Cargo는 0.13.0, Scriptcable과 컴파일러는 각각 0.1.1과 0.4.12로 고정합니다. 임시 `.scriptcable/generated`와 `file:` 의존성은 템플릿에서 빼고 실제 빌드가 생성한 클라이언트를 사용합니다. [패키지 조사](upstreams.md)에서 버전 차이를 확인하세요.

```sh
UNIKIT_NATIVE_E2E=1 node --test starter/test/native.test.mjs
```

저장소 루트에서 실행하면 두 소비자 앱을 생성하고 설치·빌드한 뒤 반환값까지 확인합니다. 플래그가 없으면 템플릿 선택과 버전만 검사합니다. `/tmp` 공간이 부족하면 여유가 있는 디스크에 `TMPDIR`을 지정하세요.

새 프로젝트는 `bunx --bun @unikit-bridge/scriptca@0.1.2 init demo --host bun`으로 시작할 수 있습니다. 새 CLI는 `scriptca`이고 생성 경로는 `.scriptca/generated`입니다. 기존 템플릿과는 생성 경로와 패키지 이름이 달라 의존성 이름만 교체하면 안 됩니다.

독립 실행 성공은 기기 연결을 보장하지 않습니다. Rustra 0.13.0의 `init`에는 Tauri 호스트가 없습니다. 대상별 코드 생성, 네이티브 빌드, 실제 앱에서의 호출을 별도로 확인하세요.
