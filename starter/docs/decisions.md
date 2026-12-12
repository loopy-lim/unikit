# 설계 결정 기록

## 4. 화면은 공유하고 실행 환경은 분리한다

`--shared`는 One처럼 각 앱이 하나의 React 화면에 클라이언트를 전달합니다. 클라이언트는 메모 서비스와 선택적 코어 확인 함수를 제공합니다. NSH는 React 없이 기능 모듈만 가져옵니다. [아키텍처](architecture.md)에서 저장과 코어 호출 경로를 비교할 수 있습니다.

Tauri 2.12.5와 Rustra 0.13.0의 `tauri` 기능이 고정한 2.11.6은 버전이 맞지 않습니다. 웹뷰에서 임의의 명령을 받는 대신 앱이 `echo`만 노출합니다. Expo JSI는 생성된 워크스페이스 모듈을 사용하며 계약 검사를 생략하지 않습니다. [빌드 조건](shared.md)

## 1. Starter를 독립 패키지로 유지한다

기존 저장소는 포털과 MCP의 `packages/*` 워크스페이스입니다. `starter/`를 분리하면 설치, 잠금 파일, 릴리스 주기를 따로 관리할 수 있습니다. 하나의 ESM 패키지 `create-unikit`이 생성용 `create-unikit`과 유지보수용 `unikit`을 제공합니다. npm의 동명 `unikit` 패키지는 다른 제품입니다. Rustra 소스는 `rustra`를 쓰지만 이전 0.13.0은 같은 `unikit` 이름을 쓰므로 생성한 소비자는 패키지 진입점을 직접 호출합니다.

Commander 15.1.0, CAC 7.1.1, Clack 1.9.0을 검토했으나 현재 문법에는 Node의 `parseArgs`와 `readline/promises`로 충분합니다. 플러그인 대신 고정된 템플릿, 파일 목록, 명시적 패키지 내보내기를 사용합니다. 변경 계획과 설치를 분리하고 사용자 코드를 기본적으로 덮어쓰지 않습니다. 레지스트리 미리보기의 임시 작업은 [별도 규칙](registry.md)을 따릅니다.

구현 순서는 설정과 안전한 생성, Vite·Vite+와 기능 생성, 플랫폼 진입점, 네이티브 코어입니다. 각 단계에서 템플릿 자체가 아니라 설치한 패키지가 생성한 앱을 검사합니다. 마이그레이션은 검증한 조합만 지원하고, 어댑터가 없는 대상은 거부합니다.

## 2. 하나의 Worker가 OTA를 제공한다

Expo와 Tauri에 별도의 호스팅 서비스를 두지 않고 R2 버킷 앞에 JavaScript Worker를 둡니다. Worker 자체에는 빌드 단계나 외부 의존성이 없습니다. 메모리 버킷과 `wrangler dev`로 검사합니다. 게시자는 인증된 관리 경로와 공유 비밀을 사용합니다. 요청 크기 제한을 넘는 파일은 같은 경로를 통해 R2 멀티파트로 올리므로 게시 환경에는 Wrangler 자격 증명이 필요하지 않습니다.

검증한 버전은 `expo-updates@58.0.23`, `tauri-plugin-updater` 2.14.1, Tauri CLI 2.13.0입니다. 키 생성과 번들 내보내기는 공식 CLI에 맡깁니다. `expo export`가 매니페스트를 만들지 않기 때문에 Starter가 Metro 에셋 이름과 일치하는 키, base64url SHA-256 해시로 작성합니다. `ota.url`은 네이티브 바이너리에 포함되므로 주소를 바꾸면 모든 대상의 설정을 갱신하고 다시 빌드해야 합니다.

## 3. NSH는 독립적인 선택 대상으로 둔다

NSH는 iOS·Android·macOS·Windows·Linux용 TSX 앱 하나를 `apps/nsh/`에 둡니다. `platforms.nsh: "nsh"`로 기록하며 웹, Expo, Tauri와 함께 사용할 수 있습니다. Next.js와 기존 Vite 프로젝트에도 추가할 수 있습니다. 호스트별 실제 검증 여부는 [검증 기록](compatibility.md)을 참고하세요.

OTA는 같은 Worker에 `/nsh/latest.json`과 서명 파일, 채널별 `/nsh/<channel>/latest.json`, `/nsh/releases/<build>/<file>`을 추가합니다. 서명 형식을 다시 구현하지 않고 공식 `nsh`의 `keygen`, `certify`, `publish`, `update-manifest`에 키 생성·인증서 발급·패키징·서명을 맡깁니다.
