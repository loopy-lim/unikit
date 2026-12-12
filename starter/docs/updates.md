# OTA 업데이트 운영

OTA는 이미 설치된 앱에 새 버전을 전달하는 기능입니다. 처음 설치할 네이티브 앱은 직접 빌드해야 합니다. Starter는 `updates/`에 Cloudflare Worker와 R2 저장소 설정을 만듭니다.

| 대상 | 바뀌는 내용 | 새 네이티브 빌드가 필요한 경우 |
| --- | --- | --- |
| Expo | JS 번들과 에셋 | 네이티브 모듈이나 런타임 버전 변경 |
| Tauri | 서명된 데스크톱 앱 전체 | 업데이트 파일을 만들 때마다 |
| NSH | 서명된 QuickJS 패키지 | 호스트 기능이나 신뢰 키 변경 |

## 1. 주소와 키 준비하기

`mobile`, `desktop`, `nsh` 중 적어도 하나를 추가한 프로젝트에서 실행합니다. 예제 주소는 소유한 HTTPS 주소로 바꾸세요. 경로, 쿼리, 인증 정보는 넣지 않습니다.

```sh
node "$CLI" add ota --url https://updates.example.com --dry-run
```

파일 목록을 확인한 뒤 `--dry-run` 없이 적용하세요. Tauri 또는 NSH를 사용하면 첫 배포 빌드 전에 다음 명령으로 서명 키를 생성합니다.

```sh
node "$CLI" ota keys
node "$CLI" doctor --json
```

업데이트 주소와 공개 키는 앱에 포함됩니다. 주소를 나중에 변경하면 앱도 다시 빌드해야 합니다. Tauri 개인 키를 잃으면 기존 앱이 새 서명을 신뢰할 수 없습니다. `updates/keys/`의 개인 키와 `OTA_ADMIN_KEY`를 Git에 넣지 말고, NSH 루트 키는 오프라인으로 보관하세요.

## 2. 배포 전에 확인하기

`updates/README.md`에서 버킷 이름, Worker 주소와 도메인 설정을 확인합니다. 버킷 생성, Worker 배포, 시크릿 설정은 실제 Cloudflare 계정을 변경하므로 대상 계정을 먼저 확인하세요. Worker의 `ADMIN_KEY`와 게시 환경의 `OTA_ADMIN_KEY`는 같은 값입니다. 앱에는 이 값을 넣지 않습니다.

아래 예시는 업로드하지 않고 게시할 내용을 확인합니다. `--dry-run`이어도 로컬에서 번들을 내보내거나 서명 파일을 만들 수 있습니다. 활성화한 플랫폼에 해당하는 명령만 실행하세요.

```sh
node "$CLI" ota publish expo --platform android --dry-run
```

```sh
node "$CLI" build desktop
node "$CLI" ota publish tauri --dry-run
```

```sh
node "$CLI" ota publish nsh --build 2 --version 0.1.1 --dry-run
```

## 3. 게시와 복구

검토한 명령에서 `--dry-run`을 제거하면 원격 저장소에 게시합니다. 게시 후에는 실제 설치 앱에서 새 버전을 내려받고 재시작했는지 확인하세요. Worker가 파일을 반환한 것만으로 설치가 검증되지는 않습니다.

- **Expo:** `ota list expo --platform android`로 ID를 확인하고 `ota activate expo --platform android --id <ID>`로 같은 런타임의 이전 버전을 지정합니다. iOS는 `--platform ios`를 사용합니다.
- **NSH:** `ota list nsh`로 빌드를 확인하고 `ota activate nsh --id <빌드번호>`로 피드의 현재 버전을 바꿉니다. 서버에서 버전을 변경하는 것과 기기가 다운그레이드를 허용하는 것은 별개입니다.
- **Tauri:** Expo·NSH용 `activate`를 사용하지 않습니다. 이전 코드를 복구한 더 높은 버전의 앱을 빌드하고 기존 키로 서명해 게시합니다.

[플랫폼별 엔드포인트와 빌드 설정](ota.md) · [실제 검증 범위](compatibility.md)
