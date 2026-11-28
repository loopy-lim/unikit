import { Fragment, useState, type ReactNode } from 'react';
import { AlertTriangle, Check, CheckCircle2, ChevronDown } from 'lucide-react';
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger, cn } from '@unikit-bridge/ui';
import { ALL_PRODUCTS, PLATFORM_LABELS, PRODUCT_LABELS, SCENARIOS, renderPlan, type PlatformId, type ProductId } from '../../packages/mcp/src/scenarios';
import { SHELL } from '../site';
import { CodeBlock, CopyButton } from './CopyButton';

const TAB_SHORT_LABELS: Record<PlatformId, string> = {
  web: '웹 앱',
  native: '네이티브',
  tauri: 'Tauri',
};

type StepBlock =
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'warning'; text: string }
  | { kind: 'text'; text: string };

function parseStepBody(lines: string[]): StepBlock[] {
  const blocks: StepBlock[] = [];
  let codeLines: string[] | null = null;
  let codeLang = 'sh';

  for (const line of lines) {
    if (codeLines !== null) {
      if (line.trim() === '```') {
        blocks.push({ kind: 'code', lang: codeLang, code: codeLines.join('\n') });
        codeLines = null;
      } else {
        codeLines.push(line);
      }
      continue;
    }

    const fenceMatch = /^```(\w*)$/.exec(line.trim());
    if (fenceMatch) {
      codeLang = fenceMatch[1] || 'sh';
      codeLines = [];
      continue;
    }

    if (line.startsWith('⚠️')) {
      blocks.push({ kind: 'warning', text: line.replace(/^⚠️\s*/, '') });
      continue;
    }

    if (line.trim()) {
      blocks.push({ kind: 'text', text: line });
    }
  }

  if (codeLines !== null && codeLines.length > 0) {
    blocks.push({ kind: 'code', lang: codeLang, code: codeLines.join('\n') });
  }
  return blocks;
}

function renderInlineCode(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={index}
          className="site-mono rounded bg-muted px-1.5 py-0.5 text-[0.88em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function SetupPlanner() {
  const [platform, setPlatform] = useState<PlatformId>('web');
  const [selectedProducts, setSelectedProducts] = useState<ProductId[]>(['ui']);

  const selected = ALL_PRODUCTS.filter((id) => selectedProducts.includes(id));
  const scenario = SCENARIOS.find((s) => s.id === platform) ?? SCENARIOS[0];
  const hasSelection = selected.length > 0;

  const filteredPrereqs = scenario.prereqs.filter((item) => selected.includes(item.product));
  const filteredSteps = scenario.steps.filter((item) => selected.includes(item.product));
  const filteredVerify = scenario.verify.filter((item) => selected.includes(item.product));

  const planMarkdown = hasSelection ? renderPlan(platform, selected) : '';
  const mcpCallSnippet =
    selected.length === ALL_PRODUCTS.length
      ? `plan_setup({ platform: "${platform}" })`
      : `plan_setup({ platform: "${platform}", products: ${JSON.stringify(selected)} })`;
  const agentPrompt = hasSelection
    ? `unikit.ll3.kr/llms.txt 레시피를 따라 이 ${PLATFORM_LABELS[platform]} 프로젝트에 ${selected.map((id) => PRODUCT_LABELS[id]).join(', ')}를 설치해줘.`
    : '';

  const toggleProduct = (id: ProductId) => {
    setSelectedProducts((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : ALL_PRODUCTS.filter((item) => item === id || prev.includes(item)),
    );
  };

  return (
    <section id="setup" className="scroll-mt-20 border-b border-border/60 py-12 sm:py-14 lg:py-16">
      <div className={SHELL}>
        <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">빠른 도입</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          플랫폼과 제품을 고르면 필요한 명령만 추려 줍니다.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
          <Tabs
            value={platform}
            onValueChange={(value) => setPlatform(value as PlatformId)}
            className="gap-0"
          >
            <div className="border-b border-border bg-muted/25 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <TabsList className="web:w-full sm:web:w-fit">
                  {SCENARIOS.map((s) => (
                    <TabsTrigger key={s.id} value={s.id} className="cursor-pointer sm:px-3">
                      {TAB_SHORT_LABELS[s.id]}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <span className="site-mono text-xs text-muted-foreground">{PLATFORM_LABELS[platform]}</span>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2" role="group" aria-label="도입할 제품 선택">
                <span className="mr-1 text-xs font-medium text-muted-foreground">제품</span>
                {ALL_PRODUCTS.map((id) => {
                  const active = selected.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleProduct(id)}
                      className={cn(
                        'site-focusable inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors sm:text-sm',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                      )}
                    >
                      {active && <Check className="size-3.5 shrink-0" aria-hidden />}
                      <span>{PRODUCT_LABELS[id]}</span>
                    </button>
                  );
                })}
                {selected.length < ALL_PRODUCTS.length && (
                  <button
                    type="button"
                    onClick={() => setSelectedProducts(ALL_PRODUCTS)}
                    className="site-focusable inline-flex h-8 cursor-pointer items-center rounded-md px-2.5 text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                  >
                    전체 선택
                  </button>
                )}
              </div>

              <div className="mt-3.5 flex flex-col gap-2.5 border-t border-border/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="site-mono min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-xs text-muted-foreground">
                  {hasSelection ? mcpCallSnippet : '제품을 하나 이상 선택하면 plan_setup 호출 예시가 표시됩니다.'}
                </code>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <CopyButton
                    text={agentPrompt}
                    label="프롬프트 복사"
                    disabled={!hasSelection}
                  />
                  <CopyButton
                    text={planMarkdown}
                    label="플랜 복사"
                    disabled={!hasSelection}
                  />
                </div>
              </div>
            </div>

            <TabsContent value={platform} className="outline-none">
              {!hasSelection ? (
                <div className="flex flex-col items-start gap-3 p-5 sm:p-6">
                  <p className="text-sm font-medium text-foreground">선택된 제품이 없습니다.</p>
                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                    도입할 제품을 하나 이상 고르면 전제 조건부터 설치 명령·검증 단계까지 표시됩니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedProducts(ALL_PRODUCTS)}
                    className="site-focusable inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    전체 제품 선택
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-border/70">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="site-mono text-xs tabular-nums text-muted-foreground">00</span>
                      <h3 className="text-sm font-semibold text-foreground sm:text-base">전제 조건</h3>
                    </div>
                    {filteredPrereqs.length === 0 ? (
                      <p className="mt-2.5 text-sm text-muted-foreground">
                        추가 전제 없음 — Node/Bun·TS 환경이면 충분해요.
                      </p>
                    ) : (
                      <ul className="mt-3 flex flex-col gap-2">
                        {filteredPrereqs.map((prereq) => (
                          <li
                            key={`${prereq.product}-${prereq.label}`}
                            className="flex flex-col gap-1.5 rounded-lg border border-border/80 bg-muted/20 p-3"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <Badge variant="outline" className="site-mono shrink-0 text-[11px] font-normal">
                                  {PRODUCT_LABELS[prereq.product]}
                                </Badge>
                                <span className="min-w-0 text-sm font-medium text-foreground">{prereq.label}</span>
                              </div>
                              <div className="flex min-w-0 items-center gap-1.5 sm:max-w-[55%] sm:shrink-0">
                                <code className="site-mono min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded bg-muted px-2 py-1 text-xs text-foreground">
                                  {prereq.check}
                                </code>
                                <CopyButton
                                  text={prereq.check}
                                  ariaLabel={`${prereq.label} 확인 명령 복사`}
                                  className="shrink-0"
                                />
                              </div>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              없으면: {renderInlineCode(prereq.fix)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {filteredSteps.map((step, index) => {
                    const blocks = parseStepBody(step.body);
                    const primaryBlocks = blocks.filter((b) => b.kind !== 'text');
                    const noteBlocks = blocks.filter((b): b is Extract<StepBlock, { kind: 'text' }> => b.kind === 'text');
                    return (
                      <div key={`${step.product}-${step.title}`} className="p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="site-mono text-xs tabular-nums text-muted-foreground">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <Badge variant="outline" className="site-mono shrink-0 text-[11px] font-normal">
                            {PRODUCT_LABELS[step.product]}
                          </Badge>
                          <h3 className="text-sm font-semibold text-foreground sm:text-base">{step.title}</h3>
                        </div>
                        <div className="mt-3 flex flex-col gap-2.5">
                          {primaryBlocks.map((block, blockIdx) =>
                            block.kind === 'code' ? (
                              <CodeBlock key={blockIdx} code={block.code} lang={block.lang} />
                            ) : (
                              <div
                                key={blockIdx}
                                className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-sm leading-relaxed text-foreground"
                              >
                                <AlertTriangle
                                  className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
                                  aria-hidden
                                />
                                <p className="min-w-0">{renderInlineCode(block.text)}</p>
                              </div>
                            ),
                          )}
                          {noteBlocks.length > 0 && (
                            <details className="group">
                              <summary className="site-focusable inline-flex cursor-pointer list-none items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                                <ChevronDown
                                  className="size-3.5 shrink-0 transition-transform group-open:rotate-180"
                                  aria-hidden
                                />
                                <span>세부 안내</span>
                              </summary>
                              <div className="mt-2 flex flex-col gap-2 border-l-2 border-border pl-3">
                                {noteBlocks.map((block, noteIdx) => (
                                  <p
                                    key={noteIdx}
                                    className="max-w-prose text-xs leading-relaxed text-muted-foreground sm:text-sm"
                                  >
                                    {renderInlineCode(block.text)}
                                  </p>
                                ))}
                              </div>
                            </details>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {filteredVerify.length > 0 && (
                    <div className="p-4 sm:p-5">
                      <h3 className="text-sm font-semibold text-foreground sm:text-base">검증</h3>
                      <ul className="mt-2.5 flex flex-col gap-2">
                        {filteredVerify.map((item) => (
                          <li key={item.product} className="flex items-start gap-2 text-sm leading-relaxed">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                            <p className="min-w-0 text-muted-foreground">
                              <span className="site-mono mr-2 text-xs font-medium text-foreground">
                                {PRODUCT_LABELS[item.product]}
                              </span>
                              {renderInlineCode(item.text)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
