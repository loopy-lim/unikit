# React Native 앱을 UniKit Engine으로 실행하기

이미 만든 **bare React Native 앱**을 macOS나 Linux에서 웹뷰 없이 엽니다. 새 프로젝트나 `unikit.config.json`은 필요 없습니다. Vite로 만든 웹 앱을 데스크톱 창에서 열려면 [Tauri 실행 방법](platforms.md)을 따르세요. Windows는 아직 범용 앱 호스트가 아니라 ABI 검사와 카운터 예제만 제공합니다.

## 앱과 호스트 확인하기

[UniKit Engine](https://github.com/loopy-lim/unikit-engine)은 npm에 아직 공개되지 않았습니다. 아래 두 방법 중 **현재 컴퓨터에 맞는 하나만** 선택하세요. 빌드에 쓰는 앱과 설정은 내 계정 권한으로 실행되므로 신뢰하는 프로젝트만 여세요.

| 확인 대상 | 현재 기준 |
| --- | --- |
| Node.js | 22.13 이상인 22.x, 24.3 이상인 24.x 또는 26 이상 |
| 앱 패키지 | React 19.3.0 · React Native 0.89.1 |
| 번들러 | Metro 0.88.2 · `@react-native/metro-config` 0.89.1 |
| 앱 이름 | `app.json`의 `name`. 파일이 없으면 `package.json`의 `name` |
| 진입점 | `package.json`의 `main` 또는 `index` |

앱 폴더에서 의존성을 설치한 후 다음 명령으로 실제 설치 버전을 비교하세요.

```sh
npm ls react react-native metro @react-native/metro-config
```

## macOS에서 로컬 패키지 설치하기

macOS 26 이상, Apple Silicon용입니다. 이미 `.tgz`를 받았다면 빌드는 생략하세요. 직접 만들려면 [Xcode와 빌드 도구](https://github.com/loopy-lim/unikit-engine/blob/main/docs/macos.md#런타임-패키지-만들기)를 준비한 후 앱 바깥에서 실행합니다.

```sh
git clone https://github.com/loopy-lim/unikit-engine.git
cd unikit-engine
brew install cmake folly glog fmt
bun run pack:macos
```

새 터미널에서 **앱 폴더**를 열고 `.build/macos/`에 생성된 패키지의 실제 경로를 넣으세요.

```sh
npm install -D /absolute/path/to/unikit-engine/.build/macos/unikit-bridge-engine-0.1.0-alpha.0.tgz
npx unikit-engine doctor && npx unikit-engine dev
```

기본 호스트는 Hermes와 Rustra를 사용합니다. 앱 창이 열리면 첫 화면과 입력을 확인하세요. `dev`는 번들을 한 번 실행합니다. 소스를 수정한 뒤에는 창을 닫고 다시 실행하세요.

## Linux에서 소스 빌드하기

Linux x86_64에서 Bun, rustup, Clang·LLD 23과 시스템 개발 라이브러리를 준비합니다. 빌드와 자동 부트스트랩은 [Linux Skia 기본 경로](https://github.com/loopy-lim/unikit-engine/blob/main/docs/skia.md)를 확인하세요. 앱 폴더와 별개로 다음 명령을 실행하세요.

```sh
git clone https://github.com/loopy-lim/unikit-engine.git
cd unikit-engine
bun run skia:linux
export UNIKIT_ENGINE_CLI="$PWD/bin/unikit-engine.mjs"
```

기본 엔진은 단일 프로세스 Skia 호스트입니다. `bun run skia:linux`가 필요한 Skia 바이너리와 헤더를 준비하고 `unikit-skia`를 빌드합니다. 처음 한 번은 `dev`가 빠진 호스트를 자동으로 준비합니다. [Linux Skia 기본 경로](https://github.com/loopy-lim/unikit-engine/blob/main/docs/skia.md)

같은 터미널에서 앱 폴더로 이동하세요. 이후에는 빌드를 반복하지 않고 CLI의 절대 경로만 다시 지정하면 됩니다.

```sh
cd /absolute/path/to/MyReactNativeApp
"$UNIKIT_ENGINE_CLI" doctor && "$UNIKIT_ENGINE_CLI" dev
```

`doctor`는 준비 상태만 읽으므로 첫 실행 전에는 호스트나 SDK가 없다고 표시할 수 있습니다. 앱 창을 연 뒤 컴포넌트의 글자를 바꿔 저장하면 Skia 호스트가 번들을 다시 만들고 창을 자동으로 다시 불러옵니다. `Ctrl+R`로 수동 리로드할 수 있습니다. 기존 Metro와 Fast Refresh 경로가 필요하면 [Linux legacy 안내](https://github.com/loopy-lim/unikit-engine/blob/main/docs/linux.md)의 `bun run bootstrap`과 `bun run runtime:build`로 별도 빌드한 뒤 `--engine legacy`를 지정하세요.

## Starter에서 같은 명령 실행하기

Engine을 준비한 뒤 앱 폴더에서 `npx --package=create-unikit@0.2.2 unikit engine doctor`로 설치를 확인할 수 있습니다. [저장소의 Starter CLI](cli.md)를 사용한다면 아래처럼 절대 경로를 지정하세요.

```sh
CLI=/absolute/path/to/unikit/starter/bin/starter.mjs
node "$CLI" engine doctor && node "$CLI" engine dev
```

Starter는 `UNIKIT_ENGINE_CLI`가 있으면 그 경로를 먼저 쓰고, 없으면 앱에 설치된 `@unikit-bridge/engine`을 찾습니다. Engine을 자동으로 설치하지 않습니다. `engine` 뒤의 인수와 종료 코드를 그대로 전달합니다.

## 빌드와 재실행

앱 창을 닫고 같은 터미널에서 실행합니다. `run`은 마지막으로 성공한 빌드를 사용하므로 소스가 바뀌었다면 `build`부터 다시 실행하세요.

```sh
node "$CLI" engine build
node "$CLI" engine run
```

- **macOS:** `build`는 `.app`, `package`는 `.dmg`를 만듭니다. 로컬 검사용 서명이며 Apple 공증은 받지 않았습니다. [앱 패키징과 서명](https://github.com/loopy-lim/unikit-engine/blob/main/docs/macos.md)
- **Linux:** `build`는 현재 소스의 번들과 로컬 실행 산출물을 만듭니다. 다른 컴퓨터로 옮기려면 `package`로 앱 폴더를 만들고, Linux x64 설치 파일은 `installer`로 `.run` 파일을 만듭니다. [Linux Skia 패키징](https://github.com/loopy-lim/unikit-engine/blob/main/docs/skia.md) · [Linux 설치 파일](https://github.com/loopy-lim/unikit-engine/blob/main/docs/linux-installer.md)

## 실행이 안 될 때

- **다른 CLI가 실행됩니다.** 앱에 설치한 패키지를 쓰려면 `unset UNIKIT_ENGINE_CLI`를 실행하세요. 소스 빌드라면 환경 변수가 `bin/unikit-engine.mjs`의 절대 경로인지 확인하세요.
- **앱 등록명이나 진입점이 다릅니다.** `node "$CLI" engine doctor --app MyApp --entry index.js`로 검사하고 `dev`에도 같은 옵션을 전달하세요.
- **검사를 통과했지만 창이 뜨지 않습니다.** `doctor`는 버전과 경로를 검사합니다. 그래픽 세션과 앱에서 사용하는 네이티브 모듈은 별도로 확인하세요. iOS·Android 전용 모듈은 데스크톱에서 구현이 필요할 수 있습니다.
- **다른 OS를 지정할 수 없습니다.** `--platform`은 에뮬레이터가 아닙니다. Windows는 아직 범용 앱 호스트가 아닙니다. [지원 범위와 검증 기록](https://github.com/loopy-lim/unikit-engine/blob/main/STATUS.md)
