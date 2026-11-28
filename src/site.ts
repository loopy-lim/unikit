/** 사이트 전역 상수 — 포털이 안내하는 모든 URL의 단일 출처. */

export const GITHUB_URL = 'https://github.com/loopy-lim/unikit';
export const SHELL = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
export const LINK_BTN =
  'site-focusable inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent';

export const npmUrl = (pkg: string) => `https://www.npmjs.com/package/${pkg}`;
export const repoUrl = (repo: string) => `https://github.com/${repo}`;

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
};

export const PROJECTS: Project[] = [
  {
    id: 'ui',
    name: 'unikit-ui',
    tagline: '하나의 컴포넌트 소스로 웹과 React Native 동시 렌더',
    body: '같은 className으로 웹(Tailwind v4)과 네이티브(uniwind)를 동시 렌더하는 62종 UI 킷.',
    repo: 'loopy-lim/unikit-ui',
    site: 'https://ui.ll3.kr',
    packages: [{ name: '@unikit-bridge/ui', url: npmUrl('@unikit-bridge/ui'), registry: 'npm' }],
    stack: ['React 19', 'Tailwind v4', 'React Native', 'shadcn registry'],
  },
  {
    id: 'rustra',
    name: 'rustra',
    tagline: '한 Rust 코어 → Node · Bun · Tauri · React Native 클라이언트',
    body: 'Rust 코어에서 타입 안전 TS 클라이언트를 생성하고 Frame 바이너리로 통신합니다.',
    repo: 'loopy-lim/unikit-bridge',
    site: 'https://rustra.ll3.kr',
    packages: [
      { name: '@unikit-bridge/rustra', url: npmUrl('@unikit-bridge/rustra'), registry: 'npm' },
      { name: 'unikit-bridge', registry: 'crates.io' },
    ],
    stack: ['Rust', 'TypeScript', 'Tauri', 'React Native'],
  },
  {
    id: 'scriptca',
    name: 'scriptca',
    tagline: 'TypeScript 코어를 네이티브·WASM으로 컴파일해 모든 호스트로',
    body: 'TS 코어를 네이티브 라이브러리·WASM으로 컴파일해 기존 import 그대로 교체합니다.',
    repo: 'loopy-lim/scriptca',
    site: 'https://scriptca.ll3.kr',
    packages: [{ name: '@unikit-bridge/scriptca', registry: 'npm' }],
    stack: ['TypeScript', 'scriptc', 'WASM', 'zig 0.13'],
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
    description: '플랫폼·제품별 설치 체크리스트 생성',
  },
  {
    name: 'search_items',
    params: '{ query? }',
    description: 'UI 레지스트리 71종 검색',
  },
  {
    name: 'view_item',
    params: '{ name }',
    description: '컴포넌트 소스·사용법·토큰 조회',
  },
  {
    name: 'get_install_command',
    params: '{ names }',
    description: 'npm · shadcn 설치 명령 생성',
  },
  {
    name: 'get_docs',
    params: '{ product? }',
    description: '제품군 개요 또는 llms.txt 전문 반환',
  },
];

export type CoreComparisonRow = {
  criterion: string;
  rustra: string;
  scriptca: string;
};

export const CORE_COMPARISON: CoreComparisonRow[] = [
  {
    criterion: '언어',
    rustra: 'Rust (#[command])',
    scriptca: 'TypeScript (src/core.ts)',
  },
  {
    criterion: '산출물',
    rustra: '네이티브 + Frame 바이너리',
    scriptca: '네이티브 기본 · 브라우저 WASM',
  },
  {
    criterion: '추천',
    rustra: 'Rust 로직 · Tauri 백엔드 공유',
    scriptca: 'TS 유지 · 번들러 drop-in · 웹 WASM',
  },
];
