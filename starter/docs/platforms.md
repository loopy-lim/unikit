# 플랫폼별 실행과 빌드

[첫 메모 앱](README.md)을 만든 뒤 `notes` 루트에서 **필요한 대상만** 추가하세요. 앱별 저장소는 독립적입니다. 각 앱에서 메모를 만들고 다시 열어 확인하세요.

## 모바일 · Expo

```sh
node "$CLI" add mobile
node "$CLI" dev mobile
```

Expo 개발 서버가 시작되면 프로젝트의 Expo SDK와 호환되는 클라이언트에서 엽니다. `dev mobile`만으로 APK가 설치되지는 않습니다.

네이티브 앱을 빌드하려면 Android는 Android SDK와 JDK, iOS는 macOS와 Xcode, CocoaPods가 필요합니다. **대상에 해당하는 명령 하나만** 실행하세요.

```sh
(cd apps/mobile && bun run android)
```

```sh
(cd apps/mobile && bun run ios)
```

`build mobile`은 Android용 JS 번들을 내보냅니다. Expo Go에는 직접 만든 Rust 모듈을 넣을 수 없습니다. Rustra를 추가했다면 먼저 [JSI 코드 생성](shared.md)을 마친 뒤 네이티브 앱을 다시 빌드하세요.

## 데스크톱 · Tauri

Rust와 [운영체제별 Tauri 준비물](https://v2.tauri.app/start/prerequisites/)을 설치하세요. 이 구성은 Starter의 Vite 앱을 웹뷰에 표시합니다.

```sh
node "$CLI" add desktop
node "$CLI" dev desktop
```

Tauri가 웹 개발 서버도 시작합니다. 기본 주소는 `http://localhost:1420`입니다. OTA를 켜기 전의 `build desktop`은 로컬 실행 파일을 만듭니다. 서명된 업데이트 파일은 [OTA 준비](updates.md) 후 빌드하세요.

## 네이티브 TSX · NSH

[NSH 0.8.1](https://nsh.dev/) CLI와 대상 호스트를 설치합니다. React Native, Tauri 또는 브라우저를 실행하는 방식과 다릅니다.

```sh
nsh --version
node "$CLI" add nsh
(cd apps/nsh && nsh check && nsh build --release)
node "$CLI" dev nsh
```

`apps/nsh/App.tsx`가 화면을 그립니다. `--shared` 예제에서는 `@starter/features/notes`를 직접 사용합니다. NSH용 UniKit 테마와 버튼이 필요하다면 [로컬 UI 패키지 연결](shared.md)을 진행하세요. 카탈로그의 62종 예시가 모두 패키지로 제공되는 것은 아닙니다.

## 여러 대상 함께 실행하기

```sh
node "$CLI" doctor --runtime --json
node "$CLI" dev all
```

여러 프로세스가 필요하면 `mprocs`가 실행됩니다. 목록에서 대상별 로그를 보고 `q`로 종료합니다. Tauri가 포함되면 별도 웹 서버를 중복 실행하지 않습니다. 각 대상이 따로 동작하는지 확인하려면 `dev web`, `dev mobile`, `dev desktop`, `dev nsh` 중 하나를 실행하세요.

`build all`은 활성 대상을 순서대로 빌드하고 첫 실패에서 중단합니다. 다른 운영체제의 설치 파일까지 한 번에 만드는 명령은 아닙니다. [어디까지 검증했는지 확인하기](compatibility.md)
