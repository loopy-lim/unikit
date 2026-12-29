import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react';
import {
  ALL_PRODUCTS, PLATFORMS, PRODUCT_LABELS, PROJECT_MODES, PROJECT_MODE_LABELS,
  getRecipe, recommendedProduct, renderPlan, type PlatformId,
} from '../../packages/mcp/src/scenarios';
import { guideHref, readSelection } from '../guide-links';
import { chooseSetup, usePageSearch } from '../navigation';
import { CodeBlock, CopyButton } from './CopyButton';
import { GuidePage } from './GuidePage';

const SHORT_PLATFORM: Record<PlatformId, string> = { web: '브라우저', server: 'Node.js · Bun', native: 'Expo · RN', tauri: 'Tauri', 'expo-tauri': 'Expo + Tauri' };
const STATUS_LABELS = { published: 'npm 설치', source: '소스에서 실행', guide: '수동 연결', unavailable: '지원하지 않는 조합' };

function Choices<T extends string>({ legend, options, value, labels, onChange }: {
  legend: string; options: readonly T[]; value: T; labels: Record<T, string>; onChange: (option: T) => void;
}) {
  return <fieldset className="planner-field"><legend>{legend}</legend><div className="planner-options">
    {options.map(option => <label key={option} className="planner-option">
      <input type="radio" name={legend} value={option} checked={value === option} onChange={() => onChange(option)} />{labels[option]}
    </label>)}
  </div></fieldset>;
}

export function SetupPlanner() {
  const selection = readSelection(usePageSearch());
  const controls = useRef<HTMLDetailsElement>(null);
  const recipeHeading = useRef<HTMLHeadingElement>(null);
  const { platform, product, mode } = selection;
  const recipe = getRecipe(platform, product, mode);
  const alternative = platform === 'web' ? 'scriptca' : recommendedProduct(platform);
  useEffect(() => {
    const desktop = matchMedia('(min-width: 56rem)');
    const syncControls = () => { if (controls.current) controls.current.open = desktop.matches; };
    syncControls();
    desktop.addEventListener('change', syncControls);
    return () => desktop.removeEventListener('change', syncControls);
  }, []);
  const summary = `${PRODUCT_LABELS[product]} · ${SHORT_PLATFORM[platform]} · ${PROJECT_MODE_LABELS[mode]}`;
  return (
    <GuidePage title="설치 가이드" description="앱에서 쓸 도구와 실행 환경을 고르면 필요한 명령을 순서대로 볼 수 있습니다." sidebar={
      <details ref={controls} className="guide-settings">
        <summary className="site-focusable"><span>프로젝트 설정</span><ChevronDown size={16} aria-hidden /><small>{summary}</small></summary>
        <div className="planner-controls">
          <Choices legend="제품" options={ALL_PRODUCTS} value={product} labels={PRODUCT_LABELS} onChange={product => chooseSetup({ ...selection, product })} />
          <Choices legend="실행 환경" options={PLATFORMS} value={platform} labels={SHORT_PLATFORM} onChange={platform => chooseSetup({ ...selection, platform })} />
          <Choices legend="프로젝트 상태" options={PROJECT_MODES} value={mode} labels={PROJECT_MODE_LABELS} onChange={mode => chooseSetup({ ...selection, mode })} />
        </div>
      </details>
    }>
      <div className="planner-result-title">
        <div aria-live="polite" aria-atomic="true">
          <div className="recipe-identity">
            <img src={`/brand/${product}.svg`} width={28} height={28} alt="" />
            <h2 className="site-display product-name" ref={recipeHeading} tabIndex={-1} data-section-heading>{PRODUCT_LABELS[product]}</h2>
            <span className="recipe-status" data-status={recipe.status}>{STATUS_LABELS[recipe.status]}</span>
          </div>
          <h3 className="product-description">{recipe.title}</h3>
          <p>{recipe.summary}</p>
        </div>
        {recipe.status !== 'unavailable' && <div className="guide-actions"><CopyButton key={summary} text={renderPlan(platform, [product], mode)} label="설치 플랜 복사" />
          <a className="detail-link site-focusable" href={guideHref('mcp', selection)}>AI에 요청 <ArrowRight size={16} aria-hidden /></a></div>}
      </div>
      {platform === 'expo-tauri' && product === 'ui' && <div className="paired-screens" aria-label="UniKit Markdown 실행 화면" role="group">
        <figure><a className="site-focusable" href="/screens/expo-markdown.webp"><img src="/screens/expo-markdown.webp" width={780} height={1440} alt="Expo Go에서 연 UniKit Markdown 편집 화면 확대" /></a><figcaption>Expo · Android</figcaption></figure>
        <figure><a className="site-focusable" href="/screens/tauri-markdown.webp"><img src="/screens/tauri-markdown.webp" width={1080} height={720} alt="Tauri 창에서 연 UniKit Markdown 편집 화면 확대" /></a><figcaption>Tauri · Linux</figcaption></figure>
      </div>}
      <div className="recipe-blocks" key={summary}>
        {recipe.blocks.map((block, index) => {
          if (block.kind === 'heading') return <h4 key={index}>{block.text}</h4>;
          if (block.kind === 'code') return <CodeBlock key={index} className="guide-code" title={block.title} lang={block.lang} code={block.code} defaultWrap />;
          if (block.kind === 'link') return <a key={index} className="site-focusable detail-link" href={block.url}><BookOpen size={16} aria-hidden />{block.label}<ArrowUpRight size={16} aria-hidden /></a>;
          return <p key={index}>{block.text.split(/(`[^`]+`)/g).map((part, i) => part.startsWith('`') ? <code key={i} className="inline-code site-mono">{part.slice(1, -1)}</code> : part)}</p>;
        })}
        {recipe.status === 'unavailable' && <button type="button" className="site-focusable detail-link" onClick={() => { chooseSetup({ ...selection, product: alternative }); recipeHeading.current?.focus(); }}>
          {PRODUCT_LABELS[alternative]} 플랜 보기 <ArrowRight size={16} aria-hidden />
        </button>}
      </div>
    </GuidePage>
  );
}
