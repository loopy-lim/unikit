import { CORE_COMPARISON, MCP_PACKAGE, SHELL } from '../site';

export function ArchitectureSection() {
  return (
    <section id="architecture" className="scroll-mt-20 border-b border-border/60 py-12 sm:py-14 lg:py-16">
      <div className={SHELL}>
        <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">구조</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          UI · 코어 브리지 · 에이전트 3계층 구성입니다.
        </p>

        <div className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          <div className="grid grid-cols-1 gap-2 p-3.5 sm:px-5 sm:py-4 md:grid-cols-[120px_minmax(0,1fr)] md:items-baseline md:gap-6">
            <span className="site-mono text-xs text-muted-foreground">01 · UI</span>
            <p className="min-w-0 text-sm text-muted-foreground">
              <span className="site-mono mr-2 font-medium text-foreground">unikit-ui</span>
              한 벌 <code className="site-mono text-xs text-foreground">className</code> → 웹(Tailwind v4) · React
              Native(uniwind) · Tauri (62종)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 p-3.5 sm:px-5 sm:py-4 md:grid-cols-[120px_minmax(0,1fr)] md:items-start md:gap-6">
            <span className="site-mono text-xs text-muted-foreground md:pt-0.5">02 · CORE</span>
            <div className="grid min-w-0 grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-4">
              <p className="min-w-0 text-sm text-muted-foreground">
                <span className="site-mono mr-2 font-medium text-foreground">rustra</span>
                Rust → <code className="site-mono text-xs text-foreground">unikit codegen</code> → Frame 바이너리 ·
                Node/Bun/Tauri/RN
              </p>
              <p className="min-w-0 text-sm text-muted-foreground">
                <span className="site-mono mr-2 font-medium text-foreground">scriptca</span>
                TS → <code className="site-mono text-xs text-foreground">scriptc</code> → 네이티브·WASM · 번들러
                drop-in
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 p-3.5 sm:px-5 sm:py-4 md:grid-cols-[120px_minmax(0,1fr)] md:items-baseline md:gap-6">
            <span className="site-mono text-xs text-muted-foreground">03 · AGENT</span>
            <p className="min-w-0 text-sm text-muted-foreground">
              <span className="site-mono font-medium text-foreground">{MCP_PACKAGE.name}</span> +{' '}
              <a
                href="/llms.txt"
                className="site-focusable site-mono text-foreground underline underline-offset-4 hover:text-muted-foreground"
              >
                /llms.txt
              </a>{' '}
              — 전제 확인 · <code className="site-mono text-xs text-foreground">plan_setup</code> · 레지스트리 소스 조회
              (네트워크 0)
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="site-display text-lg font-bold tracking-tight">rustra vs scriptca</h3>
          <dl className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card md:hidden">
            {CORE_COMPARISON.map((row) => (
              <div key={row.criterion} className="p-3.5">
                <dt className="text-sm font-medium text-foreground">{row.criterion}</dt>
                <dd className="mt-1.5 grid grid-cols-1 gap-1.5 text-sm">
                  <div className="min-w-0">
                    <span className="site-mono mr-2 text-xs font-medium text-foreground">rustra</span>
                    <span className="text-muted-foreground">{row.rustra}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="site-mono mr-2 text-xs font-medium text-foreground">scriptca</span>
                    <span className="text-muted-foreground">{row.scriptca}</span>
                  </div>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th scope="col" className="w-28 px-4 py-2 font-medium text-muted-foreground">
                    기준
                  </th>
                  <th scope="col" className="site-mono px-4 py-2 font-medium text-foreground">
                    rustra
                  </th>
                  <th scope="col" className="site-mono px-4 py-2 font-medium text-foreground">
                    scriptca
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {CORE_COMPARISON.map((row) => (
                  <tr key={row.criterion}>
                    <th scope="row" className="px-4 py-2.5 align-top font-medium text-foreground">
                      {row.criterion}
                    </th>
                    <td className="px-4 py-2.5 align-top text-muted-foreground">{row.rustra}</td>
                    <td className="px-4 py-2.5 align-top text-muted-foreground">{row.scriptca}</td>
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
