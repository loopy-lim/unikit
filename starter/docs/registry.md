# 웹 버튼 소스를 직접 관리하기

`--ui registry`로 만든 Vite 웹 앱에서 버튼 구현을 프로젝트로 복사할 수 있습니다. [공유 앱](shared.md)은 패키지 방식이므로 이 경로를 사용하지 않습니다. 생성한 프로젝트 루트에서 먼저 변경 목록을 확인하세요.

```sh
node "$CLI" ui add button --dry-run
node "$CLI" ui add button
```

`apps/web`의 화면에서 다음과 같이 가져옵니다. 기존 `Action`과 화면 코드는 자동으로 바뀌지 않습니다. 생성할 때 설치를 건너뛰었다면 빌드 전에 루트에서 의존성을 설치하세요.

```tsx
import { Button } from '@/components/unikit/button';
```

## 어떤 파일이 바뀌나요?

Starter는 임시 디렉터리에서 npm으로 `shadcn@4.23.1 add --yes https://ui.ll3.kr/r/button.json`을 실행합니다. 공식 CLI가 버튼과 `utils` 의존성을 받아도 프로젝트에 반영하는 파일은 다음 둘뿐입니다.

- `apps/web/src/components/unikit/button.tsx`
- `apps/web/src/lib/utils.ts`

CLI 버전은 고정되어 있지만 공개 레지스트리의 내용은 바뀔 수 있습니다. 복사한 소스를 검토하고 버전 관리에 포함하세요.

## 미리보기와 충돌 처리

Bun 프로젝트도 미리보기와 적용에 npm과 네트워크가 필요합니다. npm 캐시에는 파일이 생길 수 있지만 워크스페이스에 패키지를 설치하거나 잠금 파일을 변경하지 않습니다. `--skip-install`도 임시 CLI 실행을 막지 않습니다.

같은 파일은 유지합니다. 한 파일이라도 충돌하면 두 파일 모두 쓰지 않습니다. `--force`는 확인 없이 덮어쓰므로 주의하세요. `--json`은 외부 CLI 로그 대신 변경 경로를 반환합니다.

Starter가 지원하는 조합은 `button`과 생성된 `components.json` 구조뿐입니다. 다른 항목, 별칭, Next.js, 네이티브 컴포넌트는 [UniKit UI 문서](https://ui.ll3.kr)를 따르세요. 실제 내려받기, 충돌, 빌드는 저장소 루트에서 다음과 같이 검사합니다.

```sh
UNIKIT_REGISTRY_LIVE=1 node --test starter/test/registry.test.mjs
```
