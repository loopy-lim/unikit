import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { buttonVariants, cn } from '@unikit-bridge/ui';
import { GITHUB_URL, MCP_PACKAGE, PROJECTS, SHELL } from './site';
import { useCiRuns, type ProjectRunsState } from './ci';
import { ArchitectureSection } from './components/ArchitectureSection';
import { CiSection } from './components/CiSection';
import { CopyButton } from './components/CopyButton';
import { McpSection } from './components/McpSection';
import { ProjectCard } from './components/ProjectCard';
import { SetupPlanner } from './components/SetupPlanner';
import { ThemeToggle } from './components/site-theme';

function SiteNav() {
  return (
    <header className="border-b border-border/80">
      <div className={`${SHELL} flex h-16 items-center justify-between gap-4`}>
        <a href="#top" className="site-focusable flex shrink-0 items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-7 rounded-md" aria-hidden />
          <span className="site-display text-lg font-bold tracking-tight">UniKit</span>
        </a>
        <nav className="flex min-w-0 items-center gap-2 text-sm sm:gap-3">
          <a
            href="#architecture"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
          >
            구조
          </a>
          <a
            href="#projects"
            className="site-focusable inline-flex min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
          >
            제품
          </a>
          <a
            href="#setup"
            className="site-focusable inline-flex min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
          >
            도입
          </a>
          <a
            href="#mcp"
            className="site-focusable inline-flex min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
          >
            MCP
          </a>
          <a
            href="#ci"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            CI
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="site-canvas border-b border-border/60">
      <div className={`${SHELL} py-16 sm:py-20 lg:py-24`}>
        <p className="site-mono text-xs tracking-wide text-muted-foreground">
          ll3.kr 툴체인 패밀리 · @unikit-bridge
        </p>
        <h1 className="site-display mt-4 text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
          UniKit
        </h1>
        <p className="mt-4 max-w-2xl text-xl font-medium leading-snug tracking-tight sm:text-2xl">
          네이티브 코어와 범용 UI, 에이전트 도입 레시피를 잇는 툴체인 패밀리.
        </p>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          웹과 React Native를 한 벌 소스로 그리는 <code className="site-mono text-[0.95em]">unikit-ui</code>,
          Rust·TypeScript 코어를 플랫폼 클라이언트로 컴파일하는{' '}
          <code className="site-mono text-[0.95em]">rustra</code>·
          <code className="site-mono text-[0.95em]">scriptca</code>, 그리고 이를 한 번에 설치·안내하는{' '}
          <code className="site-mono text-[0.95em]">@unikit-bridge/mcp</code>까지 하나의 워크플로우로 묶었습니다.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#setup" className={cn('site-focusable', buttonVariants())}>
            도입 플랜 만들기
          </a>
          <a href="#projects" className={cn('site-focusable', buttonVariants({ variant: 'outline' }))}>
            제품 둘러보기
          </a>
          <a
            href="/llms.txt"
            className={cn('site-focusable site-mono', buttonVariants({ variant: 'ghost' }))}
          >
            /llms.txt
          </a>
        </div>
        <div className="mt-8 flex max-w-2xl items-center gap-2 rounded-lg border border-border bg-background/90 px-3 py-2">
          <span className="site-mono shrink-0 select-none text-xs text-muted-foreground" aria-hidden>
            $
          </span>
          <code className="site-mono min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-xs text-foreground sm:text-[13px]">
            {MCP_PACKAGE.cliCommand}
          </code>
          <CopyButton text={MCP_PACKAGE.cliCommand} ariaLabel="MCP 등록 명령 복사" className="shrink-0" />
        </div>
      </div>
    </section>
  );
}

function ProjectsSection({ runsById }: { runsById: Record<string, ProjectRunsState> }) {
  return (
    <section id="projects" className="scroll-mt-20 border-b border-border/60 py-14 sm:py-16 lg:py-20">
      <div className={SHELL}>
        <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">제품</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          UI 킷부터 Rust·TypeScript 코어 브리지까지, 같은 설계 원칙(한 번 정의, 어디서나 호출)을 공유하는 세
          프로젝트입니다.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.id} project={p} runs={runsById[p.id]} />
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="site-mono text-sm font-medium text-foreground">{MCP_PACKAGE.name}</span>
              <span className="site-mono text-xs text-muted-foreground">v{MCP_PACKAGE.version}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              AI 에이전트용 패밀리 MCP 서버 — 도구 5종 · UI 71종 스냅샷 동봉 · 런타임 네트워크 0
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <a
              href="#mcp"
              className="site-focusable inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              사용법
            </a>
            <a
              href={MCP_PACKAGE.url}
              target="_blank"
              rel="noreferrer"
              className="site-focusable site-mono inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              npm <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
            <a
              href={MCP_PACKAGE.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="site-focusable inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              GitHub <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function CiStatusSection({
  runsById,
  isLoading,
  onReload,
}: {
  runsById: Record<string, ProjectRunsState>;
  isLoading: boolean;
  onReload: () => void;
}) {
  return (
    <section id="ci" className="scroll-mt-20 border-b border-border/60 py-14 sm:py-16 lg:py-20">
      <div className={SHELL}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">CI 상태</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
              각 저장소 main 브랜치의 최신 실행을 GitHub Actions에서 실시간으로 가져옵니다. 행을 누르면 해당 실행으로
              이동합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onReload}
            disabled={isLoading}
            className={cn(
              'site-focusable shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
              buttonVariants({ variant: 'outline', size: 'sm' }),
            )}
          >
            <RefreshCw className={cn('size-3.5', isLoading && 'motion-safe:animate-spin')} aria-hidden />
            새로고침
          </button>
        </div>
        <div className="mt-8 flex flex-col gap-4">
          {PROJECTS.map((p) => (
            <CiSection
              key={p.id}
              project={p}
              runsState={runsById[p.id]}
              onRetry={onReload}
              retrying={isLoading}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function AliasesSection() {
  return (
    <section className="py-14 sm:py-16 lg:py-20">
      <div className={SHELL}>
        <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">경로 alias</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          이전 허브 워커가 맡았던 단축 경로입니다. 입구 워커(<code className="site-mono text-[0.95em]">unikit-hub</code>
          )가 이어받아 redirection합니다.
        </p>
        <ul className="mt-8 flex flex-col gap-2">
          {PROJECTS.map((p) => (
            <AliasRow key={p.id} from={p.aliasPath} to={p.aliasTarget} note={p.aliasNote} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function AliasRow({ from, to, note }: { from: string; to: string; note?: string }) {
  return (
    <li className="flex flex-col gap-1 rounded-md border border-border/70 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-3">
      <span className="site-mono min-w-0 break-all text-sm">{from}</span>
      <span className="hidden shrink-0 text-muted-foreground sm:inline" aria-hidden>
        →
      </span>
      <span className="site-mono min-w-0 break-all text-sm text-muted-foreground">{to.replace('https://', '')}</span>
      {note && <span className="text-xs text-muted-foreground sm:ml-auto">{note}</span>}
    </li>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/80 py-10">
      <div className={`${SHELL} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <p className="site-display text-sm font-bold">UniKit</p>
          <p className="mt-1 text-sm text-muted-foreground">ll3.kr 툴체인 패밀리 안내 사이트</p>
        </div>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <a
            href="https://ui.ll3.kr"
            target="_blank"
            rel="noreferrer"
            className="site-focusable transition-colors hover:text-foreground"
          >
            ui.ll3.kr
          </a>
          <a
            href="https://scriptca.ll3.kr"
            target="_blank"
            rel="noreferrer"
            className="site-focusable transition-colors hover:text-foreground"
          >
            scriptca.ll3.kr
          </a>
          <a
            href="https://rustra.ll3.kr"
            target="_blank"
            rel="noreferrer"
            className="site-focusable transition-colors hover:text-foreground"
          >
            rustra.ll3.kr
          </a>
          <a
            href={MCP_PACKAGE.url}
            target="_blank"
            rel="noreferrer"
            className="site-focusable site-mono text-xs transition-colors hover:text-foreground"
          >
            {MCP_PACKAGE.name}
          </a>
          <a href="/llms.txt" className="site-focusable site-mono text-xs transition-colors hover:text-foreground">
            llms.txt
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="site-focusable transition-colors hover:text-foreground"
          >
            GitHub
          </a>
          <span className="site-mono text-xs">unikit.ll3.kr</span>
        </nav>
      </div>
    </footer>
  );
}

export default function App() {
  const { runsById, isLoading, reload } = useCiRuns(PROJECTS);
  return (
    <div className="min-h-dvh">
      <SiteNav />
      <main>
        <Hero />
        <ArchitectureSection />
        <ProjectsSection runsById={runsById} />
        <SetupPlanner />
        <McpSection />
        <CiStatusSection runsById={runsById} isLoading={isLoading} onReload={reload} />
        <AliasesSection />
      </main>
      <Footer />
    </div>
  );
}
