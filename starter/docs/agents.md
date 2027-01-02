# MCP로 프로젝트 미리보기

설치 절차만 알고 싶으면 기본 MCP 서버를 사용하세요. 프로젝트 파일을 만들고 싶으면 저장소에서 서버를 빌드하고, 작업할 상위 디렉터리를 명시해야 합니다.

## 읽기 전용으로 연결하기

Claude Code에서는 다음 명령으로 연결합니다. 다른 클라이언트에서는 `npx`를 실행 파일로, `-y`와 `@unikit-bridge/mcp`를 인자로 지정하세요.

```sh
claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp
claude mcp list
```

기본 도구는 패키지에 들어 있는 문서와 컴포넌트를 조회합니다. 설치 명령을 생성해도 자동으로 실행하지 않습니다.

- `plan_setup`: 실행 환경, 제품, 신규·기존 앱 여부에 맞는 도입 절차
- `get_docs`: 제품별 문서와 제한 사항
- `search_items`, `view_item`: UI 검색, 소스와 사용 예제 조회
- `get_install_command`: 패키지 설치 또는 소스 복사 명령 조회

## 저장소 버전으로 연결하기

최신 `shared` 옵션이 필요하다면 다음 명령을 `unikit` 저장소 루트에서 실행하세요. `--starter-root`에는 신뢰할 수 있는 전용 디렉터리의 절대 경로를 지정합니다.

```sh
bun install --frozen-lockfile
bun run --cwd packages/mcp bundle
mkdir -p "$HOME/unikit-workspaces"
claude mcp add unikit-local -- node "$PWD/packages/mcp/dist/index.js" --starter-root "$HOME/unikit-workspaces"
```

`starter_new`에 다음 인자를 전달하면 생성할 파일 목록이 반환됩니다. 이 단계에서는 `notes` 디렉터리가 생기지 않습니다.

```json
{
  "project": "notes",
  "shared": true,
  "packageManager": "bun",
  "mobile": true,
  "desktop": true,
  "mode": "preview"
}
```

파일을 확인한 뒤 `mode`를 `apply`로 바꾸고 클라이언트가 보여 주는 명령과 경로를 확인해 승인하세요. 승인 폼을 지원하지 않는 클라이언트에서는 미리보기만 사용하고 [CLI](cli.md)로 적용합니다.

## 적용 후 실행하기

```sh
cd "$HOME/unikit-workspaces/notes"
bun install
bun run dev
```

기존 Starter 앱을 확장할 때는 `starter_add`에 `project`, `integration`, `mode`를 전달하세요. 예를 들어 `integration`을 `rustra`로 지정하면 Rust 코어 추가를 미리 볼 수 있습니다. MCP는 의존성 설치와 Git 초기화를 하지 않습니다. `migrate mobile`은 MCP 도구에서 실행하지 않으며 [저장소 CLI](cli.md)에서 실행합니다. 네이티브 코어는 해당 `native/` 하위 디렉터리에서도 `bun install`을 실행하고 [코드 생성 단계](shared.md)를 진행하세요.
