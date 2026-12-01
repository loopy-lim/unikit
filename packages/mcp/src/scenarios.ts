export const PLATFORMS = ['web', 'server', 'native', 'tauri'] as const;
export const ALL_PRODUCTS = ['ui', 'rustra', 'scriptca'] as const;
export const PROJECT_MODES = ['existing', 'new'] as const;

export type PlatformId = (typeof PLATFORMS)[number];
export type ProductId = (typeof ALL_PRODUCTS)[number];
export type ProjectMode = (typeof PROJECT_MODES)[number];

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  web: '브라우저 (Vite · Next.js)',
  server: '서버 (Node.js · Bun)',
  native: '모바일 (Expo · React Native)',
  tauri: '데스크톱 (Tauri)',
};

export const PRODUCT_LABELS: Record<ProductId, string> = {
  ui: 'UniKit UI',
  rustra: 'rustra',
  scriptca: 'scriptca',
};

export const PROJECT_MODE_LABELS: Record<ProjectMode, string> = {
  existing: '기존 앱에 추가',
  new: '새 프로젝트로 시작',
};

export const PRODUCT_DOCS: Record<ProductId, string> = {
  ui: 'https://ui.ll3.kr/#install',
  rustra: 'https://rustra.ll3.kr/#install',
  scriptca: 'https://scriptca.ll3.kr/#usage',
};

const RUSTRA_SOURCE = 'https://github.com/loopy-lim/unikit-bridge';
const SCRIPTCA_SOURCE = 'https://github.com/loopy-lim/scriptca';
const RUSTRA_DOCS = `${RUSTRA_SOURCE}/blob/main/docs`;
const SCRIPTCA_DOCS = `${SCRIPTCA_SOURCE}/blob/main/docs`;

export type PlanBlock =
  | { kind: 'text'; text: string }
  | { kind: 'code'; title: string; lang: string; code: string }
  | { kind: 'link'; label: string; url: string };

export type Recipe = {
  status: 'published' | 'source' | 'guide' | 'unavailable';
  title: string;
  summary: string;
  blocks: readonly PlanBlock[];
};

const text = (value: string): PlanBlock => ({ kind: 'text', text: value });
const code = (title: string, value: string, lang = 'sh'): PlanBlock => ({ kind: 'code', title, lang, code: value });
const link = (label: string, url: string): PlanBlock => ({ kind: 'link', label, url });

const uiWeb: PlanBlock[] = [
  text('React 앱에 Tailwind CSS v4가 설정되어 있어야 합니다. Vite에서는 `index.css`를 앱에서 불러오는지, Next.js에서는 `app/layout.tsx`가 `app/globals.css`를 불러오는지 확인하세요.'),
  code('앱 루트 · UI 패키지 설치', 'bun add @unikit-bridge/ui class-variance-authority clsx tailwind-merge lucide-react react-hook-form@^7'),
  text('`components.json`이 없는 앱은 `bunx shadcn@latest init`으로 먼저 초기화합니다. 기존 앱에서는 CLI가 제안하는 스타일 변경을 적용하기 전에 확인하세요.'),
  code('앱 루트 · 테마 토큰 받기', 'bunx shadcn@latest add https://ui.ll3.kr/r/theme.json'),
  text('Next.js에서만 Tailwind의 PostCSS 플러그인을 등록합니다. 기존 `postcss.config.*`가 있으면 플러그인만 추가하고 두 번째 설정 파일을 만들지 마세요.'),
  code('Next.js 앱 루트 · PostCSS 설치', 'bun add -d @tailwindcss/postcss postcss'),
  code('postcss.config.mjs · Next.js 예시', 'export default { plugins: { "@tailwindcss/postcss": {} } };', 'js'),
  text('전역 CSS에 아래 설정을 추가합니다. 이미 정의된 `dark` 변형은 중복해서 넣지 마세요. `@source`는 CSS 파일에서 `node_modules`까지의 상대 경로입니다. 아래 경로는 `app/globals.css` 또는 `src/index.css` 기준입니다.'),
  code('app/globals.css 또는 src/index.css', '@custom-variant dark (&:where(.dark, .dark *));\n@custom-variant web (&:where(:root, :root *));\n@source "../node_modules/@unikit-bridge/ui/src";', 'css'),
  text('Next.js에서만 `next.config.ts`의 기존 설정 객체에 `transpilePackages` 항목을 추가합니다. 목록이 있다면 패키지 이름만 추가하세요.'),
  code('next.config.ts · 설정 예시', 'import type { NextConfig } from "next";\n\nconst config: NextConfig = {\n  transpilePackages: ["@unikit-bridge/ui"],\n};\nexport default config;', 'ts'),
  code('app/page.tsx 또는 src/App.tsx · 확인용 화면', '"use client";\n\nimport { Button, UnikitThemeProvider } from "@unikit-bridge/ui";\n\nexport default function Page() {\n  return (\n    <UnikitThemeProvider>\n      <Button>저장</Button>\n    </UnikitThemeProvider>\n  );\n}', 'tsx'),
  code('앱 루트 · 개발 서버 실행', 'bun run dev'),
  text('브라우저에서 테마가 적용된 `저장` 버튼을 확인한 뒤 `bun run build`가 통과하는지 확인합니다.'),
  link('UniKit UI 설치 문서', PRODUCT_DOCS.ui),
];

const uiNative: PlanBlock[] = [
  text('Expo 프로젝트에서 실행합니다. `react-native` 버전은 Expo가 관리하는 버전을 유지하세요.'),
  code('Expo 앱 루트 · UI와 스타일 엔진 설치', 'bun add @unikit-bridge/ui class-variance-authority clsx tailwind-merge lucide-react-native react-hook-form@^7\nbun add uniwind tailwindcss\nbunx expo install react-native-svg'),
  text('기존 Metro 설정을 유지한 채 `withUniwindConfig`로 감쌉니다. 아래는 기본 Expo 설정인 경우입니다.'),
  code('metro.config.js', 'const { getDefaultConfig } = require("expo/metro-config");\nconst { withUniwindConfig } = require("uniwind/metro");\n\nmodule.exports = withUniwindConfig(getDefaultConfig(__dirname), {\n  cssEntryFile: "./global.css",\n});', 'js'),
  code('global.css · 앱 루트', '@import "tailwindcss";\n@import "uniwind";\n@source "./node_modules/@unikit-bridge/ui/src";', 'css'),
  text('테마 레지스트리의 `:root`, `.dark`와 Tailwind 토큰 매핑도 `global.css`에 추가하고, 앱 진입점에서 `import "./global.css"`를 추가합니다.'),
  link('테마 토큰 다운로드', 'https://ui.ll3.kr/r/theme.json'),
  link('Expo 데모의 전체 global.css', 'https://github.com/loopy-lim/unikit-ui/blob/main/apps/expo/global.css'),
  text('웹과 같은 패키지에서 `Button`을 가져와 렌더링한 뒤 `bunx expo start`로 앱에서 확인합니다.'),
  link('UniKit UI 설치 문서', PRODUCT_DOCS.ui),
];

const rustraAvailability = text('npm의 CLI는 게시됐지만 CLI가 생성하는 Cargo 의존성 `unikit-bridge`는 crates.io에 없습니다. `init --setup` 패키지 경로 대신 소스 예제나 수동 연결 가이드를 사용합니다.');

export function recommendedProduct(platform: PlatformId): ProductId {
  return platform === 'server' ? 'rustra' : 'ui';
}

export function getRecipe(platform: PlatformId, product: ProductId, mode: ProjectMode): Recipe {
  if ((platform === 'web' && product === 'rustra') || (platform === 'server' && product === 'ui')) {
    const isRustra = product === 'rustra';
    return {
      status: 'unavailable',
      title: isRustra ? 'rustra는 브라우저에서 직접 실행되지 않습니다' : 'UniKit UI는 앱 화면에 사용하는 제품입니다',
      summary: isRustra ? '서버에서 실행한 Rust 코어를 API로 호출하거나, 브라우저에서 코어를 실행해야 한다면 scriptca를 선택하세요.' : 'React 화면에 연결하려면 브라우저를 선택합니다. 서버의 코어를 연결하려면 rustra 또는 scriptca를 선택하세요.',
      blocks: [link(`${PRODUCT_LABELS[product]} 지원 범위 확인`, PRODUCT_DOCS[product])],
    };
  }

  if (product === 'ui') {
    const starter = platform === 'native'
      ? 'bunx create-expo-app@latest my-app --template blank-typescript'
      : platform === 'tauri'
        ? 'bunx create-tauri-app@latest my-app'
        : 'bunx create-next-app@latest my-app --ts --tailwind --app --no-src-dir --use-bun --yes';
    const preparation = platform === 'tauri'
      ? [text('Tauri v2에서 React 프론트엔드를 선택하고 Tailwind CSS v4를 설정한 뒤, UI 설치 단계는 프론트엔드 루트에서 실행합니다.'), link('Tailwind CSS v4 · Vite 설정', 'https://tailwindcss.com/docs/installation/using-vite')]
      : [];
    return {
      status: 'published',
      title: platform === 'native' ? 'Expo에 UniKit UI 설치' : 'React 화면에 UniKit UI 설치',
      summary: platform === 'native' ? '같은 컴포넌트를 Expo에서 렌더링합니다.' : '버튼을 렌더링해 Tailwind와 테마 연결을 확인합니다.',
      blocks: [
        ...(mode === 'new' ? [code('작업 디렉터리 · 앱 만들기', starter), text('이후 명령은 생성된 `my-app` 디렉터리에서 실행합니다.')] : []),
        ...preparation,
        ...(platform === 'native' ? uiNative : uiWeb),
        ...(platform === 'tauri' ? [text('프론트엔드 확인 후 `bun run tauri dev`로 Tauri 웹뷰에서도 버튼을 확인합니다.')] : []),
      ],
    };
  }

  if (product === 'rustra') {
    if (platform === 'server' && mode === 'new') {
      return {
        status: 'source',
        title: 'Rust 계산기 예제로 시작',
        summary: '저장소의 Node.js 예제가 로컬 Rust 바이너리를 호출합니다.',
        blocks: [
          rustraAvailability,
          text('Rust 툴체인, Node.js, Bun을 준비합니다. 아래 명령은 기존 앱이 아닌 예제 저장소에서 실행합니다.'),
          code('작업 디렉터리 · 소스 예제 실행', `git clone ${RUSTRA_SOURCE} rustra-src\n(cd rustra-src && bun install --frozen-lockfile --ignore-scripts && bun run build && bun run test:runtime:node)`),
          text('터미널에 `node runtime result: 42`가 표시되는지 확인합니다. Bun FFI 경로는 저장소의 `bun run test:runtime:bun`을 사용합니다.'),
          link('rustra 시작 가이드', PRODUCT_DOCS.rustra),
        ],
      };
    }
    const integration = platform === 'tauri' ? 'tauri-setup' : 'react-native-setup';
    return {
      status: 'guide',
      title: platform === 'server' ? '기존 서버에 Rust 코어 연결' : platform === 'tauri' ? 'Tauri 앱에 Rust 코어 연결' : 'React Native 앱에 Rust 코어 연결',
      summary: '현재는 소스 기반 수동 연결이 필요합니다.',
      blocks: [
        rustraAvailability,
        ...(mode === 'new' ? [text('제품 저장소의 예제로 연결 구조를 먼저 확인합니다.'), link('호스트 예제', `${RUSTRA_SOURCE}/tree/main/examples/${platform === 'tauri' ? 'tauri-calculator' : 'react-native-calculator'}`)] : []),
        text(platform === 'tauri'
          ? '가이드의 crates.io 버전 의존성 대신 소스 체크아웃의 로컬 경로를 사용하세요. Tauri 설정과 생성된 클라이언트를 연결한 뒤 웹뷰에서 실제 Rust 호출을 확인합니다.'
          : platform === 'native'
            ? 'iOS·Android 네이티브 빌드 환경과 소스 체크아웃이 필요합니다. 생성된 클라이언트를 연결한 뒤 개발 빌드에서 실제 Rust 호출을 확인합니다.'
            : 'Rust 크레이트는 소스 체크아웃의 로컬 경로로 연결하고, `unikit.json`에서 Node 또는 Bun 호스트를 구성합니다. 생성된 클라이언트에서 실제 Rust 호출을 확인합니다.'),
        link('호스트 연결 가이드', platform === 'server' ? `${RUSTRA_DOCS}/getting-started.md` : `${RUSTRA_DOCS}/extending/${integration}.md`),
      ],
    };
  }

  const browser = platform === 'web';
  const example = browser ? 'vite' : platform === 'native' ? 'react-native' : platform === 'tauri' ? 'tauri' : 'bun';
  return {
    status: 'guide',
    title: browser ? (mode === 'new' ? '브라우저에서 WASM 예제 확인' : '기존 웹 앱에 WASM 코어 연결') : (mode === 'new' ? '호스트 예제로 TypeScript 코어 살펴보기' : '기존 앱에 TypeScript 코어 연결'),
    summary: 'npm 미게시입니다. 실행 가능한 설치 명령 대신 공식 소스 예제와 연결 문서를 제공합니다.',
    blocks: [
      ...(browser ? [
        link('공식 브라우저 WASM 데모 열기', 'https://scriptca.ll3.kr/#demo'),
        text('데모에서 계산 시트의 셀을 바꿔 결과가 갱신되는지 확인할 수 있습니다. 로컬 Vite 예제를 빌드했다면 브라우저에 `"sum":42`가 표시되고 `.wasm` 요청이 성공하는지 확인하세요.'),
      ] : []),
      text('소스 빌드에는 Bun과 clang이 필요합니다. 브라우저 타깃에는 저장소 CI가 사용하는 Zig 0.13.x도 준비하세요. 포털 점검에서는 Linux에서 scriptc 빌드가 `SC3004`로 중단된 사례가 있어 소스 자동 설치는 안내하지 않습니다.'),
      ...(mode === 'existing' ? [text(browser
        ? 'Vite 또는 Next.js 플러그인을 연결하고 브라우저용 WebAssembly를 빌드합니다. drop-in 방식은 ES2022 이상이 필요합니다.'
        : '호스트 예제를 참고해 생성된 클라이언트와 네이티브 산출물을 앱에 연결하고, 실제 환경에서 코어 호출을 확인합니다.')] : []),
      ...(platform === 'native' ? [text('Expo에서는 공식 문서의 config plugin을 사용합니다. 앱 Gradle에 `externalNativeBuild` 블록을 추가하지 마세요.')] : []),
      link(`${browser ? 'Vite' : PLATFORM_LABELS[platform]} 소스 예제`, `${SCRIPTCA_SOURCE}/tree/main/examples/${example}-app`),
      ...(browser ? [link('Next.js 소스 예제', `${SCRIPTCA_SOURCE}/tree/main/examples/next-app`)] : []),
      link('scriptca 호스트 연결 문서', `${SCRIPTCA_DOCS}/getting-started.md`),
    ],
  };
}

export function renderPlan(platform: PlatformId, products: readonly ProductId[], mode: ProjectMode = 'existing'): string {
  const selected = products.length ? products : ALL_PRODUCTS;
  const lines = [`## UniKit 도입 플랜 — ${PLATFORM_LABELS[platform]}`, '', PROJECT_MODE_LABELS[mode]];
  for (const product of selected) {
    const recipe = getRecipe(platform, product, mode);
    lines.push('', `### ${PRODUCT_LABELS[product]} — ${recipe.title}`, '', recipe.summary);
    for (const block of recipe.blocks) {
      lines.push('');
      if (block.kind === 'text') lines.push(block.text);
      if (block.kind === 'link') lines.push(`[${block.label}](${block.url})`);
      if (block.kind === 'code') lines.push(block.title, '', `\`\`\`${block.lang}`, block.code, '```');
    }
  }
  return lines.join('\n');
}

export function renderLlmsTxt(): string {
  const lines = [
    '# UniKit', '',
    '> 웹과 React Native에서 UI를 공유하고, Rust나 TypeScript로 작성한 코어를 앱에 연결하는 도구 모음입니다.', '',
    '아래 레시피 중 앱에 맞는 플랫폼과 프로젝트 상태를 고르세요. 지원하지 않는 조합, npm 미게시 패키지, 추가 소스 빌드가 필요한 경로는 본문에 표시합니다.', '',
    '## MCP에 플랜 요청하기', '',
    '```sh', 'claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp', '```', '',
    '`projectMode`를 지원하는 MCP 서버에서는 `plan_setup({platform:"web", products:["ui"], projectMode:"existing"})`을 호출하세요. 해당 인자가 없으면 아래 레시피를 기준으로 요청하세요. MCP 서버는 플랜을 반환하며 설치를 실행하지 않습니다.',
  ];
  for (const platform of PLATFORMS) {
    for (const mode of PROJECT_MODES) {
      lines.push('', renderPlan(platform, ALL_PRODUCTS, mode));
    }
  }
  lines.push('', '## 제품별 설치 문서', '', ...ALL_PRODUCTS.map(product => `- [${PRODUCT_LABELS[product]}](${PRODUCT_DOCS[product]})`));
  return `${lines.join('\n')}\n`;
}
