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
  return `UniKit 설치 플랜을 먼저 보여줘. 대상은 ${PLATFORM_LABELS[platform]}, 제품은 ${PRODUCT_LABELS[product]}, 프로젝트 상태는 ${PROJECT_MODE_LABELS[mode]}야. UniKit MCP에 projectMode 인자를 지원하는 서버가 연결되어 있으면 plan_setup({"platform":"${platform}","products":["${product}"],"projectMode":"${mode}"})을 사용하고, 아니면 https://unikit.ll3.kr/llms.txt에서 해당 절차를 찾아줘. 지원 여부와 전제 조건을 확인하고 파일 변경이나 명령 실행은 내가 승인하기 전에는 하지 마.`;
}
