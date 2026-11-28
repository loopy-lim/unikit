import { ArrowUpRight } from 'lucide-react';
import { buttonVariants, cn } from '@unikit-bridge/ui';
import {
  GITHUB_URL,
  LINK_BTN,
  MCP_PACKAGE,
  PROJECTS,
  SHELL,
} from './site';
import { highlightCode } from './highlight';
import { ArchitectureSection } from './components/ArchitectureSection';
import { CommandPaletteTrigger } from './components/CommandPalette';
import { CopyButton } from './components/CopyButton';
import { McpSection } from './components/McpSection';
import { ProjectCard } from './components/ProjectCard';
import { SetupPlanner } from './components/SetupPlanner';
import { ThemeCustomizer, ThemeToggle } from './components/site-theme';

function SiteNav() {
  return (
    <header className="border-b border-border/80 bg-background">
      <div className={`${SHELL} flex h-16 items-center justify-between gap-3`}>
        <a href="#top" className="site-focusable flex shrink-0 items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-7 rounded-md" aria-hidden />
          <span className="site-display text-lg font-bold tracking-tight">UniKit</span>
        </a>
        <nav className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2.5">
          <a
            href="#architecture"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
          >
            구조
          </a>
          <a
            href="#projects"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            제품
          </a>
          <a
            href="#setup"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            도입
          </a>
          <a
            href="#mcp"
            className="site-focusable hidden min-h-9 items-center px-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
          >
            MCP
          </a>
          <CommandPaletteTrigger />
          <ThemeCustomizer />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top">
      <div className={`${SHELL} py-14 sm:py-16 lg:py-20`}>
        <p className="site-mono text-xs tracking-wide text-muted-foreground">ll3.kr · @unikit-bridge</p>
        <h1 className="site-display mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
          UniKit
        </h1>
        <p className="mt-3 max-w-2xl text-xl font-medium leading-snug tracking-tight sm:text-2xl">
          UI·네이티브 코어·MCP를 한 벌로 묶은 크로스플랫폼 툴체인.
        </p>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          한 번 작성해 웹·React Native·Tauri에 함께 배포합니다.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="#setup" className={cn('site-focusable', buttonVariants())}>
            빠른 도입
          </a>
          <a href="#projects" className={cn('site-focusable', buttonVariants({ variant: 'outline' }))}>
            제품 보기
          </a>
          <a
            href="/llms.txt"
            className={cn('site-focusable site-mono', buttonVariants({ variant: 'ghost' }))}
          >
            /llms.txt
          </a>
        </div>
        <div className="mt-6 flex max-w-2xl items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <span className="site-mono shrink-0 select-none text-xs font-medium text-muted-foreground" aria-hidden>
            $
          </span>
          <code className="site-mono min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-xs text-foreground sm:text-[13px]">
            {highlightCode(MCP_PACKAGE.cliCommand, 'sh')}
          </code>
          <CopyButton text={MCP_PACKAGE.cliCommand} ariaLabel="MCP 등록 명령 복사" className="shrink-0" />
        </div>
      </div>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-20 py-12 sm:py-14 lg:py-16">
      <div className={SHELL}>
        <h2 className="site-display text-2xl font-bold tracking-tight sm:text-3xl">제품</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          같은 설계 원칙을 공유하는 3개 제품과 MCP 서버.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="site-mono text-sm font-medium text-foreground">{MCP_PACKAGE.name}</span>
              <span className="site-mono text-xs text-muted-foreground">v{MCP_PACKAGE.version}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              도구 5종 · UI 71종 스냅샷 동봉 · 런타임 네트워크 0
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <a href="#mcp" className={LINK_BTN}>
              사용법
            </a>
            <a href={MCP_PACKAGE.url} target="_blank" rel="noreferrer" className={cn(LINK_BTN, 'site-mono')}>
              npm <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
            <a href={MCP_PACKAGE.repoUrl} target="_blank" rel="noreferrer" className={LINK_BTN}>
              GitHub <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background py-8">
      <div className={`${SHELL} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <p className="site-display text-sm font-bold">UniKit</p>
          <p className="mt-1 text-sm text-muted-foreground">ll3.kr 툴체인 패밀리</p>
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
  return (
    <div className="site-canvas">
      <SiteNav />
      <main>
        <Hero />
        <ArchitectureSection />
        <ProjectsSection />
        <SetupPlanner />
        <McpSection />
      </main>
      <Footer />
    </div>
  );
}
