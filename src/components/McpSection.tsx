import { ArrowUpRight } from 'lucide-react';
import { MCP_PACKAGE, MCP_TOOLS, SHELL } from '../site';
import { CodeBlock } from './CopyButton';

const linkBtn =
  'site-focusable inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent';

export function McpSection() {
  return (
    <section id="mcp" className="scroll-mt-20 border-b border-border/60 py-14 sm:py-16 lg:py-20">
      <div className={SHELL}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">
            AI 에이전트 연동 — {MCP_PACKAGE.name}
          </h2>
          <span className="site-mono text-xs text-muted-foreground">v{MCP_PACKAGE.version}</span>
        </div>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          제품군 문서, UI 레지스트리 스냅샷, 도입 레시피를 빌드 시점에 동봉한 stdio MCP 서버입니다. MCP를 연결할 수
          없는 환경에서는{' '}
          <a
            href="/llms.txt"
            className="site-focusable site-mono text-foreground underline underline-offset-4 hover:text-foreground/80"
          >
            unikit.ll3.kr/llms.txt
          </a>
          를 에이전트에 바로 전달하면 됩니다.
        </p>

        <dl className="mt-8 grid grid-cols-1 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {MCP_PACKAGE.bundleFacts.map((fact) => (
            <div key={fact.label} className="min-w-0 px-4 py-3.5">
              <dt className="site-mono text-sm font-medium text-foreground">{fact.label}</dt>
              <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{fact.detail}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-sm font-semibold text-foreground">Claude Code 한 줄 등록</h3>
            <CodeBlock code={MCP_PACKAGE.cliCommand} lang="sh" />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a href={MCP_PACKAGE.url} target="_blank" rel="noreferrer" className={`${linkBtn} site-mono`}>
                npm {MCP_PACKAGE.name} <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
              <a href={MCP_PACKAGE.repoUrl} target="_blank" rel="noreferrer" className={linkBtn}>
                GitHub packages/mcp <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
              <a href="/llms.txt" className={`${linkBtn} site-mono`}>
                /llms.txt 원문 보기
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              다른 MCP 클라이언트 (Cursor · Windsurf · Claude Desktop)
            </h3>
            <CodeBlock code={MCP_PACKAGE.stdioJson} lang="json" title="mcpServers" />
          </div>
        </div>

        <div className="mt-10">
          <h3 className="site-display text-lg font-bold tracking-tight sm:text-xl">제공 도구 5종</h3>
          <ul className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {MCP_TOOLS.map((tool) => (
              <li
                key={tool.name}
                className="flex flex-col gap-1.5 px-4 py-3.5 sm:grid sm:grid-cols-[minmax(0,180px)_minmax(0,180px)_minmax(0,1fr)] sm:items-baseline sm:gap-4"
              >
                <span className="site-mono min-w-0 truncate text-sm font-medium text-foreground">{tool.name}</span>
                <code className="site-mono min-w-0 truncate text-xs text-muted-foreground">{tool.params}</code>
                <p className="min-w-0 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
