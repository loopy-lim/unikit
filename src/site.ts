import { PRODUCT_DOCS, type PlatformId, type ProductId, type ProjectMode } from '../packages/mcp/src/scenarios';

export const GITHUB_URL = 'https://github.com/loopy-lim/unikit';
export const SHELL = 'mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12';
export const LINK_BTN = 'site-focusable inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-accent';

const npmUrl = (pkg: string) => `https://www.npmjs.com/package/${pkg}`;
export const repoUrl = (repo: string) => `https://github.com/${repo}`;

export type Project = {
  id: ProductId;
  name: string;
  tagline: string;
  body: string;
  role: string;
  input: string;
  runtime: string;
  availability: string;
  repo: string;
  site: string;
  docs: string;
  packages: { name: string; registry: 'npm' | 'crates.io'; url?: string }[];
  start: { platform: PlatformId; mode: ProjectMode };
};

export const PROJECTS: Project[] = [
  {
    id: 'ui', name: 'UniKit UI', role: '공유 UI', input: 'React 컴포넌트',
    tagline: '웹과 모바일에 같은 React 컴포넌트를 사용합니다.',
    body: '버튼, 폼, 다이얼로그를 플랫폼마다 다시 만들지 마세요. 같은 컴포넌트를 웹과 React Native에서 불러옵니다.',
    runtime: 'React 웹 · React Native · Tauri 웹뷰', availability: 'npm 패키지 사용 가능',
    repo: 'loopy-lim/unikit-ui', site: 'https://ui.ll3.kr', docs: PRODUCT_DOCS.ui,
    packages: [{ name: '@unikit-bridge/ui', url: npmUrl('@unikit-bridge/ui'), registry: 'npm' }],
    start: { platform: 'web', mode: 'existing' },
  },
  {
    id: 'rustra', name: 'rustra', role: 'Rust 코어', input: 'Rust 함수',
    tagline: 'Rust 코어를 호출하는 TypeScript 클라이언트를 생성합니다.',
    body: '기존 Rust 로직을 앱에서 직접 호출합니다. 생성된 TypeScript 클라이언트가 입력과 반환 타입을 연결합니다.',
    runtime: 'Node.js · Bun · React Native · Tauri', availability: 'npm CLI 게시 · Rust 크레이트 미게시',
    repo: 'loopy-lim/unikit-bridge', site: 'https://rustra.ll3.kr', docs: PRODUCT_DOCS.rustra,
    packages: [
      { name: '@unikit-bridge/rustra', url: npmUrl('@unikit-bridge/rustra'), registry: 'npm' },
      { name: 'unikit-bridge', registry: 'crates.io' },
    ],
    start: { platform: 'server', mode: 'new' },
  },
  {
    id: 'scriptca', name: 'scriptca', role: 'TypeScript 코어', input: 'TypeScript 함수',
    tagline: 'TypeScript 코어를 네이티브 라이브러리 또는 WebAssembly로 빌드합니다.',
    body: '코어를 TypeScript로 유지하세요. 네이티브 호스트에는 라이브러리를, 브라우저에는 WebAssembly를 연결합니다.',
    runtime: 'Node.js · Bun · React Native · Tauri · 브라우저', availability: '소스 예제 제공 · npm 미게시',
    repo: 'loopy-lim/scriptca', site: 'https://scriptca.ll3.kr', docs: PRODUCT_DOCS.scriptca,
    packages: [{ name: '@unikit-bridge/scriptca', registry: 'npm' }],
    start: { platform: 'web', mode: 'new' },
  },
];

export const MCP_PACKAGE = {
  name: '@unikit-bridge/mcp',
  url: npmUrl('@unikit-bridge/mcp'),
  repoUrl: `${GITHUB_URL}/tree/main/packages/mcp`,
  cliCommand: 'claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp',
  stdioJson: JSON.stringify({ mcpServers: { 'unikit-bridge': { command: 'npx', args: ['-y', '@unikit-bridge/mcp'] } } }, null, 2),
} as const;

export const MCP_TOOLS = [
  { name: 'plan_setup', params: '{ platform, products?, projectMode? }', description: '대상 앱에 맞는 설치·연결 플랜 조회' },
  { name: 'search_items', params: '{ query? }', description: 'UniKit UI 컴포넌트와 테마 검색' },
  { name: 'view_item', params: '{ name }', description: '컴포넌트 소스·사용법·토큰 조회' },
  { name: 'get_install_command', params: '{ names }', description: 'npm 또는 shadcn 설치 명령 조회' },
  { name: 'get_docs', params: '{ product? }', description: '제품별 사용 문서 조회' },
];

export const SECTIONS = [
  { id: 'projects', label: '제품', keywords: ['projects', 'ui', 'rustra', 'scriptca'] },
  { id: 'architecture', label: '코어 비교', keywords: ['architecture', '구조', 'rustra', 'scriptca'] },
  { id: 'setup', label: '설치 가이드', keywords: ['setup', '도입', '플래너', 'install'] },
  { id: 'mcp', label: 'MCP', keywords: ['agent', 'AI', 'claude'] },
  { id: 'demo', label: '제품 데모', keywords: ['demo', '예제'] },
] as const;
