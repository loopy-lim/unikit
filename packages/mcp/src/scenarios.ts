export const PLATFORMS = ['web', 'server', 'native', 'tauri', 'expo-tauri', 'nsh'] as const;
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
  nsh: 'NSH (Native Shell)',
  'expo-tauri': 'Expo + Tauri 함께 실행',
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
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'code'; title: string; lang: string; code: string }
  | { kind: 'link'; label: string; url: string };

export type Recipe = {
  status: 'published' | 'source' | 'guide' | 'unavailable';
  title: string;
  summary: string;
  blocks: readonly PlanBlock[];
};

const heading = (text: string): PlanBlock => ({ kind: 'heading', text });
const text = (value: string): PlanBlock => ({ kind: 'text', text: value });
const code = (title: string, value: string, lang = 'sh'): PlanBlock => ({ kind: 'code', title, lang, code: value });
const link = (label: string, url: string): PlanBlock => ({ kind: 'link', label, url });

const uiWeb: PlanBlock[] = [
  text('Tailwind CSS v4가 필요합니다. Vite는 앱 진입점에서 `index.css`를, Next.js는 `app/layout.tsx`에서 `app/globals.css`를 불러오세요.'),
  code('앱 루트 · UI 패키지 설치', 'bun add @unikit-bridge/ui class-variance-authority clsx tailwind-merge lucide-react react-hook-form@^7'),
  text('`components.json`이 없는 앱은 `bunx shadcn@latest init`으로 먼저 초기화합니다. 기존 앱에서는 CLI가 제안하는 스타일 변경을 적용하기 전에 확인하세요.'),
  code('앱 루트 · 테마 토큰 받기', 'bunx shadcn@latest add https://ui.ll3.kr/r/theme.json'),
  text('Next.js만 해당합니다. `postcss.config.*`가 있으면 새 파일을 만들지 말고 기존 설정에 플러그인을 추가하세요.'),
  code('Next.js 앱 루트 · PostCSS 설치', 'bun add -d @tailwindcss/postcss postcss'),
  code('postcss.config.mjs · Next.js 예시', 'export default { plugins: { "@tailwindcss/postcss": {} } };', 'js'),
  text('전역 CSS에 아래 설정을 추가합니다. 이미 정의된 `dark` 변형은 중복해서 넣지 마세요. `@source`는 CSS 파일에서 `node_modules`까지의 상대 경로입니다. 아래 경로는 `app/globals.css` 또는 `src/index.css` 기준입니다.'),
  code('app/globals.css 또는 src/index.css', '@custom-variant dark (&:where(.dark, .dark *));\n@custom-variant web (&:where(:root, :root *));\n@source "../node_modules/@unikit-bridge/ui/src";', 'css'),
  text('Next.js에서는 `next.config.ts`의 `transpilePackages`에 패키지를 추가하세요. 기존 목록은 유지합니다.'),
  code('next.config.ts · 설정 예시', 'import type { NextConfig } from "next";\n\nconst config: NextConfig = {\n  transpilePackages: ["@unikit-bridge/ui"],\n};\nexport default config;', 'ts'),
  code('app/page.tsx 또는 src/App.tsx · 확인용 화면', '"use client";\n\nimport { Button, UnikitThemeProvider } from "@unikit-bridge/ui";\n\nexport default function Page() {\n  return (\n    <UnikitThemeProvider>\n      <Button>저장</Button>\n    </UnikitThemeProvider>\n  );\n}', 'tsx'),
  code('앱 루트 · 개발 서버 실행', 'bun run dev'),
  text('브라우저에서 테마가 적용된 `저장` 버튼을 확인한 뒤 `bun run build`가 통과하는지 확인합니다.'),
  link('UniKit UI 설치 문서', PRODUCT_DOCS.ui),
];

const uiNative: PlanBlock[] = [
  text('Expo 프로젝트에서 실행합니다. `react-native` 버전은 Expo가 관리하는 버전을 유지하세요.'),
  code('Expo 앱 루트 · UI와 스타일 엔진 설치', 'bun add @unikit-bridge/ui class-variance-authority clsx tailwind-merge lucide-react-native react-hook-form@^7\nbun add uniwind tailwindcss react-strict-dom@0.0.55\nbunx expo install react-native-svg'),
  text('기존 Metro 설정을 유지한 채 `withUniwindConfig`로 감쌉니다. 아래는 기본 Expo 설정인 경우입니다.'),
  code('metro.config.js', 'const { getDefaultConfig } = require("expo/metro-config");\nconst { withUniwindConfig } = require("uniwind/metro");\n\nmodule.exports = withUniwindConfig(getDefaultConfig(__dirname), {\n  cssEntryFile: "./global.css",\n});', 'js'),
  code('global.css · 앱 루트', '@import "tailwindcss";\n@import "uniwind";\n@source "./node_modules/@unikit-bridge/ui/src";', 'css'),
  text('테마 레지스트리의 `:root`, `.dark`와 Tailwind 토큰 매핑도 `global.css`에 추가하고, 앱 진입점에서 `import "./global.css"`를 추가합니다.'),
  link('테마 토큰 다운로드', 'https://ui.ll3.kr/r/theme.json'),
  link('Expo 데모의 전체 global.css', 'https://github.com/loopy-lim/unikit-ui/blob/main/apps/expo/global.css'),
  text('웹과 같은 패키지에서 `Button`을 가져와 렌더링한 뒤 `bunx expo start`로 앱에서 확인합니다.'),
  link('UniKit UI 설치 문서', PRODUCT_DOCS.ui),
];

const UI_SOURCE = 'https://github.com/loopy-lim/unikit-ui';
const expoStart = 'bun run --cwd apps/mobile start --go';
const tauriStart = 'bun run --cwd apps/desktop tauri dev';

function pairedRecipe(product: ProductId, mode: ProjectMode): Recipe {
  const hostGuide = (host: 'native' | 'tauri') => link(`${host === 'native' ? 'Expo' : 'Tauri'}에 ${PRODUCT_LABELS[product]} 연결하기`, `/setup?product=${product}&platform=${host}&mode=${mode}`);
  if (product !== 'ui') return {
    status: 'guide', title: `${PRODUCT_LABELS[product]} 코어를 두 호스트에 연결`,
    summary: '공유하는 것은 코어입니다. 모바일과 데스크톱의 네이티브 연결은 각각 준비해야 합니다.',
    blocks: [
      text(product === 'rustra' ? 'Expo Go에는 사용자 Rust 모듈을 넣을 수 없습니다. Expo 개발 빌드에는 생성된 네이티브 패키지를, Tauri에는 Rust 명령 핸들러를 연결하세요.' : '소스 예제를 기준으로 Expo 개발 빌드에는 config plugin과 네이티브 라이브러리를 연결하세요. Tauri 예제는 완성된 데스크톱 앱이 아니므로 앱에서 Rust 호출 경계도 구현해야 합니다.'),
      ...(product === 'rustra' ? [
        heading('예제에서 같은 Rust 호출 확인'),
        text('Linux 데스크톱과 x86_64 Android 에뮬레이터가 있다면 실행 모드 MCP를 연결하세요. `run_rust_pair`의 `preview`로 설치 대상을 확인한 뒤 `start` 한 번으로 두 앱을 빌드합니다. `status`의 양쪽 결과가 모두 `addNumbers(42,58) = 100`인지 확인하세요. 이 도구는 내 앱을 변경하지 않습니다.'),
        link('실행 모드 MCP 등록 · 준비물과 종료 방법', 'https://github.com/loopy-lim/unikit/tree/main/packages/mcp#rust-pair-runner'),
      ] : []),
      hostGuide('native'), hostGuide('tauri'),
      text('각 호스트에서 같은 입력으로 코어를 호출해 반환값을 비교하세요. UniKit UI 편집기 예제는 이 코어들을 설치하거나 호출하지 않습니다.'),
    ],
  };
  return {
    status: mode === 'new' ? 'source' : 'guide',
    title: mode === 'new' ? '한 편집기를 모바일과 데스크톱에서 열기' : '기존 Expo·Tauri 앱을 나란히 실행하기',
    summary: 'UniKit Markdown은 편집기와 서식 도구를 공유합니다. 모바일 문서와 데스크톱 파일은 따로 저장하며 서로 동기화하지 않습니다.',
    blocks: [
      heading('실행 전 준비'),
      text('공식 예제에는 Git, Bun, Node.js(예: 24.3 이상인 24.x), Rust와 데스크톱 창을 열 수 있는 환경이 필요합니다. 휴대폰에는 `apps/mobile/package.json`의 Expo SDK와 호환되는 Expo Go를 설치하고 컴퓨터와 같은 Wi-Fi에 연결하세요.'),
      link('Expo Go · SDK와 기기 선택', 'https://expo.dev/go'),
      link('Tauri v2 · OS별 필수 도구 (Linux WebKitGTK, Windows 빌드 도구 등)', 'https://v2.tauri.app/start/prerequisites/'),
      heading(mode === 'new' ? '예제 내려받고 실행하기' : '내 앱에서 실행하기'),
      ...(mode === 'new' ? [
        code('작업 폴더 · UniKit UI 예제 준비', `git clone --depth 1 ${UI_SOURCE}.git\ncd unikit-ui\nbun install --frozen-lockfile`),
      ] : [
        hostGuide('native'), hostGuide('tauri'),
        text('두 앱을 각각 실행할 수 있는 상태에서 시작하세요. 아래 명령의 `apps/mobile`과 `apps/desktop`은 공식 예제 경로입니다. 내 앱의 경로와 package.json 스크립트로 바꾸고, 개발 빌드가 필요한 앱은 `--go` 대신 설치한 개발 클라이언트를 사용하세요.'),
      ]),
      code('워크스페이스 루트 · Expo와 Tauri 함께 시작', `bunx mprocs@0.9.6 --names Expo,Tauri "${expoStart}" "${tauriStart}"`),
      text('Expo 로그의 QR을 스캔하세요. 데스크톱에서는 Rust 빌드가 끝나면 Tauri 창이 열립니다. 한쪽에서 실패하면 mprocs 목록에서 해당 로그를 선택하세요. 목록에서 `q`로 두 프로세스를 종료할 수 있습니다.'),
      heading('양쪽에서 저장 확인'),
      text('공식 예제 확인: Expo에서 ‘새 문서’를 열고 글을 입력한 뒤 목록으로 돌아가 다시 여세요. Tauri에서는 본문을 편집하고 ‘저장’으로 새 .md 파일을 만든 뒤 ‘열기’로 확인하세요.'),
      link('모바일 · 편집 화면과 앱 내부 저장소', `${UI_SOURCE}/tree/main/apps/mobile`),
      link('데스크톱 · 파일 열기·저장과 Tauri 설정', `${UI_SOURCE}/tree/main/apps/desktop`),
      heading('한쪽만 안 될 때'),
      text('QR 연결이 안 되면 같은 네트워크인지, Metro 포트(기본 8081)에 접근할 수 있는지 확인하세요. Tauri의 기본 포트는 1420입니다. 충돌 시 다른 프로젝트를 종료하지 말고 예제의 `vite.config.ts`와 `src-tauri/tauri.conf.json`의 `devUrl` 포트를 함께 바꾸세요.'),
      text('Linux에서 Tauri 창만 비어 있으면 먼저 Vite 주소를 브라우저에서 열어 보세요. 거기서 편집기가 보이면 프론트엔드 대신 WebKitGTK의 그래픽 설정을 점검하세요. Xvfb에서는 `WEBKIT_DISABLE_DMABUF_RENDERER=1`과 소프트웨어 렌더링으로 화면을 확인했습니다.'),
      text('로그를 분리하려면 mprocs를 종료한 뒤 워크스페이스 루트의 터미널 두 개에서 각각 실행하세요.'),
      code('터미널 A · Expo', expoStart), code('터미널 B · Tauri', tauriStart),
    ],
  };
}

const rustraAvailability = text('npm `@unikit-bridge/rustra@0.15.0`과 crates.io `unikit-bridge@0.13.0`은 버전 번호가 다릅니다. CLI 이름은 `rustra`입니다.');

export function recommendedProduct(platform: PlatformId): ProductId {
  return platform === 'server' ? 'rustra' : 'ui';
}

export function getRecipe(platform: PlatformId, product: ProductId, mode: ProjectMode): Recipe {
  if (platform === 'expo-tauri') return pairedRecipe(product, mode);
  if (platform === 'nsh') {
    if (product !== 'ui') return {
      status: 'unavailable', title: `${PRODUCT_LABELS[product]} — NSH 어댑터 미지원`,
      summary: 'NSH는 React Native나 브라우저가 아닙니다. 기존 JSI·WASM 예제를 그대로 사용할 수 없습니다.',
      blocks: [link('NSH 가이드', 'https://nsh.dev/')],
    };
    return {
      status: 'source', title: 'NSH 네이티브 화면에 UniKit 테마와 버튼 연결',
      summary: 'React 없이 NSH 0.8.1에서 실행합니다. npm UI 0.7.2에는 /nsh가 없어 해당 진입점이 있는 소스 빌드가 필요합니다.',
      blocks: [
        ...(mode === 'new' ? [code('unikit-ui 저장소 루트 · 설정 화면과 카탈로그 실행', 'bun install --frozen-lockfile\ncd experiments/nsh-settings\nnsh run .')] : [text('NSH 앱에 /nsh 진입점이 포함된 UI 패키지를 설치하세요. Starter에서는 vendor/unikit-ui.tgz를 준비한 뒤 로컬 CLI로 add nsh-ui를 실행합니다.')]),
        text('`@unikit-bridge/ui/nsh`에서 `applyTheme`과 `Button`을 가져옵니다. `mount` 전에 `applyTheme()`을 호출하고 버튼에는 `title`과 `onPress`를 전달합니다.'),
        text('카탈로그의 62종은 동작 예시입니다. React 컴포넌트 전체를 내보내는 패키지가 아닙니다.'),
        link('NSH 설정·카탈로그·A2UI 예제', 'https://github.com/loopy-lim/unikit-ui/tree/main/experiments/nsh-settings'),
      ],
    };
  }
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
        status: 'published',
        title: 'Node.js에서 Rust 함수 호출',
        summary: '게시된 CLI로 프로젝트를 만들고 Rust echo 응답을 확인합니다.',
        blocks: [
          rustraAvailability,
          text('준비물: Rust 툴체인, Node.js, Bun. 기존 앱과 별도 디렉터리에서 실행하세요.'),
          code('작업 디렉터리 · Node 프로젝트 생성 및 실행', 'bunx --bun @unikit-bridge/rustra@0.15.0 init my-core --host node --setup'),
          text('터미널에서 `hello from TypeScript`를 확인합니다.'),
          link('rustra 시작 가이드', PRODUCT_DOCS.rustra),
        ],
      };
    }
    const integration = platform === 'tauri' ? 'tauri-setup' : 'react-native-setup';
    return {
      status: 'guide',
      title: platform === 'server' ? '기존 서버에 Rust 코어 연결' : platform === 'tauri' ? 'Tauri 앱에 Rust 코어 연결' : 'React Native 앱에 Rust 코어 연결',
      summary: '호스트별로 생성한 클라이언트와 네이티브 코어를 연결합니다.',
      blocks: [
        rustraAvailability,
        ...(mode === 'new' ? [text('제품 저장소의 예제로 연결 구조를 먼저 확인합니다.'), link('호스트 예제', `${RUSTRA_SOURCE}/tree/main/examples/${platform === 'tauri' ? 'tauri-calculator' : 'react-native-calculator'}`)] : []),
        text(platform === 'tauri'
          ? '`unikit-bridge` 0.13.0의 tauri 기능은 Tauri 2.11.6을 요구합니다. 다른 버전에서는 앱 명령에서 `Package::invoke_json`으로 필요한 함수만 노출하세요. Tauri 설정과 생성된 클라이언트를 연결한 뒤 웹뷰에서 실제 Rust 호출을 확인합니다.'
          : platform === 'native'
            ? 'iOS·Android 네이티브 빌드 환경과 소스 체크아웃이 필요합니다. 생성된 클라이언트를 연결한 뒤 개발 빌드에서 실제 Rust 호출을 확인합니다.'
            : 'Cargo에 `unikit-bridge = "0.13.0"`을 추가하고, `unikit.json`에서 Node 또는 Bun 호스트를 구성합니다. 생성된 클라이언트에서 실제 Rust 호출을 확인합니다.'),
        link('호스트 연결 가이드', platform === 'server' ? `${RUSTRA_DOCS}/getting-started.md` : `${RUSTRA_DOCS}/extending/${integration}.md`),
      ],
    };
  }

  const browser = platform === 'web';
  const example = browser ? 'vite' : platform === 'native' ? 'react-native' : platform === 'tauri' ? 'tauri' : 'bun';
  return {
    status: 'guide',
    title: browser ? (mode === 'new' ? '브라우저에서 WASM 예제 확인' : '기존 웹 앱에 WASM 코어 연결') : (mode === 'new' ? '호스트 예제로 TypeScript 코어 살펴보기' : '기존 앱에 TypeScript 코어 연결'),
    summary: 'npm 미게시 상태입니다. 공식 소스 예제를 사용하세요.',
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
      if (block.kind === 'heading') lines.push(`#### ${block.text}`);
      if (block.kind === 'text') lines.push(block.text);
      if (block.kind === 'link') lines.push(`[${block.label}](${new URL(block.url, 'https://unikit.ll3.kr').href})`);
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
    '`projectMode`를 지원하는 MCP 서버에서는 `plan_setup({platform:"web", products:["ui"], projectMode:"existing"})`을 호출하세요. 해당 인자가 없으면 아래 레시피를 기준으로 요청하세요. 기본 MCP 서버는 플랜만 반환합니다. 별도로 켠 실행 모드의 `run_rust_pair`만 Rust 계산기 예제를 빌드하고 실행합니다.',
  ];
  for (const platform of PLATFORMS) {
    for (const mode of PROJECT_MODES) {
      lines.push('', renderPlan(platform, ALL_PRODUCTS, mode));
    }
  }
  lines.push('', '## 제품별 설치 문서', '', ...ALL_PRODUCTS.map(product => `- [${PRODUCT_LABELS[product]}](${PRODUCT_DOCS[product]})`));
  return `${lines.join('\n')}\n`;
}
