import { ALL_PRODUCTS, PLATFORMS, PLATFORM_LABELS, PRODUCT_LABELS, PROJECT_MODES, PROJECT_MODE_LABELS, recommendedProduct, type PlatformId, type ProductId, type ProjectMode } from '../packages/mcp/src/scenarios';

export type SetupSelection = { platform: PlatformId; product: ProductId; mode: ProjectMode };

export function readSelection(search: string): SetupSelection {
  const params = new URLSearchParams(search);
  const product = ALL_PRODUCTS.find(value => value === params.get('product'));
  const platform = PLATFORMS.find(value => value === params.get('platform')) ?? (product === 'rustra' ? 'server' : 'web');
  return { platform, product: product ?? recommendedProduct(platform), mode: PROJECT_MODES.find(value => value === params.get('mode')) ?? 'existing' };
}

export function guideHref(page: 'setup' | 'mcp', selection: SetupSelection) {
  const { product, platform, mode } = selection;
  return `/${page}?${new URLSearchParams({ product, platform, mode })}`;
}

export function setupPrompt({ platform, product, mode }: SetupSelection) {
  const pair = platform === 'expo-tauri' && product === 'rustra'
    ? '\n실행 모드가 연결돼 있으면 run_rust_pair({"action":"preview"})로 대상과 준비물을 보여줘. 내가 승인하면 start 한 번으로 두 앱을 실행하고 status에서 양쪽 Rust 결과를 확인해.' : '';
  return `${PLATFORM_LABELS[platform]} · ${PROJECT_MODE_LABELS[mode]}: ${PRODUCT_LABELS[product]} 설치 절차와 전제 조건을 알려줘.\nplan_setup({"platform":"${platform}","products":["${product}"],"projectMode":"${mode}"})을 사용해. MCP가 없거나 이 플랫폼 또는 projectMode를 지원하지 않으면 https://unikit.ll3.kr/llms.txt를 참고해.\n내 승인 전에는 파일을 바꾸거나 명령을 실행하지 마.${pair}`;
}
