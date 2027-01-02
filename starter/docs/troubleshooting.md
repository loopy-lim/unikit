# 문제 해결

기존 React Native 앱에서 `engine` 명령이 실패하면 [Engine 실행 환경과 문제 해결](engine.md)을 확인하세요. 아래 진단 명령은 Starter 프로젝트용입니다.

먼저 `unikit.config.json`이 있는 프로젝트 루트에서 현재 구성과 도구를 확인하세요. 새 터미널에서 작업 중이면 `CLI`를 저장소의 `starter/bin/starter.mjs` 절대 경로로 다시 지정합니다.

```sh
node "$CLI" info
node "$CLI" doctor --runtime --json
```

`missing`은 누락된 파일, `issues`는 설정이나 의존성 문제, `tools`는 실행한 도구의 버전입니다. 진단을 통과해도 기기 연결, SDK, 서명이나 실제 코어 호출까지 검증된 것은 아닙니다.

## 명령과 설치

- **`Legacy project: preview unikit migrate mobile --dry-run before migrating`가 표시됩니다.** 0.1.x NSH 프로젝트입니다. 프로젝트를 백업하고 `migrate mobile --dry-run`으로 바뀔 파일을 확인한 뒤 `migrate mobile`을 실행합니다. 이 명령은 npm `create-unikit@0.2.2`에 없으므로 해당 버전에서는 [저장소 CLI](README.md)에서 실행합니다. `retired-mobile/`과 필요 시 `retired-updates/`를 검토하고 `codegen rustra`, `doctor`를 실행하세요.
- **`--shared`를 인식하지 않습니다.** npm `create-unikit@0.1.0`이나 이전 Rustra의 `unikit` 실행 파일을 사용하고 있지 않은지 확인하세요. [저장소 CLI로 시작](README.md)하면 이름 충돌을 피할 수 있습니다.
- **앱 생성 중 설치가 실패했습니다.** 파일이 이미 생성됐다면 `new`를 반복하지 마세요. 설정의 `packageManager`에 따라 루트에서 `bun install` 또는 `npm install`을 다시 실행합니다. `native/rustra`와 `native/scriptca`는 활성화한 디렉터리에서 각각 `bun install`이 필요합니다.
- **`Conflict`가 표시됩니다.** 변경하려는 파일을 직접 수정한 상태입니다. `--dry-run --json`으로 범위를 확인하고 작업을 백업한 뒤 수동으로 병합하세요. `--force`는 병합 기능이 아닙니다.

## 화면과 코어

- **브라우저에서 Rust 확인 버튼이 없습니다.** Rustra는 브라우저에서 직접 실행되지 않습니다. `--shared` 앱에서 데스크톱과 Rustra를 추가하고 `dev desktop`으로 실행하세요. 브라우저에서 실행하는 코어는 Scriptca의 WASM입니다.
- **Expo에서 Rust 모듈을 찾지 못합니다.** Bun 기반 공유 앱인지 확인하세요. `codegen rustra`로 모듈을 생성한 뒤 개발용 네이티브 앱을 다시 빌드합니다. Expo Go나 JS 새로고침만으로는 모듈이 추가되지 않습니다.
- **`contract hash mismatch`가 표시됩니다.** 스키마와 설치된 네이티브 바이너리의 조합을 확인하세요. 같은 소스에서 코드 생성, Rust 빌드, 네이티브 앱 설치를 다시 진행합니다. 계약 검사를 끄지 마세요.
- **WASM을 찾지 못합니다.** `native/scriptca`의 의존성과 Zig 0.13.0을 확인하고 `codegen scriptca`를 실행하세요. 브라우저 개발자 도구에서 `.wasm` 응답이 HTML이 아닌지 확인합니다. 정상 예제 결과는 `Scriptca: 42`입니다.

## 업데이트

- **공개 키가 임시 값입니다.** 최초 설정이라면 `ota keys`를 실행하세요. 기존 배포 앱이라면 새 키를 만들기 전에 원래 서명 키를 복원해야 합니다.
- **Expo가 업데이트를 받지 않습니다.** 설치된 앱과 게시 번들의 플랫폼, 채널, 런타임 버전을 비교하세요. Expo Go는 이 설정을 사용하지 않습니다.

해결되지 않으면 [검증 기록](compatibility.md)에서 해당 운영체제와 동작이 실제로 검증됐는지 확인하세요. 오류를 공유할 때는 토큰과 개인 키를 제외하고 실행한 명령, 실패 단계, 도구 버전을 함께 기록하세요.
