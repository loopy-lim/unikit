/** 사이트 전역 상수 — 포털이 안내하는 모든 URL의 단일 출처. */

export const GITHUB_URL = 'https://github.com/loopy-lim/unikit';
export const SHELL = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';

export const npmUrl = (pkg: string) => `https://www.npmjs.com/package/${pkg}`;
export const repoUrl = (repo: string) => `https://github.com/${repo}`;
export const actionsUrl = (repo: string) => `https://github.com/${repo}/actions`;

/** CI 상태 칩에 표시할 워크플로우 — path는 .github/workflows/ 아래 파일명. */
export type WorkflowRef = {
  path: string;
  label: string;
  /** 트리거가 막혀 실행 기록이 없는 워크플로우 (android-emulator `if: false`). */
  disabled?: boolean;
};

/** 패키지 — url이 없으면 아직 게시 전(드러냄 칩으로 표시). 2026-11-26 기준
 * npm: ui(0.4.1)·rustra(0.13.0)·mcp(0.2.0) 게시됨, scriptca 미게시. crates.io unikit-bridge 미게시. */
export type PackageRef = {
  name: string;
  url?: string;
  registry: 'npm' | 'crates.io';
};

export type Project = {
  id: string;
  name: string;
  tagline: string;
  body: string;
  repo: string;
  /** 배포된 사이트 — 없으면 사이트 링크를 생략한다. */
  site?: string;
  siteNote?: string;
  packages: PackageRef[];
  stack: string[];
  /** 허브 경로 alias — 표시용 단일 출처(기능은 hub/src/index.js가 담당). */
  aliasPath: string;
  aliasTarget: string;
  aliasNote?: string;
  workflows: WorkflowRef[];
};

export const PROJECTS: Project[] = [
  {
    id: 'ui',
    name: 'unikit-ui',
    tagline: '하나의 컴포넌트 소스로 웹과 React Native 동시 렌더',
    body:
      'shadcn new-york-v4 스타일 UI 킷. 같은 className이 웹에서는 Tailwind v4 DOM으로, 네이티브에서는 uniwind 뷰로 렌더됩니다. 62개 컴포넌트와 테마 프리셋을 레지스트리로 배포합니다.',
    repo: 'loopy-lim/unikit-ui',
    site: 'https://ui.ll3.kr',
    packages: [{ name: '@unikit-bridge/ui', url: npmUrl('@unikit-bridge/ui'), registry: 'npm' }],
    stack: ['React 19', 'Tailwind v4', 'React Native', 'shadcn registry'],
    aliasPath: 'unikit.ll3.kr/ui',
    aliasTarget: 'ui.ll3.kr',
    workflows: [
      { path: 'ci.yml', label: 'CI' },
      { path: 'deploy-pages.yml', label: 'Pages 배포' },
      { path: 'publish.yml', label: 'npm 게시' },
    ],
  },
  {
    id: 'rustra',
    name: 'rustra',
    tagline: '한 Rust 코어 → Node · Bun · Tauri · React Native 클라이언트',
    body:
      'unikit codegen이 플랫폼별 타입 안전 클라이언트를 만들고, 컴팩트 바이너리 와이어(Frame)로 통신합니다. 계약 해시 게이트(unikit diff)가 스키마 깨짐을 CI에서 차단합니다.',
    repo: 'loopy-lim/unikit-bridge',
    site: 'https://rustra.ll3.kr',
    packages: [
      { name: '@unikit-bridge/rustra', url: npmUrl('@unikit-bridge/rustra'), registry: 'npm' },
      { name: 'unikit-bridge', registry: 'crates.io' },
    ],
    stack: ['Rust', 'TypeScript', 'Tauri', 'React Native'],
    aliasPath: 'unikit.ll3.kr/rustra',
    aliasTarget: 'rustra.ll3.kr',
    workflows: [
      { path: 'ci.yml', label: 'CI · 18-job 게이트' },
      { path: 'site.yml', label: '사이트 배포' },
      { path: 'release.yml', label: '릴리스' },
      { path: 'bench.yml', label: '벤치마크' },
      { path: 'fuzz.yml', label: 'Fuzz' },
      { path: 'miri.yml', label: 'Miri' },
      { path: 'sanitizer.yml', label: 'Sanitizer' },
      { path: 'tsan.yml', label: 'ThreadSanitizer' },
      { path: 'coverage.yml', label: '커버리지' },
      { path: 'codegen-determinism.yml', label: '코드젠 결정성' },
      { path: 'registry-consumer.yml', label: '레지스트리 소비자' },
    ],
  },
  {
    id: 'scriptca',
    name: 'scriptca',
    tagline: 'TypeScript 코어를 네이티브·WASM으로 컴파일해 모든 호스트로',
    body:
      'Vercel scriptc가 TS 코어를 네이티브 라이브러리(.so/.dylib/.dll)로 컴파일하고, 브라우저에서는 WASM으로 돌아갑니다. 번들러 플러그인이 import를 그대로 가로채 드롭인으로 교체합니다.',
    repo: 'loopy-lim/scriptca',
    site: 'https://scriptca.ll3.kr',
    packages: [{ name: '@unikit-bridge/scriptca', registry: 'npm' }],
    stack: ['TypeScript', 'scriptc', 'WASM', 'zig 0.13'],
    aliasPath: 'unikit.ll3.kr/scriptca',
    aliasTarget: 'scriptca.ll3.kr',
    workflows: [
      { path: 'ci.yml', label: 'CI · 멀티 OS 매트릭스' },
      { path: 'site.yml', label: '사이트 배포' },
      { path: 'release.yml', label: '릴리스' },
      { path: 'android-emulator.yml', label: 'Android 에뮬레이터', disabled: true },
    ],
  },
];

export const MCP_PACKAGE = {
  name: '@unikit-bridge/mcp',
  version: '0.2.0',
  url: npmUrl('@unikit-bridge/mcp'),
  repoUrl: `${GITHUB_URL}/tree/main/packages/mcp`,
  cliCommand: 'claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp',
  stdioJson: JSON.stringify(
    {
      mcpServers: {
        'unikit-bridge': {
          command: 'npx',
          args: ['-y', '@unikit-bridge/mcp'],
        },
      },
    },
    null,
    2,
  ),
  bundleFacts: [
    { label: '런타임 네트워크 0', detail: 'UI 71종 · 제품 문서 3종 · 시나리오 3종 동봉' },
    { label: '원천 단일화', detail: 'scenarios.ts → MCP plan_setup + /llms.txt' },
    { label: '표준 stdio 배포', detail: 'npx -y @unikit-bridge/mcp (v0.2.0)' },
  ],
} as const;

export type McpToolInfo = {
  name: string;
  params: string;
  description: string;
};

export const MCP_TOOLS: McpToolInfo[] = [
  {
    name: 'plan_setup',
    params: '{ platform, products? }',
    description:
      '플랫폼(web·native·tauri)과 제품 선택으로 전제 조건 검사, 설치 명령, 검증 단계까지 실행 체크리스트를 생성합니다.',
  },
  {
    name: 'search_items',
    params: '{ query? }',
    description:
      'UniKit UI 레지스트리 71종(컴포넌트 62 · 테마 4 · 스타일 2 · lib 3)을 이름·제목·설명으로 검색합니다.',
  },
  {
    name: 'view_item',
    params: '{ name }',
    description:
      '아이템 메타데이터, docs/components.md 사용법 발췌, files[].content 소스 전문, 테마 cssVars/CSS를 반환합니다.',
  },
  {
    name: 'get_install_command',
    params: '{ names }',
    description:
      'npm 패키지 의존성 설치 모드와 shadcn CLI 소스 복사 모드의 설치 명령을 함께 생성합니다.',
  },
  {
    name: 'get_docs',
    params: '{ product? }',
    description:
      '생략 시 제품군 개요를, unikit-ui · rustra · scriptca 지정 시 각 제품 llms.txt 전문을 돌려줍니다.',
  },
];

export type CoreComparisonRow = {
  criterion: string;
  rustra: string;
  scriptca: string;
};

export const CORE_COMPARISON: CoreComparisonRow[] = [
  {
    criterion: '코어 작성 언어',
    rustra: 'Rust (#[command] · #[bridge_type])',
    scriptca: 'TypeScript (src/core.ts export 함수)',
  },
  {
    criterion: '컴파일 산출물',
    rustra: '네이티브 라이브러리 + Frame 바이너리 와이어',
    scriptca: '네이티브 (.so/.dylib/.dll) 기본 · WASM (브라우저 선택)',
  },
  {
    criterion: '지원 호스트',
    rustra: 'Node · Bun · Tauri · React Native',
    scriptca: 'Bun · Node · Deno · Vite · Next.js · RN · Tauri · Lynx · Workers',
  },
  {
    criterion: '계약 깨짐 방지',
    rustra: 'unikit diff (스키마 해시 CI 게이트)',
    scriptca: 'scriptca diff --fail-on-breaking',
  },
  {
    criterion: '권장 상황',
    rustra: '고성능 Rust 로직 · 크레이트 자산 · Tauri 백엔드 공유',
    scriptca: 'TS 코드베이스 유지 · 번들러 drop-in · 브라우저 WASM 병행',
  },
];
