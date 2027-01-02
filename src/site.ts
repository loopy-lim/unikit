import { PRODUCT_DOCS, type PlatformId, type ProductId } from '../packages/mcp/src/scenarios';

export const GITHUB_URL = 'https://github.com/loopy-lim/unikit';
export const ENGINE_URL = 'https://github.com/loopy-lim/unikit-engine';
export const SHELL = 'mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12';

const npmUrl = (pkg: string) => `https://www.npmjs.com/package/${pkg}`;
export const repoUrl = (repo: string) => `https://github.com/${repo}`;

export type Project = {
  id: ProductId;
  name: string;
  tagline: string;
  role: string;
  runtime: string;
  availability: string;
  repo: string;
  site: string;
  docs: string;
  packages: { name: string; registry: 'npm' | 'crates.io'; url?: string }[];
  defaultPlatform: PlatformId;
};

export const PROJECTS: Project[] = [
  {
    id: 'ui', name: 'UniKit UI', role: '공유 UI',
    tagline: '같은 컴포넌트 API와 테마 토큰으로 웹과 React Native 화면을 구성합니다.',
    runtime: 'React 웹 · React Native · Tauri 웹뷰', availability: 'npm',
    repo: 'loopy-lim/unikit-ui', site: 'https://ui.ll3.kr', docs: PRODUCT_DOCS.ui,
    packages: [{ name: '@unikit-bridge/ui', url: npmUrl('@unikit-bridge/ui'), registry: 'npm' }],
    defaultPlatform: 'web',
  },
  {
    id: 'rustra', name: 'rustra', role: 'Rust 코어',
    tagline: 'Rust 함수를 호출할 TypeScript 클라이언트를 생성합니다.',
    runtime: 'Node.js · Bun · React Native · Tauri', availability: 'npm CLI · crates.io',
    repo: 'loopy-lim/unikit-bridge', site: 'https://rustra.ll3.kr', docs: PRODUCT_DOCS.rustra,
    packages: [
      { name: '@unikit-bridge/rustra', url: npmUrl('@unikit-bridge/rustra'), registry: 'npm' },
      { name: 'unikit-bridge', registry: 'crates.io', url: 'https://crates.io/crates/unikit-bridge' },
    ],
    defaultPlatform: 'server',
  },
  {
    id: 'scriptca', name: 'scriptca', role: 'TypeScript 코어',
    tagline: 'TypeScript 코어를 브라우저용 WebAssembly 모듈이나 네이티브 라이브러리로 컴파일합니다.',
    runtime: 'Node.js · Bun · React Native · Tauri · 브라우저', availability: 'npm CLI · 호스트별 예제',
    repo: 'loopy-lim/scriptca', site: 'https://scriptca.ll3.kr', docs: PRODUCT_DOCS.scriptca,
    packages: [{ name: '@unikit-bridge/scriptca', url: npmUrl('@unikit-bridge/scriptca'), registry: 'npm' }],
    defaultPlatform: 'web',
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
  { id: 'demo', href: '/#demo', label: '라이브 데모', keywords: ['demo', '공유', '코드', '미리보기'] },
  { id: 'quickstart', href: '/#quickstart', label: 'Starter', keywords: ['quickstart', 'install', 'cli', '시작', 'starter', '확장', '플랫폼', '개발 흐름'] },
  { id: 'engine', href: '/engine', label: 'UniKit Engine', keywords: ['react native', '설치', '데스크톱', 'linux', 'macOS', 'hermes', 'metro', 'skia', '엔진'] },
  { id: 'proof', href: '/#proof', label: '실행 사례', keywords: ['proof', 'expo', 'tauri', 'markdown', '스크린샷', '실행 화면'] },
  { id: 'projects', href: '/#projects', label: '개발 도구', keywords: ['projects', 'ui', 'rustra', 'scriptca', '제품', '비교', '데모', '코어'] },
  { id: 'docs', href: '/docs', label: '개발 문서', keywords: ['docs', '문서', '사용법', 'starter', 'cli', 'ota', '문제 해결', 'API', '컴포넌트', '아키텍처', '서비스 실습'] },
  { id: 'setup', href: '/setup', label: '설치 가이드', keywords: ['setup', '도입', '플래너', 'install'] },
  { id: 'mcp', href: '/mcp', label: 'MCP 연결', keywords: ['agent', 'AI', 'claude', 'mcp'] },
] as const;
