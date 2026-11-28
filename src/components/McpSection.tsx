import { ArrowUpRight } from 'lucide-react';
import { LINK_BTN, MCP_PACKAGE, MCP_TOOLS, SHELL } from '../site';
import { CodeBlock } from './CopyButton';

export function McpSection() {
  return (
    <section id="mcp" className="scroll-mt-20 border-b border-border/60 py-12 sm:py-14 lg:py-16">
      <div className={SHELL}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">MCP 서버</h2>
          <span className="site-mono text-xs text-muted-foreground">
            {MCP_PACKAGE.name} v{MCP_PACKAGE.version}
          </span>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          UI 71종·문서 3종·도입 레시피를 동봉한 오프라인 stdio 서버입니다. MCP 없이 쓰려면{' '}
          <a
            href="/llms.txt"
            className="site-focusable site-mono text-foreground underline underline-offset-4 hover:text-foreground/80"
          >
            /llms.txt
          </a>
          를 전달하세요.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-foreground">Claude Code</h3>
            <CodeBlock code={MCP_PACKAGE.cliCommand} lang="sh" />
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <a href={MCP_PACKAGE.url} target="_blank" rel="noreferrer" className={`${LINK_BTN} site-mono`}>
                npm <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
              <a href={MCP_PACKAGE.repoUrl} target="_blank" rel="noreferrer" className={LINK_BTN}>
                GitHub <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
              <a href="/llms.txt" className={`${LINK_BTN} site-mono`}>
                /llms.txt
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-foreground">Cursor · Windsurf · Claude Desktop</h3>
            <CodeBlock code={MCP_PACKAGE.stdioJson} lang="json" title="mcpServers" />
          </div>
        </div>

        <div className="mt-8">
          <h3 className="site-display text-lg font-bold tracking-tight">도구 5종</h3>
          <ul className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {MCP_TOOLS.map((tool) => (
              <li
                key={tool.name}
                className="flex flex-col gap-1 px-4 py-2.5 sm:grid sm:grid-cols-[minmax(0,180px)_minmax(0,180px)_minmax(0,1fr)] sm:items-baseline sm:gap-4"
              >
                <span className="site-mono min-w-0 truncate text-sm font-medium text-foreground">{tool.name}</span>
                <code className="site-mono min-w-0 truncate text-xs text-muted-foreground">{tool.params}</code>
                <p className="min-w-0 text-sm text-muted-foreground">{tool.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
