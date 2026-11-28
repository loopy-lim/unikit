/** 사이트 전역 상수 — 포털이 안내하는 모든 URL의 단일 출처. */

export const GITHUB_URL = 'https://github.com/loopy-lim/unikit';
export const SHELL = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
export const LINK_BTN =
  'site-focusable inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent';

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
    body: '같은 className으로 웹(Tailwind v4)과 네이티브(uniwind)를 동시 렌더하는 62종 UI 킷.',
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
    body: 'Rust 코어에서 타입 안전 TS 클라이언트를 생성하고 Frame 바이너리로 통신합니다.',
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
    body: 'TS 코어를 네이티브 라이브러리·WASM으로 컴파일해 기존 import 그대로 교체합니다.',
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

export type KeyboardShortcutInfo = {
  keys: readonly string[];
  alt?: string;
  label: string;
};

export const KEYBOARD_SHORTCUTS: KeyboardShortcutInfo[] = [
  { keys: ['⌘', 'K'], alt: '/', label: '빠른 검색 · 이동' },
  { keys: ['1–6'], label: '섹션 이동' },
  { keys: ['D'], label: '다크 모드' },
  { keys: ['T'], label: '컬러 프리셋' },
];
