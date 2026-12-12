# Cloudflare OTA 상세 설정

[OTA 운영 순서](updates.md)를 먼저 읽으세요. `add ota --url https://updates.example.com`은 활성화된 네이티브 대상과 `updates/`의 Cloudflare Worker 하나를 구성합니다. 먼저 Expo, Tauri, NSH 중 하나를 추가하거나 `new`에 대상과 `--ota-url`을 함께 지정하세요. 주소는 경로 없는 HTTPS 원점이어야 하며 변경 후에는 설정을 다시 적용하고 네이티브 앱도 다시 빌드합니다.

| 대상 | 조회 경로 | 교체 범위와 검증 |
| --- | --- | --- |
| Expo | `GET /expo/manifest` | `fingerprint` 런타임이 같은 JS 번들과 에셋 |
| Tauri | `GET /tauri/latest.json` | minisign 키로 검증한 앱 전체 |
| NSH | `GET /nsh/latest.json`과 `.sig` | 업데이트 키와 루트 인증서로 검증한 QuickJS `.nshpkg` |

## 생성 파일

- `apps/mobile`: `expo-updates@58.0.23`과 `app.json`의 `runtimeVersion`, `updates.url`, `production` 채널 헤더입니다. `expo prebuild`가 플러그인을 적용하며 Expo Go에서는 무시됩니다.
- `apps/desktop`: `tauri-plugin-updater`, `tauri-plugin-process`, 임시 공개 키, `bundle.createUpdaterArtifacts`, 업데이트 권한과 `scripts/tauri.mjs`입니다. `TAURI_SIGNING_PRIVATE_KEY`가 없으면 `updates/keys/tauri.key`로 서명합니다.
- `apps/web`: `@tauri-apps/plugin-updater`, `@tauri-apps/plugin-process`, `src/updater.ts`의 `checkForUpdates`와 `installUpdate`입니다. 데스크톱 셸 밖에서는 동작하지 않습니다.
- `apps/nsh`: `nsh.json`의 `updater` 설정에 `url`, 임시 `publicKey`, `packages.roots`를 넣습니다. `updater.ts`는 `nsh/updater`를 호출하는 `checkForUpdates`, `installUpdate`를 제공합니다.
- `updates/`: Worker `src/index.js`, 테스트, `scripts/publish.mjs`, R2 연결을 선언한 `wrangler.toml`, Cloudflare 설정 README입니다.

## 운영 명령 참조

다음 명령은 **실제 계정과 설치 대상에 영향을 줍니다**. 예제 주소를 바꾸고 필요한 대상만 선택하세요. `ota keys`는 Tauri나 NSH가 있을 때 최초 한 번만 실행합니다. Worker의 `ADMIN_KEY`와 같은 값을 게시 환경의 `OTA_ADMIN_KEY`로 안전하게 지정하세요.

```sh
node "$CLI" add ota --url https://updates.example.com
node "$CLI" ota keys
(cd updates && npm run bucket && npm run deploy && npm run secret)
```

Worker 소스 변경 후에는 `node "$CLI" ota deploy`로 다시 배포합니다. 아래는 대상별 게시 예시입니다. `--dry-run`을 덧붙이면 업로드 없이 매니페스트나 릴리스를 확인합니다.

```sh
node "$CLI" build desktop
node "$CLI" ota publish tauri --notes "시작 오류 수정"
```

```sh
node "$CLI" ota publish expo --platform android
node "$CLI" ota publish expo --platform ios --channel staging
node "$CLI" ota list expo --platform android
```

```sh
node "$CLI" ota publish nsh --build 2 --version 0.1.1
node "$CLI" ota list nsh
```

`list`는 현재 ID인 `current`와 후보 `ids`를 반환합니다. [복구 절차](updates.md)에서 실제 ID로 전환하세요. `OTA_WORKER`로 업로드 주소를 덮어쓸 수 있어 `updates/`의 `npm run dev`를 대상으로 검사할 수 있습니다. `--dir`은 기존 Expo 내보내기나 Tauri 번들 디렉터리를 사용합니다. 파일명에서 아키텍처를 알 수 없을 때는 `--arch x86_64,aarch64`로 지정합니다.

## 플랫폼별 주의 사항

- Expo의 지문에는 의존성, `app.json`, 생성된 네이티브 프로젝트가 포함됩니다. 앱을 빌드한 것과 같은 소스와 네이티브 디렉터리에서 내보내세요. 다른 런타임의 업데이트는 무시됩니다.
- Tauri 개인 키는 기존 설치본이 신뢰하는 서명을 만드는 데 필요합니다. Git에 넣지 말고 CI에 `TAURI_SIGNING_PRIVATE_KEY`로 전달하세요.
- Linux AppImage는 WebKitGTK를 포함하고 자체 교체합니다. `.deb`는 시스템 WebKitGTK 4.1에 의존하며 `dpkg`와 암호 입력이 필요합니다. Windows는 NSIS를 사용하고 `bundle.targets`에 추가하면 MSI도 게시합니다. macOS는 `.app.tar.gz`입니다. 이 목록이 실제 설치 검증을 뜻하지는 않습니다.
- 100MB 요청 제한에 대비해 95MB를 넘는 파일은 Worker를 통해 64MB 단위의 R2 멀티파트로 올립니다. 같은 `OTA_ADMIN_KEY`를 사용합니다.
- `doctor`가 `tauri.conf.json`이나 `nsh.json`의 임시 공개 키를 보고하면 서명 검증이 불가능합니다. `updates/keys/nsh-*.secret`은 Git에서 제외하고 루트 키는 오프라인에 보관합니다. PATH에 CLI가 없다면 `NSH_BIN`을 지정하세요.

`starter/`에서 `UNIKIT_OTA_E2E=1 npm test`로 키, 실제 Expo 내보내기, 로컬 Worker를 검사합니다. `UNIKIT_OTA_TAURI=1` 또는 `UNIKIT_OTA_NSH=1`로 해당 대상을 추가합니다. [검증 기록](compatibility.md)
