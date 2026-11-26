import { CORE_COMPARISON, MCP_PACKAGE, SHELL } from '../site';

export function ArchitectureSection() {
  return (
    <section id="architecture" className="scroll-mt-20 border-b border-border/60 py-14 sm:py-16 lg:py-20">
      <div className={SHELL}>
        <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">
          한 번의 정의가 앱 전체로 이어지는 구조
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          UI 소스, 네이티브·WASM 코어, AI 에이전트 레시피를 세 계층으로 연결합니다. 어느 플랫폼에서 시작해도
          같은 설계와 계약 게이트를 공유합니다.
        </p>

        <div className="mt-8 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          <div className="grid grid-cols-1 gap-3 p-4 sm:p-6 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
            <div className="flex flex-col gap-1">
              <span className="site-mono text-xs text-muted-foreground">01 · UI</span>
              <span className="text-sm font-semibold text-foreground">공통 UI 표면</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="site-mono text-sm font-medium text-foreground">unikit-ui</span>
                <span className="site-mono text-xs text-muted-foreground">
                  @unikit-bridge/ui · 컴포넌트 62 · 레지스트리 71
                </span>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                한 벌의 <code className="site-mono text-xs text-foreground">className</code> 소스를 유지한 채 빌드
                조건(<code className="site-mono text-xs text-foreground">exports</code>)이 대상 플랫폼 렌더러를 고릅니다.
              </p>
              <p className="site-mono mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <span>웹 (Tailwind v4 DOM)</span>
                <span aria-hidden>·</span>
                <span>React Native (uniwind)</span>
                <span aria-hidden>·</span>
                <span>Tauri 웹뷰</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 p-4 sm:p-6 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
            <div className="flex flex-col gap-1">
              <span className="site-mono text-xs text-muted-foreground">02 · CORE</span>
              <span className="text-sm font-semibold text-foreground">네이티브 코어</span>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
              <div className="min-w-0 rounded-lg border border-border/80 bg-muted/25 p-3.5 sm:p-4">
                <p className="site-mono text-sm font-medium text-foreground">rustra</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Rust <code className="site-mono text-xs text-foreground">#[command]</code> →{' '}
                  <code className="site-mono text-xs text-foreground">schema.json</code> →{' '}
                  <code className="site-mono text-xs text-foreground">unikit codegen</code> → Frame 바이너리 와이어
                </p>
                <p className="site-mono mt-2.5 text-xs text-muted-foreground">Node · Bun · Tauri · React Native</p>
              </div>
              <div className="min-w-0 rounded-lg border border-border/80 bg-muted/25 p-3.5 sm:p-4">
                <p className="site-mono text-sm font-medium text-foreground">scriptca</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  TS <code className="site-mono text-xs text-foreground">src/core.ts</code> →{' '}
                  <code className="site-mono text-xs text-foreground">scriptc</code> → 네이티브(.so/.dylib/.dll) · WASM
                </p>
                <p className="site-mono mt-2.5 text-xs text-muted-foreground">
                  번들러 drop-in · @unikit-bridge/scriptca-client
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 p-4 sm:p-6 md:grid-cols-[140px_minmax(0,1fr)] md:gap-6">
            <div className="flex flex-col gap-1">
              <span className="site-mono text-xs text-muted-foreground">03 · AGENT</span>
              <span className="text-sm font-semibold text-foreground">에이전트 도입</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="site-mono text-sm font-medium text-foreground">{MCP_PACKAGE.name}</span>
                <span className="site-mono text-xs text-muted-foreground">
                  v{MCP_PACKAGE.version} · 런타임 네트워크 0
                </span>
                <span className="text-muted-foreground" aria-hidden>
                  +
                </span>
                <a
                  href="/llms.txt"
                  className="site-focusable site-mono text-sm underline underline-offset-4 transition-colors hover:text-muted-foreground"
                >
                  /llms.txt
                </a>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                전제 조건 확인 · <code className="site-mono text-xs text-foreground">plan_setup</code> 도입 체크리스트
                · UI 레지스트리 소스 조회 · 제품별 <code className="site-mono text-xs text-foreground">llms.txt</code>{' '}
                규칙을 한 번에 전달합니다.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <h3 className="site-display text-lg font-bold tracking-tight sm:text-xl">
            코어 선택 기준 — rustra vs scriptca
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            두 코어 브리지는 작성 언어와 통합 방식이 다릅니다. 프로젝트의 기존 스택과 배포 호스트에 맞춰 고르거나 함께
            사용할 수 있습니다.
          </p>
          <dl className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card md:hidden">
            {CORE_COMPARISON.map((row) => (
              <div key={row.criterion} className="p-4">
                <dt className="text-sm font-medium text-foreground">{row.criterion}</dt>
                <dd className="mt-2 grid grid-cols-1 gap-2 text-sm">
                  <div className="min-w-0">
                    <span className="site-mono mr-2 text-xs font-medium text-foreground">rustra</span>
                    <span className="leading-relaxed text-muted-foreground">{row.rustra}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="site-mono mr-2 text-xs font-medium text-foreground">scriptca</span>
                    <span className="leading-relaxed text-muted-foreground">{row.scriptca}</span>
                  </div>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th scope="col" className="w-44 px-4 py-2.5 font-medium text-muted-foreground">
                    기준
                  </th>
                  <th scope="col" className="site-mono px-4 py-2.5 font-medium text-foreground">
                    rustra
                  </th>
                  <th scope="col" className="site-mono px-4 py-2.5 font-medium text-foreground">
                    scriptca
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {CORE_COMPARISON.map((row) => (
                  <tr key={row.criterion}>
                    <th scope="row" className="px-4 py-3 align-top font-medium text-foreground">
                      {row.criterion}
                    </th>
                    <td className="px-4 py-3 align-top leading-relaxed text-muted-foreground">{row.rustra}</td>
                    <td className="px-4 py-3 align-top leading-relaxed text-muted-foreground">{row.scriptca}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
