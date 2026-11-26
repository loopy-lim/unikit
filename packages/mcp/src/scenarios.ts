/*
 * unikit-bridge 제품군 도입 시나리오 — MCP plan_setup 도구와 포털 llms.txt가
 * 같이 쓰는 단일 출처(직접 편집하는 저작 데이터 · sync:data 대상 아님).
 * 명령·전제 조건은 각 제품 문서에서 가져왔고, 세부 근거는 get_docs(제품 llms.txt)로.
 * 버전을 명시하지 않는 명령은 bunx가 항상 최신을 가져오는 방식 — rustra는 init
 * 스캐폴드가 네이티브 라이브러리·어댑터·생성물 버전을 맞춰 고정해요.
 */

export type PlatformId = "web" | "native" | "tauri";
export type ProductId = "ui" | "rustra" | "scriptca";

export const PRODUCT_LABELS: Record<ProductId, string> = {
  ui: "UniKit UI",
  rustra: "rustra",
  scriptca: "scriptca",
};

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  web: "웹 앱(Next.js · Vite)",
  native: "네이티브 앱(Expo · React Native)",
  tauri: "데스크톱 앱(Tauri)",
};

export const ALL_PRODUCTS: ProductId[] = ["ui", "rustra", "scriptca"];

export type Prereq = {
  product: ProductId;
  label: string;
  check: string;
  fix: string;
};

export type Step = {
  product: ProductId;
  title: string;
  /** markdown 본문 — 명령은 sh 코드 블록으로 */
  body: string[];
};

export type Verify = {
  product: ProductId;
  text: string;
};

export type Scenario = {
  id: PlatformId;
  title: string;
  summary: string;
  prereqs: Prereq[];
  steps: Step[];
  verify: Verify[];
};

const UI_WEB_STEP: Step = {
  product: "ui",
  title: "npm 패키지로 설치",
  body: [
    "```sh",
    "bun add @unikit-bridge/ui class-variance-authority clsx tailwind-merge lucide-react",
    "```",
    "전역 CSS(Next.js면 `app/globals.css`)에 세 줄을 추가해요(`@source` 경로는 CSS 파일 위치 기준 상대 경로):",
    "```css",
    "@custom-variant dark (&:where(.dark, .dark *));",
    "@custom-variant web (&:where(:root, :root *));   /* web: 접두 클래스 활성화 */",
    "@source '../node_modules/@unikit-bridge/ui/src'; /* 패키지 내부 클래스 스캔 */",
    "```",
    "Next.js 프로젝트면 `next.config.ts`에 `transpilePackages: [\"@unikit-bridge/ui\"]` 한 줄(패키지가 TS 소스 배포라서). 디자인 토큰 20종은 레지스트리에서 한 줄로 받아요:",
    "```sh",
    "bunx shadcn@latest add https://ui.ll3.kr/r/theme.json -y",
    "```",
    "프리셋 교체는 `theme-blue`·`theme-emerald`·`theme-amber`, 오버레이 등장 애니메이션은 `animations` 항목을 같은 방식으로 add. 컴포넌트는 `@unikit-bridge/ui` 배럴에서 import해요 — 차트는 `/chart`, 마크다운 에디터는 `/editor` 진입점(엔진 peer는 선택).",
  ],
};

/** scriptca Path A — npm 게시 전이라 체크아웃을 경유하는 공통 절차.
 * host는 bun|node|vite|next|react-native|tauri|lynx. run=false 호스트(RN·Tauri)는
 * 앱 시동이 플랫폼 도구로 넘어가서 doctor·build까지만 돈다. */
function scriptcaPathA(host: string, run = true): string[] {
  const drive = run
    ? "cd my-core && bun install && bun run doctor && bun run build && bun start"
    : "cd my-core && bun install && bun run doctor && bun run build";
  return [
    "```sh",
    "git clone https://github.com/loopy-lim/scriptca ~/src/scriptca",
    "cd ~/src/scriptca && bun install && bun run build",
    "```",
    "스캐폴드는 체크아웃 밖 임의 디렉터리에서(`--from`에 절대 경로):",
    "```sh",
    `bun ~/src/scriptca/packages/cli/dist/index.js init my-core --host ${host} --from ~/src/scriptca`,
    drive,
    "```",
    "npm 게시 후(Path B)엔 한 줄로 줄어들어요: `bunx @unikit-bridge/scriptca init my-core --host " + host + "`.",
  ];
}

const SCRIPTCA_NOTE =
  "코어는 `src/core.ts`(export 함수들이 그대로 타입 안전 표면이 돼요), 앱은 `@unikit-bridge/scriptca-client` import 하나로 소비 — export conditions가 환경별 플레이버를 골라요. 기존 Vite/Next 앱에 붙이는 drop-in 번들러 플러그인은 get_docs({product:\"scriptca\"}) 참조.";

export const SCENARIOS: Scenario[] = [
  {
    id: "web",
    title: "웹 앱 — Next.js · Vite React",
    summary:
      "이미 있는 React 앱에 UI 킷을 얹고, 필요하면 Rust 코어(rustra)와 TS→네이티브 코어(scriptca)를 추가해요.",
    prereqs: [
      {
        product: "rustra",
        label: "Rust 툴체인 1.88+(MSRV)",
        check: "rustc --version",
        fix: "rustup 설치 — https://rustup.rs (저장소 개발은 1.95.0 사용)",
      },
      {
        product: "scriptca",
        label: "clang(또는 cc)",
        check: "clang --version",
        fix: "macOS: xcode-select --install · Linux: sudo apt install clang",
      },
      {
        product: "scriptca",
        label: "Bun ≥ 1.2",
        check: "bun --version",
        fix: "curl -fsSL https://bun.sh/install | bash",
      },
    ],
    steps: [
      UI_WEB_STEP,
      {
        product: "rustra",
        title: "Rust 코어와 타입 안전 클라이언트",
        body: [
          "새 프로젝트면 한 명령으로 끝까지(스캐폴드 → 클라이언트 생성 → 빌드 → echo 데모 호출):",
          "```sh",
          "bunx --bun @unikit-bridge/rustra init my-project --setup",
          "```",
          "기본 호스트는 Node, Bun FFI는 `--host bun`. 이미 있는 Node/Bun 프로젝트에 넣을 때는 `unikit.json`을 준비한 뒤 `unikit setup --config unikit.json --run`.",
          "Rust 표면은 `src/lib.rs`의 `#[command]` 함수·`#[bridge_type]` 구조체, 호출부는 생성된 진입점(`./generated/node.js` 등)이 연결을 소유해요 — 호출을 마치면 `unikit.dispose()`로 정리. 소비 규칙 전체는 get_docs({product:\"rustra\"}).",
        ],
      },
      {
        product: "scriptca",
        title: "TypeScript 코어를 네이티브 라이브러리로",
        body: [
          "`@unikit-bridge/scriptca`가 아직 npm에 없어서(2026-11-16 기준) 체크아웃 경유로 시작해요(Path A):",
          ...scriptcaPathA("bun"),
          SCRIPTCA_NOTE,
        ],
      },
    ],
    verify: [
      {
        product: "ui",
        text: "페이지에서 `Button`을 렌더해 보고 `bun run build`(또는 `next build`)가 통과하는지 확인.",
      },
      {
        product: "rustra",
        text: "스캐폴드 디렉터리에서 `bun run start` — echo 데모 출력이 나오면 성공.",
      },
      {
        product: "scriptca",
        text: "스캐폴드 디렉터리에서 `bun start` — `{\"sum\":42,\"hi\":\"hello, bun\"}` 출력이 나오면 성공.",
      },
    ],
  },
  {
    id: "native",
    title: "네이티브 앱 — Expo · React Native",
    summary:
      "같은 UI 소스가 uniwind로 렌더되고, rustra·scriptca가 RN 호스트용 네이티브 코어를 연결해요.",
    prereqs: [
      {
        product: "ui",
        label: "Expo 프로젝트(create-expo-app 등)",
        check: "test -f app.json && echo expo",
        fix: "bunx create-expo-app@latest my-app --template blank-typescript",
      },
      {
        product: "rustra",
        label:
          "Rust + iOS: Xcode·CocoaPods / Android: SDK·NDK 27+·Java 17(+C++ 컴파일러·CMake)",
        check: "rustc --version",
        fix: "https://rustup.rs · 각 플랫폼 스택은 rustra 전제 조건 표(get_docs) 참조",
      },
      {
        product: "scriptca",
        label: "Bun ≥ 1.2 + clang(또는 cc)",
        check: "bun --version && clang --version",
        fix: "bun.sh · macOS: xcode-select --install / Linux: sudo apt install clang",
      },
    ],
    steps: [
      {
        product: "ui",
        title: "네이티브(uniwind) 엔진으로 설치",
        body: [
          "```sh",
          "bun add @unikit-bridge/ui class-variance-authority clsx tailwind-merge lucide-react-native",
          "bun add uniwind react-native",
          "```",
          "Metro 설정에 uniwind를 끼우고 전역 CSS를 등록해요(동작하는 실물 설정은 UI 저장소 데모 앱 `apps/expo/metro.config.js`·`apps/expo/global.css`을 그대로 참고):",
          "```js",
          "// metro.config.js",
          "const { getDefaultConfig } = require(\"expo/metro-config\");",
          "const { withUniwindConfig } = require(\"uniwind/metro\");",
          "module.exports = withUniwindConfig(getDefaultConfig(__dirname), {",
          "  cssEntryFile: \"./global.css\",",
          "});",
          "```",
          "`global.css`에는 `@import 'tailwindcss'; @import 'uniwind';`와 `@source './node_modules/@unikit-bridge/ui/src';`를 넣고, 토큰 값은 `theme` 레지스트리 항목(ui.ll3.kr/r/theme.json)을 출처로 `:root`/`.dark` 블록에 받아요. import·className은 웹과 같은 배럴·같은 소스예요.",
        ],
      },
      {
        product: "rustra",
        title: "React Native 호스트로 init",
        body: [
          "```sh",
          "bunx --bun @unikit-bridge/rustra init my-project --host react-native --setup",
          "```",
          "setup이 생성 모듈을 연결하고 `unikit:ios`·`unikit:android` 준비 스크립트를 만들어요. 네이티브 전용 앱은 `--run` 없이 setup을 돌린 뒤 기존 플랫폼 명령으로 빌드·실행해요(준비 완료가 시뮬레이터·실기기 검증까지를 뜻하지는 않음). RN 어댑터는 Nitro 계열 — capability 차이는 get_docs({product:\"rustra\"}).",
        ],
      },
      {
        product: "scriptca",
        title: "React Native 호스트",
        body: [
          "Path A(체크아웃 경유)로 RN 호스트 스캐폴드(앱 시동은 플랫폼 도구 — doctor·build까지):",
          ...scriptcaPathA("react-native", false),
          "⚠️ Android 앱 gradle에 `externalNativeBuild` 블록을 직접 추가하면 안 돼요 — RN 0.88 gradle 플러그인 충돌로 기동 크래시(실측 원인). Expo는 `/expo` config plugin이 prebuild 때 네이티브 연결을 전부 처리해요.",
        ],
      },
    ],
    verify: [
      {
        product: "ui",
        text: "`bunx expo start` → 앱에서 Button·Card가 웹과 같은 모습으로 렌더되는지 확인.",
      },
      {
        product: "rustra",
        text: "`unikit doctor`가 RN 전제(Xcode·NDK 등)를 전부 ✓로 보고하는지 확인.",
      },
      {
        product: "scriptca",
        text: "`bun run doctor` — `bun ✓ · clang ✓`가 나오고 빌드가 `.scriptca/` 산출물을 내는지 확인.",
      },
    ],
  },
  {
    id: "tauri",
    title: "데스크톱 앱 — Tauri",
    summary: "프론트엔드는 웹과 같은 절차, 코어들은 Tauri 호스트로 연결해요.",
    prereqs: [
      {
        product: "ui",
        label: "Tauri 프로젝트(프론트엔드 Vite 등)",
        check: "test -f src-tauri/tauri.conf.json && echo tauri",
        fix: "bunx create-tauri-app@latest my-app",
      },
      {
        product: "rustra",
        label: "Rust 툴체인 1.88+ + 플랫폼 링커",
        check: "rustc --version",
        fix: "https://rustup.rs — Tauri 빌드에도 Rust가 필요해요",
      },
      {
        product: "scriptca",
        label: "Bun ≥ 1.2 + clang(또는 cc)",
        check: "bun --version && clang --version",
        fix: "bun.sh · macOS: xcode-select --install / Linux: sudo apt install clang",
      },
    ],
    steps: [
      UI_WEB_STEP,
      {
        product: "rustra",
        title: "Tauri 호스트로 init",
        body: [
          "```sh",
          "bunx --bun @unikit-bridge/rustra init my-project --host tauri --setup",
          "```",
          "어댑터 import는 `@unikit-bridge/rustra/tauri` 서브패스 — setup 출력의 등록 헬퍼를 앱에 붙여요.",
        ],
      },
      {
        product: "scriptca",
        title: "Tauri 호스트",
        body: [
          "Path A(체크아웃 경유)로 Tauri 호스트 스캐폴드(앱 시동은 플랫폼 도구 — doctor·build까지):",
          ...scriptcaPathA("tauri", false),
          "init이 호스트 README에 네이티브 링킹 레시피를 출력해요 — 그 레시피를 따라 Tauri 설정에 연결합니다.",
        ],
      },
    ],
    verify: [
      {
        product: "ui",
        text: "프론트엔드 빌드(`bun run build`)가 통과하고 Tauri 웹뷰에서 컴포넌트가 렌더되는지 확인.",
      },
      {
        product: "rustra",
        text: "데모 호출(echo)이 Tauri 앱에서 타입 안전 클라이언트로 동작하는지 확인.",
      },
      {
        product: "scriptca",
        text: "`bun run build`가 `.scriptca/` 네이티브 산출물을 내는지 확인.",
      },
    ],
  },
];

/** step 제목 조립 — "### 1. UniKit UI — npm 패키지로 설치" */
function stepHeading(index: number, step: Step): string {
  return `### ${index + 1}. ${PRODUCT_LABELS[step.product]} — ${step.title}`;
}

/** plan_setup 본문 — 시나리오를 제품 선택으로 걸러 실행 가능한 체크리스트로 */
export function renderPlan(platform: PlatformId, products: ProductId[]): string {
  const scenario = SCENARIOS.find((s) => s.id === platform);
  if (!scenario) {
    return `플랫폼 "${platform}"이(가) 없어요. 사용 가능: ${SCENARIOS.map((s) => s.id).join(", ")}`;
  }
  const selected = products.length ? products : ALL_PRODUCTS;
  const pick = <T extends { product: ProductId }>(list: T[]): T[] =>
    list.filter((entry) => selected.includes(entry.product));

  const lines: string[] = [
    `## unikit-bridge 도입 플랜 — ${scenario.title}`,
    `대상 제품: ${selected.map((p) => PRODUCT_LABELS[p]).join(" + ")}`,
    "",
    "아래 sh 블록을 위에서 아래로 순서대로 실행하세요(프로젝트 루트 기준). 블록이 디렉터리를 옮기면 다음 단계 전에 루트로 돌아오고, 오류가 나면 해당 제품의 get_docs로 원인을 확인하세요.",
  ];

  const prereqs = pick(scenario.prereqs);
  lines.push("", "### 0. 전제 조건 확인");
  if (prereqs.length) {
    for (const p of prereqs) {
      lines.push(`- ${p.label} — \`${p.check}\` · 없으면: ${p.fix}`);
    }
  } else {
    lines.push("- 추가 전제 없음 — Node/Bun·TS 환경이면 충분해요.");
  }

  pick(scenario.steps).forEach((step, index) => {
    lines.push("", stepHeading(index, step));
    lines.push(...step.body);
  });

  const verify = pick(scenario.verify);
  if (verify.length) {
    lines.push("", "### 검증");
    for (const v of verify) {
      lines.push(`- ${PRODUCT_LABELS[v.product]}: ${v.text}`);
    }
  }

  lines.push(
    "",
    "설치 후: 컴포넌트 추가·소스 열람은 search_items·view_item·get_install_command, 제품별 심층 규칙은 get_docs({product:...}).",
  );
  return lines.join("\n");
}

/** 포털 public/llms.txt 본문 — unikit.ll3.kr/llms.txt로 서빙되는 제품군 레시피 */
export function renderLlmsTxt(): string {
  const lines: string[] = [
    "# unikit-bridge",
    "",
    "> ll3.kr 툴체인 패밀리 — UniKit UI(한 벌 소스로 웹+React Native 렌더) · rustra(Rust 코어 → 타입 안전 TS 클라이언트) · scriptca(TS 코어 → 네이티브 라이브러리)를 한 번에 도입하는 레시피. 이 문서를 읽은 AI 에이전트는 아래 시나리오를 그대로 실행해 프로젝트에 제품군을 설치할 수 있어요.",
    "",
    "제품: UniKit UI(ui.ll3.kr · npm `@unikit-bridge/ui`) · rustra(rustra.ll3.kr · npm `@unikit-bridge/rustra`) · scriptca(scriptca.ll3.kr · npm `@unikit-bridge/scriptca`). 각 제품의 심층 규칙은 MCP `get_docs({product:...})` 또는 저장소 루트 llms.txt.",
    "",
    "## AI 에이전트로 한 번에 설치하기",
    "",
    "MCP 서버를 연결하면 도구가 플랜을 만들어 줘요:",
    "",
    "```sh",
    "claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp",
    "```",
    "",
    "연결 후 `plan_setup({platform:\"web\", products:[\"ui\",\"rustra\"]})`을 호출하면 전제 조건 검사부터 검증까지 순서대로 된 실행 가능 체크리스트를 돌려줘요 — 그대로 실행하면 설치가 끝납니다. MCP 없이 진행할 때는 아래 시나리오를 그대로 따르면 돼요. 사용자 예시 요청: 「unikit.ll3.kr/llms.txt 레시피를 따라 이 프로젝트에 UniKit UI와 rustra를 설치해줘」.",
  ];
  for (const scenario of SCENARIOS) {
    lines.push("", `## 시나리오 — ${scenario.title}`, "", scenario.summary, "", "### 전제 조건");
    for (const p of scenario.prereqs) {
      lines.push(`- ${PRODUCT_LABELS[p.product]}용 — ${p.label} — \`${p.check}\` · 없으면: ${p.fix}`);
    }
    scenario.steps.forEach((step, index) => {
      lines.push("", stepHeading(index, step));
      lines.push(...step.body);
    });
    lines.push("", "### 검증");
    for (const v of scenario.verify) {
      lines.push(`- ${PRODUCT_LABELS[v.product]}: ${v.text}`);
    }
  }
  lines.push(
    "",
    "## 제품별 심층 문서",
    "",
    "- UniKit UI — https://ui.ll3.kr · 설치 절차 https://ui.ll3.kr/docs/install · 규칙은 MCP get_docs({product:\"unikit-ui\"})",
    "- rustra — https://rustra.ll3.kr · 시작하기 https://rustra.ll3.kr/docs/getting-started · 규칙은 MCP get_docs({product:\"rustra\"})",
    "- scriptca — https://scriptca.ll3.kr · 시작하기 https://scriptca.ll3.kr/docs/getting-started · 규칙은 MCP get_docs({product:\"scriptca\"})",
    "- 이 포털 — https://unikit.ll3.kr · 저장소 github.com/loopy-lim/unikit",
  );
  return `${lines.join("\n")}\n`;
}
