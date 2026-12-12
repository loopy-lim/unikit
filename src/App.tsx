import { lazy, Suspense, useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Menu } from 'lucide-react';
import { Badge, buttonVariants, cn } from '@unikit-bridge/ui';
import { GITHUB_URL, SECTIONS, SHELL } from './site';
import { followSection, useNavigationHref } from './navigation';
import { CommandPaletteTrigger } from './components/CommandPalette';
import { LiveWorkbench } from './components/LiveWorkbench';
import { McpSection } from './components/McpSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SetupPlanner } from './components/SetupPlanner';
import { ProofSection, QuickstartSection } from './components/ShowcaseSections';
import { ThemeCustomizer, ThemeToggle } from './components/site-theme';
import './landing.css';

const DocsPage = lazy(() => import('./components/DocsPage'));

function SiteNav({ path }: { path: string }) {
  const href = useNavigationHref();
  const menu = useRef<HTMLDetailsElement>(null);
  const desktopLinks = SECTIONS.filter(section => section.id !== 'setup' && section.id !== 'architecture');

  return (
    <header className="landing-header sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
      <a href="#main-content" className="skip-link site-focusable" onClick={followSection}>
        본문 바로 가기
      </a>
      <div className={`${SHELL} flex h-16 items-center justify-between gap-4`}>
        <a href="/" aria-label="UniKit 홈" className="site-focusable inline-flex items-center gap-2.5 text-foreground">
          <img src="/favicon.svg" alt="" width={24} height={24} className="rounded-md" />
          <span className="site-display text-xl font-extrabold tracking-tight">UniKit</span>
        </a>

        <nav aria-label="주요 메뉴" className="hidden items-center gap-5 lg:flex">
          {desktopLinks.map(section => (
            <a
              key={section.id}
              href={href(section.href)}
              aria-current={section.href === path ? 'page' : undefined}
              className="site-focusable nav-link"
              onClick={followSection}
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <CommandPaletteTrigger />
          <div className="hidden sm:flex">
            <ThemeCustomizer />
          </div>
          <div className="hidden sm:flex">
            <ThemeToggle />
          </div>
          <details
            ref={menu}
            className="mobile-nav lg:hidden"
            onKeyDown={event => {
              if (event.key === 'Escape' && menu.current?.open) {
                menu.current.open = false;
                menu.current.querySelector('summary')?.focus();
              }
            }}
          >
            <summary className="site-focusable">
              <Menu className="size-4" aria-hidden />
              메뉴
            </summary>
            <nav aria-label="모바일 메뉴" className="mobile-nav-panel">
              {SECTIONS.filter(section => section.id !== 'architecture').map(section => (
                <a
                  key={section.id}
                  href={href(section.href)}
                  aria-current={section.href === path ? 'page' : undefined}
                  className="site-focusable nav-link"
                  onClick={event =>
                    followSection(event, () => {
                      if (menu.current) menu.current.open = false;
                    })
                  }
                >
                  {section.label}
                </a>
              ))}
              <div className="mobile-nav-theme flex items-center gap-2">
                <ThemeCustomizer />
                <ThemeToggle />
              </div>
            </nav>
          </details>
          <a
            href={href('/setup')}
            aria-current={path === '/setup' ? 'page' : undefined}
            className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'site-focusable hidden sm:inline-flex')}
          >
            설치 가이드
          </a>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="py-12 sm:py-16 lg:py-20">
      <div className={`${SHELL} grid items-center gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12`}>
        <div className="flex flex-col items-start gap-5">
          <Badge variant="secondary" className="font-medium">
            오픈소스 · MIT · Web · Expo · Tauri · NSH
          </Badge>
          <h1
            className="text-3xl font-extrabold leading-[1.18] tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]"
            data-section-heading
            tabIndex={-1}
          >
            웹·모바일·데스크톱,
            <br />
            하나의 React UI와 코어
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            <strong className="font-semibold text-foreground">UniKit Starter</strong>로 메모 앱을 만들어 보세요.
            웹·Expo·Tauri에서는 같은 React 화면을, NSH에서는 같은 메모 로직을 사용합니다.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#quickstart"
              className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'site-focusable')}
            >
              Starter로 시작하기 <ArrowRight className="size-4" aria-hidden />
            </a>
            <a
              href="/setup"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'site-focusable')}
            >
              설치 가이드
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
            <span>레지스트리 71종 · WCAG 대비 검증</span>
            <span aria-hidden>·</span>
            <a href="/mcp" className="site-focusable hover:text-foreground hover:underline">
              오프라인 MCP 5종
            </a>
            <span aria-hidden>·</span>
            <a href={GITHUB_URL} className="site-focusable inline-flex items-center gap-0.5 hover:text-foreground hover:underline">
              GitHub <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>

        <LiveWorkbench />
      </div>
    </section>
  );
}

function Footer() {
  const href = useNavigationHref();
  return (
    <footer className="border-t border-border py-8 text-sm text-muted-foreground">
      <div className={`${SHELL} flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" width={18} height={18} className="rounded-sm" />
          <a href="/" className="site-focusable site-display text-base font-extrabold text-foreground">
            UniKit
          </a>
          <span className="hidden text-xs sm:inline">— 공유 UI와 Rust · TypeScript 코어 툴체인</span>
        </div>

        <nav aria-label="하단 메뉴" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          <a href="/docs" className="site-focusable hover:text-foreground hover:underline">개발 문서</a>
          <a href={href('/setup')} className="site-focusable hover:text-foreground hover:underline">
            설치 가이드
          </a>
          <a href={href('/mcp')} className="site-focusable hover:text-foreground hover:underline">
            MCP 연결
          </a>
          <a href="/llms.txt" className="site-focusable site-mono hover:text-foreground hover:underline">
            llms.txt
          </a>
          <a href="https://ui.ll3.kr" className="site-focusable hover:text-foreground hover:underline">
            UniKit UI
          </a>
          <a href="https://rustra.ll3.kr" className="site-focusable hover:text-foreground hover:underline">
            rustra
          </a>
          <a href="https://scriptca.ll3.kr" className="site-focusable hover:text-foreground hover:underline">
            scriptca
          </a>
          <a href={GITHUB_URL} className="site-focusable inline-flex items-center gap-1 hover:text-foreground hover:underline">
            GitHub <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
          <ThemeCustomizer />
        </nav>
      </div>
    </footer>
  );
}

export default function App() {
  const path = location.pathname.replace(/(?:\.html|\/)$/, '') || '/';

  useEffect(() => {
    function followHash() {
      if (path === '/' && (location.hash === '#setup' || location.hash === '#mcp')) {
        location.replace(`/${location.hash.slice(1)}${location.search}`);
      } else if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target?.hasAttribute('data-section-heading')) target.focus({ preventScroll: true });
        target?.scrollIntoView({ behavior: 'instant' });
      }
    }
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, [path]);

  return (
    <div className="landing bg-background text-foreground">
      <SiteNav path={path} />
      <main id="main-content" tabIndex={-1}>
        {path === '/docs' ? (
          <Suspense fallback={<p role="status" className={`${SHELL} py-12`}>문서 불러오는 중…</p>}>
            <DocsPage />
          </Suspense>
        ) : path === '/setup' ? (
          <SetupPlanner />
        ) : path === '/mcp' ? (
          <McpSection />
        ) : (
          <>
            <Hero />
            <ProofSection />
            <ProjectsSection />
            <QuickstartSection />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
