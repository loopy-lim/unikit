# unikit.ll3.kr — UniKit 패밀리 포털

ll3.kr 툴체인 패밀리를 안내하는 정적 사이트. 세 프로젝트의 소개·배포
사이트·패키지 링크와 제품별 데모는 홈(`/`)에서 비교한다. 설치 가이드(`/setup`)는 제품·실행 환경·프로젝트 상태를, MCP 연결(`/mcp`)은 클라이언트를 URL에 보존한다. 예전 `/#setup`, `/#mcp` 링크도 새 페이지로 연결된다.

| 프로젝트    | 저장소                                          | 사이트                    | 패키지                         |
| ----------- | ----------------------------------------------- | ------------------------- | ------------------------------ |
| unikit-ui   | [loopy-lim/unikit-ui](https://github.com/loopy-lim/unikit-ui)   | ui.ll3.kr        | `@unikit-bridge/ui`       |
| rustra      | [loopy-lim/unikit-bridge](https://github.com/loopy-lim/unikit-bridge) | rustra.ll3.kr   | `@unikit-bridge/rustra` · crates.io `unikit-bridge` |
| scriptca    | [loopy-lim/scriptca](https://github.com/loopy-lim/scriptca)     | scriptca.ll3.kr  | `@unikit-bridge/scriptca` |

UI는 패밀리 제품인 `@unikit-bridge/ui`(zinc 프리셋)를 직접 쓴다 — 포털
스스로가 UI 킷의 소비자다. 디자인 언어(Syne · Public Sans · IBM Plex Mono,
grid canvas)는 apps/web·rustra 사이트를 계승한다.

## 구조

- React 19 + Vite 6 + Tailwind v4, 빌드 없음 수준의 가벼운 정적 배포
- bun 워크스페이스(`packages/*`)
- `src/site.ts` — 제품별 설명, 지원 환경, 설치 상태, 제품 문서와 패키지 링크.
- `src/components/ProductFlow.tsx` — 실제 웹 버튼, 모바일 UI 미리보기, Rust·TypeScript 코어 호출 예시.
- `src/components/SetupPlanner.tsx` — 브라우저·서버·모바일·Tauri 중 실행 환경과 프로젝트 상태를 선택해 설치 명령 또는 연결 가이드를 본다.
- `src/components/ArchitectureSection.tsx` · `src/components/McpSection.tsx` — 코어 비교, MCP 클라이언트 연결과 첫 요청 예시.
- `public/llms.txt` — 웹 플래너 및 MCP `plan_setup`과 같은 `packages/mcp/src/scenarios.ts`에서 생성한다. 레시피만 갱신하려면 `cd packages/mcp && bun run sync:recipes`를 실행한다.
- `packages/mcp/` — `@unikit-bridge/mcp`: 제품군 MCP 서버(데이터 동봉형, 런타임
  네트워크 0). 형제 레포(unikit-ui·scriptca·rustra)의 레지스트리·llms.txt와
  포털 `src/site.ts`를 읽어 `packages/mcp`에서 `bun run sync:data`를 돌려
  `packages/mcp/src/data.ts`(레지스트리·문서 스냅샷)와 `public/llms.txt`를 재생성한다 —
  형제 체크아웃이 있는 로컬에서만 돌고, CI는 커밋된 산출물만 검증한다.
  `plan_setup`은 플랫폼·제품·프로젝트 상태별로 설치, 소스 예제, 수동 연결, 지원하지 않는 조합을 나눠 안내한다.
- `hub/` — unikit.ll3.kr 진입 워커(`unikit-hub`). dist/를 Workers Static
  Assets로 직접 서빙하고, 옛 허브의 단축 경로(`/ui`, `/scriptca`, `/rustra`
  302)를 `hub/src/index.js`가 처리한다. Pages 프로젝트는 쓰지 않는다.

## 배포

`.github/workflows/deploy.yml` — push to main → typecheck + build →
`unikit-hub` 워커 배포(자산 포함). `unikit.ll3.kr`은 워커의 Workers Custom
Domain(라우트 `custom_domain = true`)이 DNS·인증서를 관리한다.
시크릿: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

## 로컬 개발

```sh
bun install
bun run dev        # http://localhost:5173
bun run typecheck
bun run build      # dist/
```
