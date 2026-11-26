# unikit.ll3.kr — UniKit 패밀리 포털

ll3.kr 툴체인 패밀리를 안내하는 정적 사이트. 세 프로젝트의 소개·배포
사이트·패키지 링크와 **GitHub Actions CI 상태**(main 브랜드 최신 실행,
라이브)를 한 곳에 보여준다.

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
- `src/site.ts` — 프로젝트 카탈로그·코어 비교·MCP 메타데이터(단일 출처). 저장소·워크플로우 추가는 `PROJECTS`만 고친다.
- `src/ci.ts` — GitHub Actions 라이브 상태(무인증 퍼블릭 API, sessionStorage 3분 캐시, 수동 새로고침/재시도)
- `src/components/SetupPlanner.tsx` — `packages/mcp/src/scenarios.ts`를 직접 읽어 플랫폼×제품별 도입 플랜을 생성·복사하는 인터랙티브 플래너
- `src/components/ArchitectureSection.tsx` · `src/components/McpSection.tsx` — 패밀리 3계층 구조, `rustra` vs `scriptca` 선택 기준, `@unikit-bridge/mcp` 도구 5종 안내
- `public/llms.txt` — `unikit.ll3.kr/llms.txt`로 서빙되는 제품군 도입 레시피(AI 에이전트 진입점).
  웹·네이티브·Tauri 시나리오별 전제 조건→설치 명령→검증을 담고, 원천은
  `packages/mcp/src/scenarios.ts` — `bun run sync:data`가 재생성한다(커밋 대상).
- `packages/mcp/` — `@unikit-bridge/mcp`: 제품군 MCP 서버(데이터 동봉형, 런타임
  네트워크 0). 형제 레포(unikit-ui·scriptca·rustra)의 레지스트리·llms.txt와
  포털 `src/site.ts`를 읽어 `packages/mcp`에서 `bun run sync:data`를 돌려
  `packages/mcp/src/data.ts`(레지스트리·문서 스냅샷)와 `public/llms.txt`를 재생성한다 —
  형제 체크아웃이 있는 로컬에서만 돌고, CI는 커밋된 산출물만 검증한다.
  도구 5종: 레지스트리 검색·열람·설치 명령에 `plan_setup`(플랫폼×제품 선택 →
  실행 가능 도입 플랜)과 `get_docs`(제품 llms.txt)를 더했다.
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
