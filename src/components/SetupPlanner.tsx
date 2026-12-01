import { useState, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Bot, Terminal } from 'lucide-react';
import {
  ALL_PRODUCTS, PLATFORMS, PLATFORM_LABELS, PRODUCT_LABELS, PROJECT_MODES, PROJECT_MODE_LABELS,
  getRecipe, recommendedProduct, renderPlan, type PlatformId, type ProductId, type ProjectMode,
} from '../../packages/mcp/src/scenarios';
import { followSection } from '../navigation';
import { SHELL } from '../site';
import { CodeBlock, CopyButton } from './CopyButton';

export type SetupSelection = { platform: PlatformId; product: ProductId; mode: ProjectMode };

const SHORT_PLATFORM: Record<PlatformId, string> = { web: '브라우저', server: 'Node.js · Bun', native: 'React Native', tauri: 'Tauri' };
const STATUS_LABELS = { published: 'npm 설치', source: '소스에서 실행', guide: '수동 연결', unavailable: '지원하지 않는 조합' };

function inlineCode(text: string): ReactNode {
  return text.split(/(`[^`]+`)/g).map((part, index) => part.startsWith('`') && part.endsWith('`')
    ? <code key={index} className="site-mono inline-code">{part.slice(1, -1)}</code>
    : part);
}

function Choices<T extends string>({ name, legend, options, value, label, onChange }: {
  name: string;
  legend: string;
  options: readonly T[];
  value: T;
  label: (option: T) => ReactNode;
  onChange: (option: T) => void;
}) {
  return (
    <fieldset className="planner-field">
      <legend>{legend}</legend>
      <div className="planner-options">
        {options.map(option => (
          <label key={option} className="planner-option">
            <input id={`${name}-${option}`} type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
            <span>{label(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SetupPlanner({ selection, onChange }: { selection: SetupSelection; onChange: (selection: SetupSelection) => void }) {
  const { platform, product, mode } = selection;
  const [delivery, setDelivery] = useState<'manual' | 'agent'>('manual');
  const suggested = recommendedProduct(platform);
  const recipe = getRecipe(platform, product, mode);
  const plan = renderPlan(platform, [product], mode);
  const prompt = `UniKit 설치 플랜을 먼저 보여줘. 대상은 ${PLATFORM_LABELS[platform]}, 제품은 ${PRODUCT_LABELS[product]}, 프로젝트 상태는 ${PROJECT_MODE_LABELS[mode]}야. UniKit MCP에 projectMode 인자를 지원하는 서버가 연결되어 있으면 plan_setup({"platform":"${platform}","products":["${product}"],"projectMode":"${mode}"})을 사용하고, 아니면 https://unikit.ll3.kr/llms.txt에서 해당 절차를 찾아줘. 지원 여부와 전제 조건을 확인하고 파일 변경이나 명령 실행은 내가 승인하기 전에는 하지 마.`;
  const summaryKey = `${platform}-${product}-${mode}`;
  const alternative = platform === 'web' ? 'scriptca' : suggested;

  return (
    <section id="setup" className="landing-section setup-section">
      <div className={SHELL}>
        <div className="section-intro">
          <p className="section-kicker site-mono">03 / 설치 가이드</p>
          <h2 className="section-title" data-section-heading tabIndex={-1}>내 앱에 맞는 설치 방법.</h2>
          <p>실행 환경과 제품을 고르면 설치 명령, 소스 예제 또는 수동 연결 문서를 안내합니다.</p>
        </div>
        <div className="planner-grid">
          <div className="planner-controls">
            <Choices name="setup-platform" legend="1. 어디에서 실행하나요?" options={PLATFORMS} value={platform} label={option => SHORT_PLATFORM[option]}
              onChange={next => onChange({ ...selection, platform: next, product: getRecipe(next, product, mode).status === 'unavailable' ? recommendedProduct(next) : product })} />
            <Choices name="setup-product" legend="2. 무엇을 추가하나요?" options={ALL_PRODUCTS} value={product} label={option => <>{PRODUCT_LABELS[option]}{option === suggested && <small>추천</small>}</>}
              onChange={next => onChange({ ...selection, product: next })} />
            <Choices name="setup-mode" legend="3. 프로젝트 상태" options={PROJECT_MODES} value={mode} label={option => PROJECT_MODE_LABELS[option]}
              onChange={next => onChange({ ...selection, mode: next })} />
          </div>
          <div className="planner-result">
            <div className="planner-delivery" role="group" aria-label="설치 안내 방식">
              <button type="button" className="site-focusable" aria-pressed={delivery === 'manual'} onClick={() => setDelivery('manual')}><Terminal className="size-4" aria-hidden /> 직접 설치</button>
              <button type="button" className="site-focusable" aria-pressed={delivery === 'agent'} onClick={() => setDelivery('agent')}><Bot className="size-4" aria-hidden /> AI에 요청</button>
            </div>
            <div className="planner-result-body">
              <div className="planner-result-title">
                <div aria-live="polite" aria-atomic="true">
                  <span className="recipe-status" data-status={recipe.status}>{STATUS_LABELS[recipe.status]}</span>
                  <h3>{recipe.title}</h3>
                  <p>{recipe.summary}</p>
                </div>
                {delivery === 'manual' && recipe.status !== 'unavailable' && <CopyButton key={summaryKey} text={plan} label="설치 플랜 복사" />}
              </div>
              {delivery === 'manual' || recipe.status === 'unavailable' ? (
                <div className="recipe-blocks" key={summaryKey}>
                  {recipe.blocks.map((block, index) => {
                    if (block.kind === 'code') return <CodeBlock key={index} title={block.title} lang={block.lang} code={block.code} />;
                    if (block.kind === 'link') return <a key={index} className="site-focusable detail-link" href={block.url}><BookOpen className="size-4 shrink-0" aria-hidden />{block.label}<ArrowUpRight className="size-4 shrink-0" aria-hidden /></a>;
                    return <p key={index}>{inlineCode(block.text)}</p>;
                  })}
                  {recipe.status === 'unavailable' && (
                    <button type="button" className="site-focusable detail-link" onClick={() => {
                      onChange({ ...selection, product: alternative });
                      document.getElementById(`setup-product-${alternative}`)?.focus();
                    }}>
                      {PRODUCT_LABELS[alternative]} 플랜 보기 <ArrowRight className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
              ) : (
                <div className="recipe-blocks" key={summaryKey}>
                  <p>아래 요청을 코딩 에이전트에 붙여넣으세요. MCP를 연결하지 않아도 공개 설치 문서를 사용할 수 있습니다.</p>
                  <CodeBlock title="에이전트에게 보낼 요청" code={prompt} wrap />
                  <a href="#mcp" className="site-focusable detail-link" onClick={event => followSection(event)}>MCP 연결 방법 <ArrowRight className="size-4" aria-hidden /></a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
