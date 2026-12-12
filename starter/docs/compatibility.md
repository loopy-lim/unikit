# 호환성과 실제 검증 기록

## 공유 메모 앱 · 2026-12-12

[공유 템플릿](shared.md)을 선택한 로컬 체크아웃의 결과입니다. npm CLI 0.1.0의 기능이 아닙니다. **검증 범위는 표에 적힌 동작에 한정됩니다.**

| 대상 | 확인한 동작 | 확인하지 않은 범위 |
| --- | --- | --- |
| Vite + UI 0.7.2 | Chromium에서 생성 → 새로고침 → 수정 → 삭제. Scriptcable 브라우저 WASM 결과 42 | 클라우드 동기화 없음 |
| Android Expo 릴리스 | x86_64 에뮬레이터에서 프로세스 재시작 후 메모 유지. 별도 JSI 빌드에서 `Rustra: hello from TypeScript`. arm64 전환 후 Rust 정적 라이브러리 생성 | 실기기와 arm64 앱 실행. Expo Go는 JSI 미지원 |
| Linux Tauri 릴리스 | WebKitGTK 창의 Check core에서 Rustra echo와 Scriptca 42 확인 | 앱 명령과 WASM을 사용함. Scriptca 네이티브 라이브러리 호출은 아님 |
| iOS 시뮬레이터 | Xcode 26.0 x86_64 앱에 별도로 내보낸 Expo iOS 번들을 넣어 제목, 입력, 추가 버튼과 안전 영역 확인 | 일반 Xcode 번들링 정체. iOS JSI와 메모 CRUD 미검증 |
| NSH 0.8.1 | 로컬 UI 압축 파일을 npm·Bun으로 설치. `nsh check`, 릴리스 바이트코드 빌드, 메모 저장 테스트 통과 | npm UI 0.7.2에 `/nsh` 없음. 기기별 실행은 별도 |
| OTA | 로컬 Worker에서 Expo 내보내기, Tauri 서명 산출물, NSH 서명 검증과 롤백 | 실제 배포, 원격 배포 전환, 기기 설치 |

## 기존 독립 템플릿 · 2026-12-02

Linux x64, Node 26.13.0, npm 11.20.0, Bun 1.4.3, Cargo 1.100.0 기준입니다. OTA 항목은 12월 6일과 8일에 추가했습니다. 아래의 미지원 항목은 **당시 독립 템플릿** 기준이며 위의 선택적 공유 구성과 구분하세요.

| 생성 앱 또는 작업 | 결과와 한계 |
| --- | --- |
| Vite 8.4.1 + React 19.3.1 | 빈 앱과 메모 앱의 npm 설치, 타입 검사, Vitest, 프로덕션 빌드. Chromium에서 재로딩 포함 CRUD 확인 |
| Vite+ 1.8.0 | 별도 번들러 없이 `vp dev`, `vp check`, `vp test`, `vp build`, Chromium CRUD 확인 |
| Vite·Vite+ + UI 0.6.0 | Tailwind와 npm DOM 버튼, 브라우저 조작, 프로덕션 빌드 확인. npm과 Bun 소비자 테스트 포함 |
| 소스 복사형 UI | 공식 shadcn CLI로 임시 프로젝트에 버튼을 내려받고 Vite에서 타입 검사와 빌드 완료. 다른 항목 미지원 |
| Next.js 16.4.6 | UI와 메모 포함 여부를 조합한 네 가지 npm 앱에서 설치·타입 검사·테스트·빌드 확인. 브라우저 하이드레이션과 Bun 미검증 |
| Expo SDK 58 + Router + UI | Metro Android 내보내기, x86_64 릴리스 APK, 접근성 트리, 생성 → 프로세스 재시작 → 유지 → 수정 → 삭제 확인. 전체 ABI 임시 빌드는 용량 초과 후 디스크에서 에뮬레이터 ABI만 재빌드. iOS·실기기 미검증 |
| Tauri 2 + UI | Linux에서 `tauri build --no-bundle` 후 GTK Broadway 접근성 트리에서 Notes, Note text, Add note 확인. EditableText가 없어 편집 자동화 중단. CRUD 미검증 |
| Rustra 0.13.0 | 독립 Node 프로세스 클라이언트를 Bun으로 실행해 `hello from TypeScript` 확인. 당시 Expo·Tauri 바인딩 미지원 |
| Scriptcable 0.1.1 | Bun 네이티브에서 `sum=42`, `hi="hello, bun"` 확인. 당시 Vite WASM 미지원. 성능 비교 결과 아님 |
| 웹·모바일·데스크톱·코어 공존 | 하나의 프로젝트에서 Android와 Linux 빌드, 두 독립 코어 호출과 진단 성공. 앱 내부 호출은 당시 미검증 |
| Vite → Vite+와 기능 생성 | CLI 압축 파일 설치 후 UI, chat, 컴포넌트, Query, Zustand, Zod, document 리소스 생성과 전환, 검사·테스트·빌드·진단 완료. 사용자 변경 보존, 반복 추가, 미리보기, 경로·심볼릭 링크 거부와 복구도 검사 |
| 기존 Vite 도입 | 테스트 앱에서 `init` 후 `add mobile --skip-install`로 소스와 사용자 스크립트 보존. 임의 모노레포 변환은 미지원 |
| Expo OTA · 12월 6일 | SDK 58의 `expo-updates runtimeversion:resolve`와 `expo export` 후 관리 경로로 업로드. 로컬 R2 기반 `wrangler dev`와 Node 환경에서 매니페스트·번들·에셋을 다시 읽고 SHA-256 해시와 MD5 키 확인. 기기 실행·iOS·실배포 미검증 |
| Tauri OTA · 12월 6일 | CLI 2.13.0의 `tauri signer generate`로 공개 키 적용. `notes_0.1.0_amd64.AppImage`와 `.sig` 생성, `latest.json`과 파일 바이트 일치 확인. 108MB AppImage는 멀티파트, 4.6MB `.deb`는 빌드·서명 확인. 설치, 앱 내부 확인, `dpkg`, `.rpm`, Windows·macOS 미검증 |
| NSH OTA · 12월 8일 | 0.8.1에서 빈 앱과 메모 앱의 QuickJS 빌드, `resolve.alias`, 루트·릴리스·업데이트 키와 인증서 생성, `nsh.json` 반영, `.nshpkg`와 `latest.json` 서명·업로드, 다운로드 후 `nsh verify --root`와 `ota activate nsh` 롤백 확인. 기기 다운로드·실배포 미검증 |
| macOS·Windows | CI 설정만 확인. 기기·설치·서명·릴리스 미검증 |

## 재현하기

저장소 루트에서 시작합니다. 독립 템플릿에는 `--example`을, 공유 템플릿에는 `--shared --package-manager bun`을 사용합니다.

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --example --mobile expo --desktop tauri --ui unikit --no-interactive --skip-git
cd notes
node "$CLI" build
node "$CLI" build mobile
node "$CLI" build desktop
```

Android SDK를 설치하고 `ANDROID_HOME`을 설정한 뒤 다음 명령을 실행하세요. APK를 x86_64 에뮬레이터에 설치해 화면과 재시작 후 저장을 검사합니다. `dev desktop`은 디스플레이가 필요합니다. 설치를 생략했다면 각 `native/` 소비자에서도 Bun으로 설치하세요.

```sh
(cd apps/mobile && npx expo prebuild --platform android --no-install)
(cd apps/mobile/android && ./gradlew assembleRelease -PreactNativeArchitectures=x86_64)
```

OTA는 프로젝트 생성 시 `--ota-url https://updates.example.com`을 함께 지정합니다. 별도로 저장소 루트에서 `UNIKIT_OTA_E2E=1 node --test starter/test/ota.test.mjs`를 실행하세요. `UNIKIT_OTA_TAURI=1`은 데스크톱 빌드를 추가합니다. 실제 Worker 런타임 검사는 로컬 `wrangler dev`와 테스트 전용 `ADMIN_KEY`를 사용합니다.

## 출시 전 남은 작업

- 패키지 소유권, 이름, 라이선스, CI를 재확인해야 합니다. CLI 자체에는 런타임 npm 의존성이 없지만 생성 앱에는 선택한 도구가 필요합니다.
- 코드 생성기와 호스트 버전을 맞추고 네이티브 실패·이벤트·해제, 브라우저 WASM 동등성, 실기기와 운영체제별 설치를 별도로 검증해야 합니다.
- 실제 R2와 Worker, Expo 기기 업데이트·코드 서명, Tauri 앱 내 업데이트, 단계별 배포가 남았습니다.
- 임의 버전 간 업그레이드, pnpm·Yarn, Uniwind Pro, 전체 레지스트리, 파일·클립보드, 테마 전환, 추가 렌더러는 보장하지 않습니다.
- 운영체제 간 잠금 파일 재현, 모든 번들러의 React 중복 검사, 전체 모노레포 작업 스케줄링, Vite+ 도구 동등성, 프로세스 강제 종료 후 복구는 미검증입니다.
